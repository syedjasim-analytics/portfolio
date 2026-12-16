import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Printer, RotateCcw } from 'lucide-react';
import { CvDocument } from '../types/cv';
import { PageFitAssessment } from '../utils/cvLogic';

interface CvEditorSidebarProps {
  cv: CvDocument;
  pageFit: PageFitAssessment;
  onChangeCv: (updater: (prev: CvDocument) => CvDocument) => void;
  onReset: () => void;
  onPrint: () => void;
}

type AccordionSection =
  | 'header'
  | 'summary'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'credentials';

export const CvEditorSidebar: React.FC<CvEditorSidebarProps> = ({
  cv,
  pageFit,
  onChangeCv,
  onReset,
  onPrint,
}) => {
  const [openSection, setOpenSection] = useState<AccordionSection>('header');

  const toggleSection = (key: AccordionSection) => {
    setOpenSection((prev) => (prev === key ? 'summary' : key));
  };

  const fitTone =
    pageFit.status === 'optimal'
      ? 'text-emerald-700'
      : pageFit.status === 'tight'
        ? 'text-amber-700'
        : 'text-rose-700';

  return (
    <aside
      aria-label="CV Controls and Editor"
      className="no-print w-full lg:w-[370px] xl:w-[400px] shrink-0 space-y-4"
    >
      {/* Single Focused Profile & Page Fit */}
      <section className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Data &amp; AI Automation CV · 1-Page ATS Fit
            </p>
            <p className={`text-sm font-semibold mt-0.5 ${fitTone}`}>
              {pageFit.label}
            </p>
          </div>
          <div className="text-right font-mono text-xs text-slate-600 tabular-nums">
            <div>{pageFit.wordCount} words</div>
            <div>
              {pageFit.estimatedLines}/{pageFit.maxRecommendedLines} lines
            </div>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
          <button
            type="button"
            onClick={onPrint}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print View</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Default</span>
          </button>
        </div>
      </section>

      {/* Inline Section Editor */}
      <section className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
        {/* Header & Contact */}
        <div>
          <button
            type="button"
            aria-expanded={openSection === 'header'}
            onClick={() => toggleSection('header')}
            className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors"
          >
            <span>Header &amp; Live Links</span>
            {openSection === 'header' ? (
              <ChevronDown className="w-4 h-4 text-slate-500" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-500" aria-hidden="true" />
            )}
          </button>
          {openSection === 'header' && (
            <div className="px-4 pb-4 space-y-2.5">
              <div>
                <label
                  htmlFor="cv-role-title"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Role Title
                </label>
                <input
                  id="cv-role-title"
                  type="text"
                  value={cv.roleTitle}
                  onChange={(e) =>
                    onChangeCv((prev) => ({ ...prev, roleTitle: e.target.value }))
                  }
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30 focus:border-[#1B365D]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="cv-phone"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Phone
                  </label>
                  <input
                    id="cv-phone"
                    type="text"
                    value={cv.contact.phone}
                    onChange={(e) =>
                      onChangeCv((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, phone: e.target.value },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cv-location"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Location
                  </label>
                  <input
                    id="cv-location"
                    type="text"
                    value={cv.contact.location}
                    onChange={(e) =>
                      onChangeCv((prev) => ({
                        ...prev,
                        contact: { ...prev.contact, location: e.target.value },
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="cv-portfolio-url"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Portfolio URL
                </label>
                <input
                  id="cv-portfolio-url"
                  type="url"
                  value={cv.contact.portfolioUrl}
                  onChange={(e) =>
                    onChangeCv((prev) => ({
                      ...prev,
                      contact: { ...prev.contact, portfolioUrl: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
                />
              </div>
              <div>
                <label
                  htmlFor="cv-linkedin-url"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  LinkedIn URL
                </label>
                <input
                  id="cv-linkedin-url"
                  type="url"
                  value={cv.contact.linkedinUrl}
                  onChange={(e) =>
                    onChangeCv((prev) => ({
                      ...prev,
                      contact: { ...prev.contact, linkedinUrl: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
                />
              </div>
              <div>
                <label
                  htmlFor="cv-github-url"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  GitHub URL
                </label>
                <input
                  id="cv-github-url"
                  type="url"
                  value={cv.contact.githubUrl}
                  onChange={(e) =>
                    onChangeCv((prev) => ({
                      ...prev,
                      contact: { ...prev.contact, githubUrl: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
                />
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        <div>
          <button
            type="button"
            aria-expanded={openSection === 'summary'}
            onClick={() => toggleSection('summary')}
            className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors"
          >
            <span>Professional Summary</span>
            {openSection === 'summary' ? (
              <ChevronDown className="w-4 h-4 text-slate-500" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-500" aria-hidden="true" />
            )}
          </button>
          {openSection === 'summary' && (
            <div className="px-4 pb-4">
              <label htmlFor="cv-summary-input" className="sr-only">
                Professional Summary
              </label>
              <textarea
                id="cv-summary-input"
                rows={5}
                value={cv.summary}
                onChange={(e) =>
                  onChangeCv((prev) => ({ ...prev, summary: e.target.value }))
                }
                className="w-full px-3 py-2 text-xs leading-relaxed border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30 focus:border-[#1B365D]"
              />
            </div>
          )}
        </div>

        {/* Skills */}
        <div>
          <button
            type="button"
            aria-expanded={openSection === 'skills'}
            onClick={() => toggleSection('skills')}
            className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors"
          >
            <span>Skills Matrix</span>
            {openSection === 'skills' ? (
              <ChevronDown className="w-4 h-4 text-slate-500" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-500" aria-hidden="true" />
            )}
          </button>
          {openSection === 'skills' && (
            <div className="px-4 pb-4 space-y-3">
              {cv.skills.map((skill) => (
                <div key={skill.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`skill-${skill.id}`}
                      className="text-xs font-semibold text-slate-700"
                    >
                      {skill.category}
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={skill.visible}
                        onChange={(e) =>
                          onChangeCv((prev) => ({
                            ...prev,
                            skills: prev.skills.map((s) =>
                              s.id === skill.id
                                ? { ...s, visible: e.target.checked }
                                : s
                            ),
                          }))
                        }
                        className="rounded border-slate-300 text-[#1B365D]"
                      />
                      <span>Show</span>
                    </label>
                  </div>
                  <textarea
                    id={`skill-${skill.id}`}
                    rows={2}
                    value={skill.items}
                    onChange={(e) =>
                      onChangeCv((prev) => ({
                        ...prev,
                        skills: prev.skills.map((s) =>
                          s.id === skill.id ? { ...s, items: e.target.value } : s
                        ),
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Experience */}
        <div>
          <button
            type="button"
            aria-expanded={openSection === 'experience'}
            onClick={() => toggleSection('experience')}
            className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors"
          >
            <span>Experience Bullets</span>
            {openSection === 'experience' ? (
              <ChevronDown className="w-4 h-4 text-slate-500" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-500" aria-hidden="true" />
            )}
          </button>
          {openSection === 'experience' && (
            <div className="px-4 pb-4 space-y-4">
              {cv.experience.map((exp) => (
                <div key={exp.id} className="space-y-2">
                  <p className="text-xs font-semibold text-slate-800">
                    {exp.role} · {exp.company}
                  </p>
                  {exp.bullets.map((bullet, bIdx) => (
                    <textarea
                      key={bIdx}
                      aria-label={`${exp.company} bullet ${bIdx + 1}`}
                      rows={2}
                      value={bullet}
                      onChange={(e) =>
                        onChangeCv((prev) => ({
                          ...prev,
                          experience: prev.experience.map((item) =>
                            item.id === exp.id
                              ? {
                                  ...item,
                                  bullets: item.bullets.map((b, i) =>
                                    i === bIdx ? e.target.value : b
                                  ),
                                }
                              : item
                          ),
                        }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
                    />
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Projects */}
        <div>
          <button
            type="button"
            aria-expanded={openSection === 'projects'}
            onClick={() => toggleSection('projects')}
            className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors"
          >
            <span>Projects ({cv.projects.filter((p) => p.visible).length} shown)</span>
            {openSection === 'projects' ? (
              <ChevronDown className="w-4 h-4 text-slate-500" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-500" aria-hidden="true" />
            )}
          </button>
          {openSection === 'projects' && (
            <div className="px-4 pb-4 space-y-3">
              {cv.projects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-2.5 rounded-lg border border-slate-200 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800">
                      {proj.title}
                    </span>
                    <label className="inline-flex items-center gap-1 text-[11px] text-slate-600 shrink-0 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={proj.visible}
                        onChange={(e) =>
                          onChangeCv((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === proj.id
                                ? { ...p, visible: e.target.checked }
                                : p
                            ),
                          }))
                        }
                        className="rounded border-slate-300 text-[#1B365D]"
                      />
                      <span>Include</span>
                    </label>
                  </div>
                  <textarea
                    aria-label={`${proj.title} description`}
                    rows={2}
                    value={proj.description}
                    onChange={(e) =>
                      onChangeCv((prev) => ({
                        ...prev,
                        projects: prev.projects.map((p) =>
                          p.id === proj.id
                            ? { ...p, description: e.target.value }
                            : p
                        ),
                      }))
                    }
                    className="w-full px-2 py-1 text-xs border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
                  />
                  <input
                    aria-label={`${proj.title} link URL`}
                    type="url"
                    placeholder="https://..."
                    value={proj.linkUrl}
                    onChange={(e) =>
                      onChangeCv((prev) => ({
                        ...prev,
                        projects: prev.projects.map((p) =>
                          p.id === proj.id ? { ...p, linkUrl: e.target.value } : p
                        ),
                      }))
                    }
                    className="w-full px-2 py-1 text-[11px] border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Credentials & More Work */}
        <div>
          <button
            type="button"
            aria-expanded={openSection === 'credentials'}
            onClick={() => toggleSection('credentials')}
            className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors"
          >
            <span>Certs, Education &amp; Footer</span>
            {openSection === 'credentials' ? (
              <ChevronDown className="w-4 h-4 text-slate-500" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-500" aria-hidden="true" />
            )}
          </button>
          {openSection === 'credentials' && (
            <div className="px-4 pb-4 space-y-2.5">
              {cv.certifications.map((cert, idx) => (
                <div key={cert.id} className="space-y-1">
                  <input
                    aria-label={`Certification ${idx + 1}`}
                    type="text"
                    value={cert.text}
                    onChange={(e) =>
                      onChangeCv((prev) => ({
                        ...prev,
                        certifications: prev.certifications.map((c) =>
                          c.id === cert.id ? { ...c, text: e.target.value } : c
                        ),
                      }))
                    }
                    className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
                  />
                  <input
                    aria-label={`Certification ${idx + 1} URL`}
                    type="url"
                    value={cert.url ?? ''}
                    onChange={(e) =>
                      onChangeCv((prev) => ({
                        ...prev,
                        certifications: prev.certifications.map((c) =>
                          c.id === cert.id ? { ...c, url: e.target.value } : c
                        ),
                      }))
                    }
                    className="w-full px-2.5 py-1 text-[11px] border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
                  />
                </div>
              ))}
              <div>
                <label
                  htmlFor="cv-more-work"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  More Work Line
                </label>
                <input
                  id="cv-more-work"
                  type="text"
                  value={cv.moreWorkText}
                  onChange={(e) =>
                    onChangeCv((prev) => ({ ...prev, moreWorkText: e.target.value }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1B365D]/30"
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </aside>
  );
};
