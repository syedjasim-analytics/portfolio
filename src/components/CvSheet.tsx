import React from 'react';
import { CvDocument } from '../types/cv';

interface CvSheetProps {
  cv: CvDocument;
}

export const CvSheet: React.FC<CvSheetProps> = ({ cv }) => {
  const visibleSkills = cv.skills.filter((s) => s.visible);
  const visibleExperience = cv.experience.filter((e) => e.visible);
  const visibleProjects = cv.projects.filter((p) => p.visible);
  const visibleCerts = cv.certifications.filter((c) => c.visible);
  const visibleEdu = cv.education.filter((e) => e.visible);

  const contactItems = [
    { label: cv.contact.phone, href: '' },
    { label: cv.contact.email, href: `mailto:${cv.contact.email}` },
    { label: cv.contact.portfolioLabel, href: cv.contact.portfolioUrl },
    { label: cv.contact.linkedinLabel, href: cv.contact.linkedinUrl },
    { label: cv.contact.githubLabel, href: cv.contact.githubUrl },
    { label: cv.contact.location, href: '' },
  ].filter((item) => item.label.trim().length > 0);

  return (
    <article
      data-testid="cv-sheet-preview"
      aria-label="CV Document Preview"
      className="cv-paper print-only-sheet mx-auto w-full max-w-[794px] bg-white px-7 py-7 sm:px-10 sm:py-8 shadow-[0_1px_3px_rgba(15,23,42,0.08),0_12px_32px_rgba(15,23,42,0.06)] border border-slate-200/80 text-[11.5px] leading-[1.38]"
    >
      {/* Centered Header matching original CV pattern */}
      <header className="text-center pb-2.5 border-b-[1.5px] border-[#1B365D]">
        <h1 className="text-[24px] sm:text-[26px] font-bold tracking-[0.02em] text-[#1B365D] uppercase leading-tight">
          {cv.fullName}
        </h1>
        <p className="mt-0.5 text-[12.5px] font-bold tracking-[0.04em] text-zinc-900 uppercase">
          {cv.roleTitle}
        </p>
        <p className="mt-1.5 text-[11px] text-zinc-700 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5">
          {contactItems.map((item, idx) => (
            <React.Fragment key={`${item.label}-${idx}`}>
              {item.href ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-800 hover:text-[#1B365D] underline-offset-2 hover:underline"
                >
                  {item.label}
                </a>
              ) : (
                <span>{item.label}</span>
              )}
              {idx < contactItems.length - 1 && (
                <span aria-hidden="true" className="text-zinc-400">
                  |
                </span>
              )}
            </React.Fragment>
          ))}
        </p>
      </header>

      {/* Professional Summary */}
      {cv.summary.trim() && (
        <section className="mt-3">
          <h2 className="text-[12px] font-bold tracking-[0.02em] text-[#1B365D] uppercase mb-1">
            PROFESSIONAL SUMMARY
          </h2>
          <p className="text-zinc-900 text-[11.2px] leading-[1.38]">{cv.summary}</p>
        </section>
      )}

      {/* Skills */}
      {visibleSkills.length > 0 && (
        <section className="mt-3">
          <h2 className="text-[12px] font-bold tracking-[0.02em] text-[#1B365D] uppercase mb-1">
            SKILLS
          </h2>
          <div className="space-y-0.5">
            {visibleSkills.map((skill) => (
              <p key={skill.id} className="text-[11.2px] leading-[1.35] text-zinc-900">
                <strong className="font-bold text-zinc-950">{skill.category}:</strong>{' '}
                <span>{skill.items}</span>
              </p>
            ))}
          </div>
        </section>
      )}

      {/* Professional Experience */}
      {visibleExperience.length > 0 && (
        <section className="mt-3">
          <h2 className="text-[12px] font-bold tracking-[0.02em] text-[#1B365D] uppercase mb-1">
            PROFESSIONAL EXPERIENCE
          </h2>
          <div className="space-y-2.5">
            {visibleExperience.map((exp) => (
              <div key={exp.id}>
                <p className="text-[11.5px] font-bold text-zinc-950 leading-snug">
                  {exp.role} - {exp.company}
                </p>
                <p className="text-[10.8px] italic text-zinc-700 leading-snug mb-1">
                  {exp.period} | {exp.location}
                </p>
                <ul className="space-y-0.5 pl-2.5 text-[11.1px] leading-[1.35] text-zinc-900">
                  {exp.bullets.map((bullet, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-1.5">
                      <span aria-hidden="true" className="select-none shrink-0">
                        -
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Selected Projects */}
      {visibleProjects.length > 0 && (
        <section className="mt-3">
          <h2 className="text-[12px] font-bold tracking-[0.02em] text-[#1B365D] uppercase mb-1">
            SELECTED PROJECTS
          </h2>
          <div className="space-y-2">
            {visibleProjects.map((proj) => (
              <div key={proj.id}>
                <p className="text-[11.4px] font-bold text-zinc-950 leading-snug">
                  {proj.title} - {proj.stack}
                </p>
                <div className="pl-2.5 text-[11.1px] leading-[1.35] text-zinc-900 space-y-0.5">
                  <p className="flex items-start gap-1.5">
                    <span aria-hidden="true" className="select-none shrink-0">
                      -
                    </span>
                    <span>{proj.description}</span>
                  </p>
                  {proj.linkLabel.trim() && (
                    <p className="flex items-start gap-1.5">
                      <span aria-hidden="true" className="select-none shrink-0">
                        -
                      </span>
                      <a
                        href={proj.linkUrl || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="underline text-zinc-900 hover:text-[#1B365D]"
                      >
                        {proj.linkLabel}
                      </a>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Certifications & Credentials */}
      {visibleCerts.length > 0 && (
        <section className="mt-3">
          <h2 className="text-[12px] font-bold tracking-[0.02em] text-[#1B365D] uppercase mb-1">
            CERTIFICATIONS &amp; CREDENTIALS
          </h2>
          <ul className="pl-2.5 space-y-0.5 text-[11.1px] leading-[1.35] text-zinc-900">
            {visibleCerts.map((cert) => (
              <li key={cert.id} className="flex items-start gap-1.5">
                <span aria-hidden="true" className="select-none shrink-0">
                  -
                </span>
                {cert.url ? (
                  <a
                    href={cert.url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline text-zinc-900 hover:text-[#1B365D]"
                  >
                    {cert.text}
                  </a>
                ) : (
                  <span>{cert.text}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Education */}
      {visibleEdu.length > 0 && (
        <section className="mt-3">
          <h2 className="text-[12px] font-bold tracking-[0.02em] text-[#1B365D] uppercase mb-1">
            EDUCATION
          </h2>
          <div className="space-y-1.5">
            {visibleEdu.map((edu) => (
              <div key={edu.id}>
                <p className="text-[11.4px] font-bold text-zinc-950 leading-snug">
                  {edu.degree} - {edu.institution}
                </p>
                <p className="text-[10.8px] italic text-zinc-700 leading-snug">
                  {edu.details}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* More Work */}
      {cv.moreWorkText.trim() && (
        <section className="mt-3">
          <h2 className="text-[12px] font-bold tracking-[0.02em] text-[#1B365D] uppercase mb-0.5">
            MORE WORK
          </h2>
          <p className="text-[11.1px] leading-[1.35] text-zinc-900">
            {cv.moreWorkText.includes('github.com/syedjasim-analytics') ? (
              <>
                {(() => {
                  const prefix = cv.moreWorkText.split('github.com/syedjasim-analytics')[0];
                  const portfolioHost = prefix.includes('syedjasim-analytics.github.io/portfolio/')
                    ? 'syedjasim-analytics.github.io/portfolio/'
                    : prefix.includes('syedjasim-analytics.github.io/portfolio')
                    ? 'syedjasim-analytics.github.io/portfolio'
                    : 'syedjasim-analytics.github.io';
                  return prefix.split(portfolioHost).map((part, i, arr) => (
                    <React.Fragment key={i}>
                      {part}
                      {i < arr.length - 1 && (
                        <a
                          href={cv.contact.portfolioUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="underline text-[#1B365D]"
                        >
                          {portfolioHost}
                        </a>
                      )}
                    </React.Fragment>
                  ));
                })()}
                <a
                  href={cv.moreWorkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline text-[#1B365D]"
                >
                  github.com/syedjasim-analytics
                </a>
                {cv.moreWorkText.split('github.com/syedjasim-analytics')[1]}
              </>
            ) : (
              cv.moreWorkText
            )}
          </p>
        </section>
      )}
    </article>
  );
};
