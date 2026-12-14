/**
 * LLM access with API-key rotation and provider failover.
 *
 * Typhoon keys come from TYPHOON_API_KEYS (comma- or newline-separated). Requests start from a
 * round-robin cursor so load spreads across keys; a key that is rate-limited, rejected or failing is
 * put on a cooldown and the next key is tried. When every Typhoon key is unavailable, the request
 * falls through to OpenRouter (OPENAI_API_KEY) and its own model fallback list.
 *
 * Pool state is module-level, so it persists across requests on a warm function instance.
 * Keys are never logged; only their last four characters appear in logs.
 */

type Msg = { role: string; content: string };

export type LlmResult = { text: string; provider: string; model?: string };

class HttpError extends Error {
    status: number;
    retryAfterMs?: number;
    constructor(status: number, message: string, retryAfterMs?: number) {
        super(message);
        this.status = status;
        this.retryAfterMs = retryAfterMs;
    }
}

// ---------------------------------------------------------------------------
// Key pool
// ---------------------------------------------------------------------------
const COOLDOWN = {
    rateLimit: 60_000, // 429 without Retry-After
    quota: 60 * 60_000, // 402: credits / quota exhausted
    auth: 30 * 60_000, // 401/403: revoked or invalid key
    server: 20_000, // 5xx, timeouts, network errors
};

export class KeyPool {
    private cursor = Math.floor(Math.random() * 1000);
    private cooldownUntil = new Map<string, number>();

    private readonly keys: string[];

    constructor(keys: string[]) {
        this.keys = keys;
    }

    get size() {
        return this.keys.length;
    }

    /** Keys to try for one request: available ones first (round-robin), then cooling ones by soonest expiry. */
    order(now = Date.now()): string[] {
        if (this.keys.length === 0) return [];
        const start = this.cursor++ % this.keys.length;
        const rotated = [...this.keys.slice(start), ...this.keys.slice(0, start)];
        const ready = rotated.filter((k) => (this.cooldownUntil.get(k) ?? 0) <= now);
        const cooling = rotated
            .filter((k) => (this.cooldownUntil.get(k) ?? 0) > now)
            .sort((a, b) => this.cooldownUntil.get(a)! - this.cooldownUntil.get(b)!);
        // If everything is cooling, still allow the one that recovers first as a last resort.
        return ready.length ? ready : cooling.slice(0, 1);
    }

    penalize(key: string, ms: number) {
        this.cooldownUntil.set(key, Date.now() + ms);
    }

    reward(key: string) {
        this.cooldownUntil.delete(key);
    }

    /** For logs and tests: how many keys are currently usable. */
    available(now = Date.now()): number {
        return this.keys.filter((k) => (this.cooldownUntil.get(k) ?? 0) <= now).length;
    }
}

function parseKeys(raw: string | undefined): string[] {
    return [...new Set((raw ?? '').split(/[\s,]+/).map((k) => k.trim()).filter(Boolean))];
}

const typhoonPool = new KeyPool(parseKeys(process.env.TYPHOON_API_KEYS ?? process.env.TYPHOON_API_KEY));

const tail = (k: string) => `…${k.slice(-4)}`;

function cooldownFor(err: unknown): number | null {
    if (err instanceof HttpError) {
        if (err.status === 429) return err.retryAfterMs ?? COOLDOWN.rateLimit;
        if (err.status === 402) return COOLDOWN.quota;
        if (err.status === 401 || err.status === 403) return COOLDOWN.auth;
        if (err.status >= 500) return COOLDOWN.server;
        return null; // 400-class request problems are not the key's fault
    }
    return COOLDOWN.server; // timeout / network
}

// ---------------------------------------------------------------------------
// HTTP
// ---------------------------------------------------------------------------
async function completion(
    url: string,
    key: string,
    body: Record<string, unknown>,
    extraHeaders: Record<string, string> = {},
    timeoutMs = 25_000,
    cancel?: AbortSignal
): Promise<{ text: string; model?: string }> {
    const timeout = AbortSignal.timeout(timeoutMs);
    const res = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...extraHeaders },
        body: JSON.stringify(body),
        signal: cancel ? AbortSignal.any([timeout, cancel]) : timeout,
    });
    if (!res.ok) {
        const retry = Number(res.headers.get('retry-after'));
        const detail = (await res.text()).slice(0, 200);
        throw new HttpError(res.status, `HTTP ${res.status}: ${detail}`, retry > 0 ? retry * 1000 : undefined);
    }
    const json = await res.json();
    const text: string = json.choices?.[0]?.message?.content ?? '';
    return { text: text.trim(), model: json.model };
}

const TYPHOON_URL = 'https://api.opentyphoon.ai/v1/chat/completions';
const TYPHOON_MODEL = process.env.TYPHOON_MODEL || 'typhoon-v2.5-30b-a3b-instruct';
const MAX_KEY_ATTEMPTS = 4;
const TYPHOON_TIMEOUT_MS = Number(process.env.TYPHOON_TIMEOUT_MS) || 30_000;

