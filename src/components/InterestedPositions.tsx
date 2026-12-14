'use client';

import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import SectionWrapper from './SectionWrapper';
import { useLanguage } from '@/context/LanguageContext';

const container = {
    hidden: {},
    visible: {
        transition: { staggerChildren: 0.15 },
    },
};

const cardAnim = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export default function InterestedPositions() {
    const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });
    const { t } = useLanguage();

    const positions = [
        {
            titleKey: 'pos.ai.title',
            descKey: 'pos.ai.desc',
            highlights: ['LLM / RAG', 'Deep Learning', 'MLOps', 'Model Deployment'],
        },
        {
            titleKey: 'pos.cyber.title',
            descKey: 'pos.cyber.desc',
            highlights: ['AI Threat Detection', 'SIEM & SOAR', 'Malware Analysis', 'Penetration Testing'],
        },
        {
            titleKey: 'pos.ds.title',
            descKey: 'pos.ds.desc',
            highlights: ['Statistical Modeling', 'Feature Engineering', 'Data Visualization', 'Predictive Analytics'],
        },
        {
            titleKey: 'pos.de.title',
            descKey: 'pos.de.desc',
            highlights: ['ETL Pipelines', 'Data Warehousing', 'Apache Spark', 'Cloud Infrastructure'],
        },
    ];

    return (
        <SectionWrapper id="positions" className="positions">
            <div className="container">
                <h2 className="section-title">
                    {t('pos.title1')} <span className="gradient-text">{t('pos.title2')}</span>
                </h2>
                <p className="section-subtitle">
                    {t('pos.subtitle')}
                </p>

                <motion.div
                    ref={ref}
                    className="positions-grid"
                    variants={container}
                    initial="hidden"
                    animate={inView ? 'visible' : 'hidden'}
                >
                    {positions.map((pos, i) => (
                        <motion.div key={pos.titleKey} className="position-card" variants={cardAnim}>
                            <div className="position-icon">{String(i + 1).padStart(2, '0')}</div>
                            <h3 className="position-title">{t(pos.titleKey)}</h3>
                            <p className="position-description">{t(pos.descKey)}</p>
                            <div className="position-highlights">
                                {pos.highlights.map((h) => (
                                    <span key={h} className="position-highlight-tag">
                                        {h}
                                    </span>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </SectionWrapper>
    );
}
