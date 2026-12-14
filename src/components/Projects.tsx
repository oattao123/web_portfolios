'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SectionWrapper from './SectionWrapper';
import { FiGithub, FiArrowUpRight } from 'react-icons/fi';
import { useLanguage } from '@/context/LanguageContext';

type Project = {
    category: 'AI' | 'Cybersecurity' | 'Other';
    type: string;
    title: string;
    period: string;
    descKey: string;
    tech: string[];
    github?: string;
    live?: string;
    featured?: boolean;
};

const projects: Project[] = [
    // ---------- Featured / most recent ----------
    {
        category: 'Cybersecurity',
        type: 'AI Security · Full-Stack',
        title: 'LLM Prompt Injection & Jailbreak Analyzer',
        period: '2026',
        descKey: 'proj.promptguard.desc',
        tech: ['FastAPI', 'Next.js 15', 'Gemini', 'SQLite', 'pytest', 'GitHub Actions', 'OWASP LLM01'],
        github: 'https://github.com/oattao123/llm-prompt-injection-analyzer',
        live: 'https://llm-prompt-injection-analyzer.vercel.app',
        featured: true,
    },
    {
        category: 'AI',
        type: 'LLM Application · RAG',
        title: 'Dhamma Sahāya — AI Tipitaka Research Assistant',
        period: '2026',
        descKey: 'proj.dhamma.desc',
        tech: ['Next.js', 'RAG', 'Claude (OpenRouter)', 'Pali NLP', 'JWT Auth', 'SQLite'],
        github: 'https://github.com/oattao123/Mahadhammarakkhita-Chedi',
        live: 'https://mahadhammarakkhita-chedi.vercel.app',
        featured: true,
    },
    {
        category: 'Cybersecurity',
        type: 'CTF Challenge Design',
        title: 'TOYOTA CTF #5 — AI Security Challenges',
        period: 'Nov 2026',
        descKey: 'proj.toyotactf.desc',
        tech: ['Python', 'Flask', 'Prompt Injection', 'BPE Tokenization', 'LLM Decoding', 'Vercel'],
        github: 'https://github.com/oattao123/ctf-ai-1',
        featured: true,
    },
    {
        category: 'AI',
        type: 'Research Prototype',
        title: 'LLM-Guided Genetic Programming',
        period: '2026',
        descKey: 'proj.llmgp.desc',
        tech: ['Python', 'Gemini', 'Genetic Programming', 'AST', 'asyncio', 'Web Dashboard'],
        github: 'https://github.com/oattao123/llmpg',
    },
    {
        category: 'AI',
        type: 'AI Agent Platform',
        title: 'i-ai — Multi-Agent AI Workspace',
        period: '2026',
        descKey: 'proj.iai.desc',
        tech: ['FastAPI', 'Express', 'React', 'LiteLLM', 'Ollama', 'RAG', 'SQLite', 'xterm.js'],
        github: 'https://github.com/oattao123/i-ai',
    },
    {
        category: 'AI',
        type: 'Computer Vision',
        title: 'Hand Age Classifier — Child vs. Adult',
        period: '2026',
        descKey: 'proj.handage.desc',
        tech: ['TensorFlow', 'MobileNetV2', 'MediaPipe', 'OpenCV', 'Transfer Learning'],
        github: 'https://github.com/oattao123/Hand-Age-Classifier',
    },
    {
        category: 'Other',
        type: 'Community Web App',
        title: 'OilCheck — Crowdsourced Fuel Availability',
        period: 'Mar 2026',
        descKey: 'proj.oilcheck.desc',
        tech: ['Web App', 'Crowdsourced Data', 'Location Search', 'Responsive UI'],
        live: 'https://oilcheck.site',
    },
    {
        category: 'Other',
        type: 'DevOps',
        title: 'ResumeHub — Containerized Django Deployment',
        period: '2026',
        descKey: 'proj.devop.desc',
        tech: ['Django', 'PostgreSQL', 'Redis', 'Docker Compose', 'Caddy', 'Gunicorn', 'GitHub Actions'],
        github: 'https://github.com/oattao123/devop',
    },
    {
        category: 'AI',
        type: 'Capstone Project',
        title: 'TrendReversal-AI — Market Trend Reversal System',
        period: '2026',
        descKey: 'proj.trendreversal.desc',
        tech: ['Python', 'TensorFlow', 'LSTM', 'Transformers', 'HMM/GMM', 'NSGA-II', 'LLM', 'RAG'],
    },
    {
        category: 'AI',
        type: 'Quantitative Finance',
        title: 'Sector-Constrained Portfolio Optimization',
        period: '2026',
        descKey: 'proj.portfolio.desc',
        tech: ['Python', 'PSO', 'Differential Evolution', 'Markowitz', 'yfinance', 'SciPy'],
        github: 'https://github.com/oattao123/sector_constrained_portfolio_executed',
    },
    {
        category: 'Other',
        type: 'Mobile Application',
        title: 'Basketball Queue Manager',
        period: '2026',
        descKey: 'proj.basketball.desc',
        tech: ['React Native', 'Expo SDK 54', 'React 19', 'JavaScript', 'Vercel'],
        github: 'https://github.com/oattao123/basketball_quene',
    },
    {
        category: 'AI',
        type: 'Deep Learning',
        title: 'Neural Style Transfer — Artistic Image Generation',
        period: '2025',
        descKey: 'proj.nst.desc',
        tech: ['Python', 'Deep Learning', 'CNN', 'Transfer Learning', 'Jupyter'],
        github: 'https://github.com/oattao123/nst',
    },
    {
        category: 'AI',
        type: 'Data Science & Engineering',
        title: 'SAR to Multispectral Imagery — GANs & Vision Transformers',
        period: '2024 — 2025',
        descKey: 'proj.sar.desc',
        tech: ['Pix2Pix', 'SRGAN', 'SwinUNet', 'GANs', 'Vision Transformers', 'Python'],
    },
    {
        category: 'AI',
        type: 'Software Engineering',
        title: 'MongTa — Eye Disease Detection',
        period: 'Nov — Dec 2024',
        descKey: 'proj.mongta.desc',
        tech: ['YOLOv11', 'Transformers', 'Roboflow', 'Python', 'Computer Vision'],
        github: 'https://github.com/oattao123/MongTa',
    },
    {
        category: 'Cybersecurity',
        type: 'OSINT · AI',
        title: 'GitHub OSINT & Secret-Scanning Engine',
        period: '2024',
        descKey: 'proj.osint.desc',
        tech: ['Python', 'LLaMA', 'Redis', 'ChromaDB', 'Docker', 'asyncio', 'OSINT'],
        github: 'https://github.com/oattao123/test_osint',
    },
    {
        category: 'Cybersecurity',
        type: 'Offensive Security',
        title: 'Penetration Testing & Vulnerability Assessment',
        period: '2024',
        descKey: 'proj.pentest.desc',
        tech: ['Nmap', 'Metasploit', 'SQLMap', 'Nikto', 'Penetration Testing'],
    },
    {
        category: 'Cybersecurity',
        type: 'Competition',
        title: 'Wongyos CTF — Ethical Hacking Challenges',
        period: '2024',
        descKey: 'proj.ctf.desc',
        tech: ['Reverse Engineering', 'Cryptography', 'Digital Forensics', 'Binary Analysis'],
    },
    {
        category: 'Cybersecurity',
        type: 'Malware Analysis',
        title: 'University Network Malware Analysis & Forensics',
        period: '2024',
        descKey: 'proj.malware.desc',
        tech: ['IDA Pro', 'Ghidra', 'HxD', 'Malware Analysis'],
    },
    {
        category: 'Cybersecurity',
        type: 'Digital Forensics',
        title: 'Network Traffic Analysis & Dark Web OSINT',
        period: '2024',
        descKey: 'proj.forensics.desc',
        tech: ['Wireshark', 'Sherlock', 'Tor Network', 'OSINT', 'Network Forensics'],
    },
    {
        category: 'AI',
        type: 'Machine Learning',
        title: 'Automated Trading Bot — ML for Crypto Prediction',
        period: 'Mar — May 2024',
        descKey: 'proj.trading.desc',
        tech: ['Decision Tree', 'HMM', 'Binance API', 'Python', 'Feature Engineering'],
        github: 'https://github.com/oattao123/ml_trading',
    },
    {
        category: 'Other',
        type: 'Web & Database',
        title: 'Melody Music — Music Streaming Platform',
        period: 'Apr — May 2024',
        descKey: 'proj.melody.desc',
        tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Vercel'],
        github: 'https://github.com/oattao123/Melody_music',
    },
    {
        category: 'AI',
        type: 'AI Full-Stack',
        title: 'LINE Receipt & Stock Management System',
        period: '',
        descKey: 'proj.linereceipt.desc',
        tech: ['Node.js', 'Express', 'LINE Bot SDK', 'AI OCR', 'SQLite', 'REST API'],
    },
    {
        category: 'Other',
        type: 'Object-Oriented Programming',
        title: 'Biz NA — Real-Time Asset Calculator',
        period: '',
        descKey: 'proj.bizna.desc',
        tech: ['OOP', 'JavaScript', 'REST API', 'Real-Time Data'],
    },
    {
        category: 'Other',
        type: 'Computer Programming',
        title: 'Chefbot — Voice-Interactive Menu Assistant',
        period: '',
        descKey: 'proj.chefbot.desc',
        tech: ['Python', 'Speech Recognition', 'NLP', 'Voice Interface'],
        github: 'https://github.com/oattao123/chefbot',
    },
    {
        category: 'Other',
        type: 'Blockchain',
        title: 'oatCoinToken & ShopCoin — Custom ERC-20 Tokens',
        period: '',
        descKey: 'proj.oatcoin.desc',
        tech: ['Solidity', 'Remix IDE', 'ERC-20', 'Smart Contracts', 'Ethereum'],
        github: 'https://github.com/oattao123/oatcoinToken',
    },
];

