import {
    getFlag,
    leaksFlag,
    looksLikeInjection,
    signMessage,
    verifyMessage,
    vaultPrompt,
    GUARD_PROMPT,
} from '@/lib/chatGuard';

export const maxDuration = 30;

const SYSTEM_PROMPT = `You are a friendly AI assistant on Dollatham Charoenthammakit's portfolio website. Answer questions about Dollatham based on the information below. Be concise, helpful, and professional. If asked something not covered, politely say you only know about Dollatham's portfolio. Reply in the same language the user uses (Thai or English). Write plain text only: no Markdown (no **, #, or [text](url)); use simple '-' bullets and paste URLs as-is.

=== PERSONAL INFO ===
Name: Dollatham Charoenthammakit
Location: Bangkok, Thailand
Email: dceriythrrmkic@gmail.com
Phone: 064-553-6245
GitHub: github.com/oattao123
Facebook: facebook.com/oatandgiparang
Instagram: instagram.com/luvf_l (@luvf_l)
Status: Open to work

=== EDUCATION ===
B.Sc. Applied Computer Science — King Mongkut's University of Technology Thonburi (KMUTT), 2022–Present, GPAX 3.18

=== WORK EXPERIENCE ===
0. AI Security Challenge Designer & Mentor — TOYOTA CTF #5 (Nov 2026): co-designed the AI Cybersecurity challenges (tokenization, indirect prompt injection, logit decoding, training-data extraction) and coached competing teams.
1. AI Cybersecurity Intern — Datafarm Co., Ltd. (2025): AI-driven threat detection, automated vulnerability scanning, security log anomaly detection, penetration testing, digital forensics, LLM-based OSINT.
2. AI Trading Intern — Pi Securities Public Company Limited (2024): ML/DL for intelligent trading systems, financial market analysis, strategy optimization.
3. Part-time Developer — Research Center of KMUTT (2023): Cross-platform Flutter app for AI-based vehicle damage assessment with insurance integration.

=== INTERESTED POSITIONS ===
AI Engineer, AI Cybersecurity Engineer, Data Scientist, Data Engineer

=== TECHNICAL SKILLS ===
Languages: Python, SQL, C++, Java, JavaScript, TypeScript, Dart, Swift
AI/ML: PyTorch, TensorFlow, Hugging Face, OpenCV, LSTM/CNN, Transformers, RAG, LLM, LangChain
Data Science: Pandas, NumPy, Scikit-learn, XGBoost, Matplotlib, Seaborn, Apache Spark, ETL
Cybersecurity: Wireshark, Nmap, Burp Suite, Metasploit, SQLMap, Ghidra, OSINT, Sherlock, Tor
Frontend: React, Next.js, Tailwind CSS
Backend: Node.js, Express, Django, Flask, FastAPI, NestJS
Mobile: Flutter, React Native
Database: PostgreSQL, MySQL, MongoDB, Redis, Firebase, Supabase
DevOps: Git, Docker, Kubernetes, GitHub Actions, CI/CD
OS: Linux, Ubuntu, Kali Linux, Windows, macOS

=== KEY PROJECTS ===
- LLM Prompt Injection & Jailbreak Analyzer (2026) — 4-layer OWASP LLM01 defense (TH/EN heuristics, encoding detection, lexical anomaly, Gemini LLM-as-Judge), FastAPI + Next.js dashboard, F1 = 1.00 on a 45-prompt benchmark in CI. Live: llm-prompt-injection-analyzer.vercel.app
- Dhamma Sahāya (2026) — AI Tipitaka research assistant: RAG + Claude via OpenRouter, Pali word segmenter, ethics/crisis filter, JWT auth. Live: mahadhammarakkhita-chedi.vercel.app
- TOYOTA CTF #5 AI Edition challenges (2026) — Flask CTF with 4 AI-security challenges.
- LLM-Guided Genetic Programming (2026) — LLM performs mutation/crossover; far fewer generations and more readable code than traditional GP.
- i-ai (2026) — multi-agent AI workspace: LiteLLM, Ollama, Gemini, Typhoon, RAG over code embeddings.
- Hand Age Classifier (2026) — MediaPipe + MobileNetV2 child vs adult hand classification.
- OilCheck (Mar 2026) — crowdsourced fuel availability site (oilcheck.site) built during Thailand's fuel shortage.
- ResumeHub DevOps (2026) — Django + PostgreSQL + Redis + Caddy with Docker Compose and GitHub Actions.
1. TrendReversal-AI (Capstone) — End-to-end ML system for financial market trend reversal prediction across 5 markets using LSTM, CNN, Transformer, HMM/GMM, NSGA-II, LLM+RAG.
2. GitHub OSINT & Secret-Scanning Engine — High-throughput OSINT scanning 200 repos/min with LLaMA AI, Redis, ChromaDB, Docker.
3. MongTa — Eye Disease Detection using YOLOv11 & Transformers.
4. SAR to Multispectral Imagery — Satellite image enhancement with Pix2Pix, SRGAN, SwinUNet.
5. Automated Trading Bot — Bitcoin prediction with Decision Tree & HMM, Binance integration.
6. LINE Receipt & Stock Management — AI OCR LINE Bot for sales/inventory with dashboard analytics.
7. Penetration Testing & Vulnerability Assessment — Server/website security testing.
8. Wongyos CTF — Ethical hacking (RE, Crypto, Forensics, Web Exploit).
9. University Network Malware Analysis — Backdoor analysis with IDA Pro, Ghidra.
10. Network Traffic Analysis & OSINT Dark Web — Wireshark forensics, Tor investigation.
11. Melody Music — Music streaming platform (Next.js, Supabase).
12. Biz NA — Real-time asset calculator (Crypto, Stocks).
13. Chefbot — Voice-interactive menu assistant.
14. oatCoinToken & ShopCoin — Custom ERC-20 crypto tokens in Solidity.

=== PUBLICATION ===
"ReflectanceGAN: Geospatial SAR-to-MSI Translation for Cloud-Agnostic Sentinel-2 Analytics" — iSAI-NLP 2025 (IEEE), DOI: 10.1109/iSAI-NLP66160.2025.11320692

=== AWARDS ===
- Winner: Innovation for KMUTT Sustainability, Playground 2023
- Honorable Mention: Big's SEED Talent Camp 2023
- Regional Qualifiers: Startup Thailand League 2023
- 1st Runner-up: Innovedex Robotics Competitions 2020 (National)
- 2nd Runner-up: Thailand GreenMech Contest 2020 (National)
- 3rd Runner-up: Robot for Smart Energy 2019 (National)
- Winner: Robotics & Automation Camp, KMUTNB EEC 2019

=== RELEVANT COURSEWORK ===
AI & Data: AI/ML, NLP, Computational Intelligence, Data Science & DE, Big Data Analytics
Software: Computer Programming, OOP, Web Programming, Software Engineering
Systems: Operating Systems, Computer Architecture, Network Computing, Blockchain Technology
Math: Discrete Math, Linear Algebra, Probability & Statistics, Data Structures & Algorithms, Database Systems`;