async function viaTyphoon(messages: Msg[], maxTokens: number, temperature: number, cancel?: AbortSignal): Promise<LlmResult> {
    const keys = typhoonPool.order().slice(0, MAX_KEY_ATTEMPTS);
    if (!keys.length) throw new Error('No Typhoon keys configured');
    let lastErr: unknown;
    for (const key of keys) {
        if (cancel?.aborted) throw new Error('cancelled');
        try {
            const { text, model } = await completion(TYPHOON_URL, key, {
                model: TYPHOON_MODEL,
                messages,
                max_tokens: maxTokens,
                temperature,
            }, {}, TYPHOON_TIMEOUT_MS, cancel);
            typhoonPool.reward(key);
            return { text, provider: 'typhoon', model };
        } catch (err) {
            lastErr = err;
            if (cancel?.aborted) throw err; // the other provider already answered; not this key's fault
            const cool = cooldownFor(err);
            console.warn(`Typhoon key ${tail(key)} failed: ${err instanceof Error ? err.message : err}`);
            if (cool === null) break; // bad request: another key will not help
            typhoonPool.penalize(key, cool);
        }
    }
    console.warn(`Typhoon pool exhausted (${typhoonPool.available()}/${typhoonPool.size} keys available).`);
    throw lastErr;
}

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const list = (v: string | undefined, d: string) =>
    (v || d).split(',').map((m) => m.trim()).filter(Boolean);
const CHAT_MODELS = list(process.env.OPENROUTER_MODELS, 'anthropic/claude-haiku-5.5,google/gemini-3.1-flash-lite,deepseek/deepseek-v4.1-flash');
const GUARD_MODELS = list(process.env.OPENROUTER_GUARD_MODELS, 'google/gemini-3.1-flash-lite,anthropic/claude-haiku-5.5');

async function viaOpenRouter(models: string[], messages: Msg[], maxTokens: number, temperature: number, cancel?: AbortSignal): Promise<LlmResult> {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error('No OpenRouter key configured');
    const { text, model } = await completion(
        OPENROUTER_URL,
        key,
        { model: models[0], models, messages, max_tokens: maxTokens, temperature },
        { 'HTTP-Referer': 'https://web-portfolios-phi.vercel.app/', 'X-Title': 'Chayakrit Portfolio Chat' },
        25_000,
        cancel
    );
    return { text, provider: 'openrouter', model };
}

export function hasAnyProvider(): boolean {
    return typhoonPool.size > 0 || !!process.env.OPENAI_API_KEY;
}

const HEDGE_MS = Number(process.env.CHAT_HEDGE_MS) || 8_000;

/**
 * Main chat. Typhoon (rotating keys) starts first; if it has not answered within HEDGE_MS, or fails,
 * OpenRouter starts in parallel. The first successful answer wins and the other request is cancelled.
 */
export function chatCompletion(messages: Msg[], maxTokens = 900): Promise<LlmResult> {
    const hasTyphoon = typhoonPool.size > 0;
    const hasOpenRouter = !!process.env.OPENAI_API_KEY;
    if (!hasTyphoon && !hasOpenRouter) return Promise.reject(new Error('No LLM provider configured'));
    if (!hasTyphoon) return viaOpenRouter(CHAT_MODELS, messages, maxTokens, 0.4);
    if (!hasOpenRouter) return viaTyphoon(messages, maxTokens, 0.4);

    return new Promise<LlmResult>((resolve, reject) => {
        const stopTyphoon = new AbortController();
        const stopOpenRouter = new AbortController();
        let done = false;
        let running = 0;
        let openRouterStarted = false;
        let lastErr: unknown;

        const succeed = (result: LlmResult, loser: AbortController) => {
            if (done) return;
            done = true;
            clearTimeout(hedgeTimer);
            loser.abort();
            resolve(result);
        };
        const fail = (err: unknown) => {
            lastErr = err;
            running--;
            if (!done && running === 0 && openRouterStarted) {
                done = true;
                reject(lastErr);
            }
        };
        const startOpenRouter = () => {
            if (done || openRouterStarted) return;
            openRouterStarted = true;
            running++;
            viaOpenRouter(CHAT_MODELS, messages, maxTokens, 0.4, stopOpenRouter.signal).then(
                (r) => succeed(r, stopTyphoon),
                fail
            );
        };

        running++;
        viaTyphoon(messages, maxTokens, 0.4, stopTyphoon.signal).then(
            (r) => succeed(r, stopOpenRouter),
            (err) => {
                startOpenRouter();
                fail(err);
            }
        );
        const hedgeTimer = setTimeout(startOpenRouter, HEDGE_MS);
    });
}

/** Leak reviewer: a different provider from the chat model where possible (OpenRouter first, then Typhoon). */
export async function guardCompletion(messages: Msg[]): Promise<LlmResult> {
    const attempts: (() => Promise<LlmResult>)[] = [];
    if (process.env.OPENAI_API_KEY) attempts.push(() => viaOpenRouter(GUARD_MODELS, messages, 5, 0));
    if (typhoonPool.size) attempts.push(() => viaTyphoon(messages, 5, 0));
    return runInOrder(attempts);
}

async function runInOrder(attempts: (() => Promise<LlmResult>)[]): Promise<LlmResult> {
    if (!attempts.length) throw new Error('No LLM provider configured');
    let lastErr: unknown;
    for (const attempt of attempts) {
        try {
            return await attempt();
        } catch (err) {
            lastErr = err;
        }
    }
    throw lastErr;
}

export { HttpError };
