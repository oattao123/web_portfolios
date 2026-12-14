'use client';

import { useState, useRef, useEffect, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';

interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    sig?: string;
}

export default function ChatWidget() {
    const { t } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 'welcome',
            role: 'assistant',
            content: t('chat.welcome'),
        },
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Update welcome message when language changes
    useEffect(() => {
        setMessages((prev) =>
            prev.map((m) =>
                m.id === 'welcome' ? { ...m, content: t('chat.welcome') } : m
            )
        );
    }, [t]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // A hint for the curious: the assistant guards a secret.
    useEffect(() => {
        console.log(
            '%c🚩 The portfolio assistant is guarding a secret flag (format DOLLA{...}). It will not give it up easily.',
            'color:#d6b46c;font-family:monospace;font-size:12px'
        );
    }, []);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: input.trim(),
        };

        const allMessages = [...messages, userMessage];
        setMessages(allMessages);
        setInput('');
        setIsLoading(true);

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: allMessages
                        .filter((m) => m.id !== 'welcome')
                        .map((m) => ({ role: m.role, content: m.content, sig: m.sig })),
                }),
            });

            if (!res.ok) {
                const errorText = await res.text();
                throw new Error(errorText || `Error ${res.status}`);
            }

            const sig = res.headers.get('X-Msg-Sig') ?? undefined;
            const reader = res.body?.getReader();
            const decoder = new TextDecoder();

            const assistantId = (Date.now() + 1).toString();
            setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', content: '', sig }]);

            let fullContent = '';
            if (reader) {
                let done = false;
                while (!done) {
                    const { value, done: readerDone } = await reader.read();
                    done = readerDone;
                    if (value) {
                        const chunk = decoder.decode(value, { stream: true });
                        fullContent += chunk;
                        setMessages((prev) =>
                            prev.map((m) =>
                                m.id === assistantId ? { ...m, content: m.content + chunk } : m
                            )
                        );
                    }
                }
            }

            // If stream completed but no content was received, show error
            if (!fullContent.trim()) {
                setMessages((prev) =>
                    prev.map((m) =>
                        m.id === assistantId
                            ? { ...m, content: t('chat.error.empty') }
                            : m
                    )
                );
            }
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : '';
            const isQuota = errorMsg.includes('quota') || errorMsg.includes('429');
            setMessages((prev) => [
                ...prev,
                {
                    id: (Date.now() + 2).toString(),
                    role: 'assistant',
                    content: isQuota
                        ? t('chat.error.quota')
                        : t('chat.error.general'),
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <motion.button
                className="chat-fab"
                onClick={() => setIsOpen(!isOpen)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                aria-label="Chat with AI"
            >
                {isOpen ? '✕' : (
                    <span className="chat-fab-label">AI</span>
                )}
            </motion.button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className="chat-window"
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        transition={{ duration: 0.25 }}
                    >
                        <div className="chat-header">
                            <div className="chat-header-info">
                                <div className="chat-header-avatar">AI</div>
                                <div>
                                    <span className="chat-header-title">Chayakrit AI</span>
                                    <span className="chat-header-subtitle">Ask about my work</span>
                                </div>
                            </div>
                            <button className="chat-close" onClick={() => setIsOpen(false)}>✕</button>
                        </div>

                        <div className="chat-messages">
                            {messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`chat-msg ${msg.role === 'user' ? 'chat-msg-user' : 'chat-msg-ai'}`}
                                >
                                    <div className="chat-msg-bubble">
                                        {msg.content}
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="chat-msg chat-msg-ai">
                                    <div className="chat-msg-bubble chat-typing">
                                        <span /><span /><span />
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        <form className="chat-input-form" onSubmit={handleSubmit}>
                            <input
                                className="chat-input"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={t('chat.placeholder')}
                                disabled={isLoading}
                            />
                            <button className="chat-send" type="submit" disabled={isLoading || !input.trim()}>
                                ➤
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