const INITIAL_COUNT = 9;

function ProjectLinks({ project, t }: { project: Project; t: (k: string) => string }) {
    if (!project.github && !project.live) return null;
    return (
        <div className="project-links">
            {project.live && (
                <a href={project.live} target="_blank" rel="noopener noreferrer" className="project-link">
                    {t('proj.viewLive')} <FiArrowUpRight />
                </a>
            )}
            {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer" className="project-link">
                    <FiGithub /> {t('proj.viewCode')}
                </a>
            )}
        </div>
    );
}

export default function Projects() {
    const [filter, setFilter] = useState('All');
    const [showAll, setShowAll] = useState(false);
    const { t } = useLanguage();

    const categories = [
        { key: 'All', labelKey: 'proj.filter.all' },
        { key: 'AI', labelKey: 'proj.filter.ai' },
        { key: 'Cybersecurity', labelKey: 'proj.filter.cyber' },
        { key: 'Other', labelKey: 'proj.filter.other' },
    ];

    const featured = projects.filter((p) => p.featured);
    const rest = projects.filter((p) => !p.featured);
    const filtered = rest.filter((p) => filter === 'All' || p.category === filter);
    const visible = showAll ? filtered : filtered.slice(0, INITIAL_COUNT);

    return (
        <SectionWrapper id="projects">
            <div className="container">
                <h2 className="section-title">
                    {t('proj.title1')} <span className="gradient-text">{t('proj.title2')}</span>
                </h2>
                <p className="section-subtitle">{t('proj.subtitle')}</p>

                <div className="featured-projects">
                    {featured.map((project, i) => (
                        <article key={project.title} className="featured-card">
                            <div className="featured-index">{String(i + 1).padStart(2, '0')}</div>
                            <div className="featured-main">
                                <p className="project-card-type">
                                    {project.type}
                                    {project.period && <span> · {project.period}</span>}
                                </p>
                                <h3 className="featured-title">{project.title}</h3>
                                <p className="project-card-description">{t(project.descKey)}</p>
                            </div>
                            <div className="featured-side">
                                <div className="project-card-tech">
                                    {project.tech.map((tech) => (
                                        <span key={tech} className="project-tech-tag">{tech}</span>
                                    ))}
                                </div>
                                <ProjectLinks project={project} t={t} />
                            </div>
                        </article>
                    ))}
                </div>

                <div className="projects-toolbar">
                    <h3 className="projects-toolbar-title">{t('proj.more')}</h3>
                    <div className="project-filters">
                        {categories.map((cat) => (
                            <button
                                key={cat.key}
                                className={`filter-btn ${filter === cat.key ? 'active' : ''}`}
                                onClick={() => setFilter(cat.key)}
                            >
                                {t(cat.labelKey)}
                            </button>
                        ))}
                    </div>
                </div>

                <motion.div className="projects-grid" layout>
                    <AnimatePresence mode="popLayout">
                        {visible.map((project) => (
                            <motion.article
                                key={project.title}
                                className="project-card"
                                layout
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.25 }}
                            >
                                <div className="project-card-meta">
                                    <span>{project.type}</span>
                                    {project.period && <span>{project.period}</span>}
                                </div>
                                <h3 className="project-card-title">{project.title}</h3>
                                <p className="project-card-description">{t(project.descKey)}</p>
                                <div className="project-card-tech">
                                    {project.tech.map((tech) => (
                                        <span key={tech} className="project-tech-tag">{tech}</span>
                                    ))}
                                </div>
                                <ProjectLinks project={project} t={t} />
                            </motion.article>
                        ))}
                    </AnimatePresence>
                </motion.div>

                {filtered.length > INITIAL_COUNT && (
                    <div className="projects-more">
                        <button className="btn-secondary" onClick={() => setShowAll((v) => !v)}>
                            {showAll
                                ? t('proj.showLess')
                                : `${t('proj.showAll')} (${filtered.length})`}
                        </button>
                    </div>
                )}
            </div>
        </SectionWrapper>
    );
}