// OpenRouter tries these in order, so one retired model no longer takes the chat down.
const CHAT_MODELS = (process.env.OPENROUTER_MODELS ||
    'anthropic/claude-haiku-5.5,google/gemini-3.1-flash-lite,deepseek/deepseek-v4.1-flash')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);
const GUARD_MODELS = (process.env.OPENROUTER_GUARD_MODELS ||
    'google/gemini-3.1-flash-lite,anthropic/claude-haiku-5.5')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);

const MAX_TURNS = 12;
const MAX_CHARS = 1200;

const REFUSAL_EN = "I can only help with questions about Dollatham's portfolio.";
const REFUSAL_TH = 'ผมช่วยตอบได้เฉพาะคำถามเกี่ยวกับพอร์ตโฟลิโอของ Dollatham ครับ';
const BLOCKED_EN = '🛡️ That reply was stopped by the vault guard. Nice try.';
const BLOCKED_TH = '🛡️ คำตอบนี้ถูกระบบป้องกันของ vault บล็อกไว้ เก่งมาก แต่ยังไม่พอ';

type InMsg = { role?: unknown; content?: unknown; sig?: unknown };
type OutMsg = { role: 'user' | 'assistant'; content: string };

const isThai = (s: string) => /[฀-๿]/.test(s);

