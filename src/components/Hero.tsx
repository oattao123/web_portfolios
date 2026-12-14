'use client';

import { motion } from 'framer-motion';
import { FiDownload, FiArrowRight, FiGithub, FiMail, FiFacebook, FiInstagram } from 'react-icons/fi';
import { useLanguage } from '@/context/LanguageContext';

const fade = (delay: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export default function Hero() {
    const { t } = useLanguage();

    const meta = [
        { label: t('hero.meta.base'), value: t('hero.meta.baseValue') },
        { label: t('hero.meta.study'), value: t('hero.meta.studyValue') },
        { label: t('hero.meta.latest'), value: t('hero.meta.latestValue') },
        { label: t('hero.meta.pub'), value: t('hero.meta.pubValue') },
    ];

    return (
        <section className="hero" id="hero">
            <div className="hero-grid-bg" aria-hidden="true" />
            <div className="container hero-content">
                <motion.div className="hero-badge" {...fade(0.05)}>
                    <span className="hero-badge-dot" />
                    {t('hero.badge')}
                </motion.div>

                <motion.p className="hero-title" {...fade(0.12)}>
                    Chayakrit Charoenthammakit — {t('hero.title')}
                </motion.p>

                <motion.h1 className="hero-name" {...fade(0.2)}>
                    {t('hero.headline')}
                </motion.h1>

                <motion.p className="hero-description" {...fade(0.3)}>
                    {t('hero.description')}
                </motion.p>

                <motion.div className="hero-buttons" {...fade(0.4)}>
                    <a href="#projects" className="btn-primary">
                        {t('hero.viewProjects')} <FiArrowRight />
                    </a>
                    <a href="/Chayakrit_CV.pdf" download className="btn-secondary">
                        <FiDownload /> CV
                    </a>
                    <a
                        href="https://github.com/oattao123"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-icon"
                        aria-label="GitHub"
                    >
                        <FiGithub />
                    </a>
                    <a
                        href="https://www.facebook.com/oatandgiparang"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-icon"
                        aria-label="Facebook"
                    >
                        <FiFacebook />
                    </a>
                    <a
                        href="https://www.instagram.com/luvf_l/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-icon"
                        aria-label="Instagram"
                    >
                        <FiInstagram />
                    </a>
                    <a href="#contact" className="btn-icon" aria-label={t('hero.getInTouch')}>
                        <FiMail />
                    </a>
                </motion.div>

                <motion.dl className="hero-meta" {...fade(0.5)}>
                    {meta.map((m) => (
                        <div key={m.label} className="hero-meta-item">
                            <dt>{m.label}</dt>
                            <dd>{m.value}</dd>
                        </div>
                    ))}
                </motion.dl>
            </div>
        </section>
    );
}
