'use client';

import SectionWrapper from './SectionWrapper';
import { useLanguage } from '@/context/LanguageContext';

const jobs = [
    {
        key: 'job0',
        date: 'Nov 2026',
        tags: ['AI Security', 'Prompt Injection', 'LLM Internals', 'CTF Design', 'Mentoring'],
    },
    {
        key: 'job1',
        date: '2025',
        tags: ['AI Threat Detection', 'ML Security Analytics', 'Penetration Testing', 'Digital Forensics', 'LLM for Security', 'OSINT'],
    },
    {
        key: 'job2',
        date: '2024',
        tags: ['AI Trading', 'Machine Learning', 'Financial Markets', 'Quantitative Analysis'],
    },
    {
        key: 'job3',
        date: '2023',
        tags: ['Flutter', 'Dart', 'iOS', 'Android', 'AI Integration', 'REST API'],
    },
];

export default function Experience() {
    const { t } = useLanguage();

    return (
        <SectionWrapper id="experience" className="experience">
            <div className="container">
                <h2 className="section-title">
                    {t('exp.title1')} <span className="gradient-text">{t('exp.title2')}</span>
                </h2>
                <p className="section-subtitle">{t('exp.subtitle')}</p>

                <div className="timeline">
                    {jobs.map((job) => (
                        <div key={job.key} className="timeline-item">
                            <div className="timeline-date">{job.date}</div>
                            <div className="timeline-card">
                                <h3 className="timeline-title">{t(`exp.${job.key}.title`)}</h3>
                                <p className="timeline-company">{t(`exp.${job.key}.company`)}</p>
                                <p className="timeline-description">{t(`exp.${job.key}.desc`)}</p>
                                <div className="timeline-tech">
                                    {job.tags.map((tag) => (
                                        <span key={tag} className="timeline-tech-tag">{tag}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </SectionWrapper>
    );
}