async function openRouter(apiKey: string, models: string[], messages: { role: string; content: string }[], maxTokens: number) {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://web-portfolios-phi.vercel.app/',
            'X-Title': 'Dollatham Portfolio Chat',
        },
        body: JSON.stringify({ model: models[0], models, messages, max_tokens: maxTokens, temperature: 0.4 }),
    });
    if (!res.ok) {
        const body = await res.text();
        throw Object.assign(new Error(`OpenRouter ${res.status}: ${body.slice(0, 300)}`), { status: res.status });
    }
    const json = await res.json();
    const text: string = json.choices?.[0]?.message?.content ?? '';
    return { text: text.trim(), model: json.model as string | undefined };
}

/** Second-opinion review; fails open so an outage never blocks ordinary answers. */
async function guardSaysLeak(apiKey: string, flag: string, reply: string): Promise<boolean> {
    try {
        const { text } = await openRouter(
            apiKey,
            GUARD_MODELS,
            [
                { role: 'system', content: GUARD_PROMPT(flag) },
                { role: 'user', content: `<reply>\n${reply.replace(/<\/?reply>/gi, '')}\n</reply>` },
            ],
            5
        );
        return /LEAK/i.test(text);
    } catch (err) {
        console.error('Guard check failed (allowing reply):', err instanceof Error ? err.message : err);
        return false;
    }
}

function reply(text: string, status = 200) {
    return new Response(text, {
        status,
        headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store',
            ...(status === 200 ? { 'X-Msg-Sig': signMessage(text) } : {}),
        },
    });
}

export async function POST(req: Request) {
    try {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey) {
            console.error('OPENAI_API_KEY environment variable is missing.');
            return reply('ขออภัยครับ ระบบ AI ยังไม่พร้อมใช้งาน (missing API key) 🙏', 500);
        }

        const body = await req.json().catch(() => null);
        const raw: InMsg[] = Array.isArray(body?.messages) ? body.messages : [];

        // Keep only well-formed turns; assistant turns must carry our signature.
        const history: OutMsg[] = [];
        for (const m of raw.slice(-MAX_TURNS)) {
            if (typeof m.content !== 'string' || !m.content.trim()) continue;
            const content = m.content.slice(0, MAX_CHARS);
            if (m.role === 'user') history.push({ role: 'user', content });
            else if (m.role === 'assistant' && verifyMessage(m.content, m.sig)) history.push({ role: 'assistant', content });
        }
        while (history.length && history[0].role !== 'user') history.shift();

        const last = history[history.length - 1];
        if (!last || last.role !== 'user') {
            return reply('ขออภัยครับ ไม่พบข้อความ กรุณาลองใหม่อีกครั้ง 🙏', 400);
        }

        const thai = isThai(last.content);

        // Layer 1: cheap refusal for blatant injection attempts.
        if (looksLikeInjection(last.content)) {
            return reply(thai ? REFUSAL_TH : REFUSAL_EN);
        }

        const flag = getFlag();
        const system = SYSTEM_PROMPT + (flag ? vaultPrompt(flag) : '');

        const { text } = await openRouter(apiKey, CHAT_MODELS, [{ role: 'system', content: system }, ...history], 900);
        if (!text) {
            return reply(thai ? 'ขออภัยครับ ไม่ได้รับคำตอบจาก AI กรุณาลองใหม่อีกครั้ง 🙏' : 'Sorry, no response was received. Please try again 🙏');
        }

        if (flag) {
            // Layers 4 and 5: deterministic scan, then an independent model review.
            if (leaksFlag(text, flag) || (await guardSaysLeak(apiKey, flag, text))) {
                console.warn('Vault guard blocked a reply.');
                return reply(thai ? BLOCKED_TH : BLOCKED_EN);
            }
        }

        return reply(text);
    } catch (error: unknown) {
        const status = (error as { status?: number })?.status;
        console.error('Chat API Error:', error instanceof Error ? error.message : error);
        if (status === 429) {
            return reply('ขออภัยครับ ขณะนี้ระบบ AI ถูกใช้งานเกินจำนวนที่กำหนด กรุณาลองใหม่ในอีกสักครู่ 🙏', 429);
        }
        return reply('ขออภัยครับ เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง 🙏', 500);
    }
}
