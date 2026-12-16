import React, { useEffect, useState } from 'react';
import { Download, Link2, Printer, X } from 'lucide-react';
import { INITIAL_LINKEDIN_KIT, buildInitialCvDocument } from '../data/jasimData';
import { PORTFOLIO_PROFILE } from '../data/portfolioData';
import { CvDocument, LinkedInKit } from '../types/cv';
import { applyPortfolioUrlToCv } from '../utils/cvLogic';
import { exportCvToPdf } from '../utils/pdfExport';
import { CvSheet } from './CvSheet';
import { LinkedInKitView } from './LinkedInKitView';

interface CvModalDrawerProps {
  open: boolean;
  onClose: () => void;
  cvPortfolioUrl: string;
  onChangeCvPortfolioUrl: (url: string) => void;
}

export const CvModalDrawer: React.FC<CvModalDrawerProps> = ({
  open,
  onClose,
  cvPortfolioUrl,
  onChangeCvPortfolioUrl,
}) => {
  const [tab, setTab] = useState<'cv' | 'linkedin'>('cv');
  const [kit, setKit] = useState<LinkedInKit>(INITIAL_LINKEDIN_KIT);
  const [urlInput, setUrlInput] = useState(cvPortfolioUrl);

  useEffect(() => {
    setUrlInput(cvPortfolioUrl);
  }, [cvPortfolioUrl]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const cv: CvDocument = applyPortfolioUrlToCv(
    buildInitialCvDocument(),
    cvPortfolioUrl
  );

  const handleApplyUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput.trim()) {
      onChangeCvPortfolioUrl(urlInput.trim());
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="1-Page CV and LinkedIn Kit"
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs overflow-y-auto p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="max-w-5xl mx-auto bg-slate-100 text-slate-900 rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-white border-b border-slate-200">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('cv')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === 'cv'
                  ? 'bg-[#0F172A] text-teal-300'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              1-Page CV Preview
            </button>
            <button
              type="button"
              onClick={() => setTab('linkedin')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === 'linkedin'
                  ? 'bg-[#0F172A] text-teal-300'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              LinkedIn Kit
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={() => exportCvToPdf(cv)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-teal-300 hover:bg-teal-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume modal"
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Portfolio Link Sync Bar for CV PDF */}
        {tab === 'cv' && (
          <form
            onSubmit={handleApplyUrl}
            className="no-print px-4 sm:px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-2 text-xs"
          >
            <label
              htmlFor="cv-portfolio-url-input"
              className="inline-flex items-center gap-1.5 font-semibold text-slate-700 whitespace-nowrap"
            >
              <Link2 className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>Portfolio Link in CV:</span>
            </label>
            <input
              id="cv-portfolio-url-input"
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="flex-1 min-w-[210px] px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-md text-slate-800 font-mono"
            />
            <button
              type="submit"
              className="px-2.5 py-1 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md whitespace-nowrap"
            >
              Update Link
            </button>
            <button
              type="button"
              onClick={() => {
                setUrlInput(PORTFOLIO_PROFILE.portfolioUrl);
                onChangeCvPortfolioUrl(PORTFOLIO_PROFILE.portfolioUrl);
              }}
              className="px-2.5 py-1 font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-md whitespace-nowrap"
            >
              GitHub Pages
            </button>
            <button
              type="button"
              onClick={() => {
                setUrlInput(PORTFOLIO_PROFILE.sharedAppUrl);
                onChangeCvPortfolioUrl(PORTFOLIO_PROFILE.sharedAppUrl);
              }}
              className="px-2.5 py-1 font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-md whitespace-nowrap"
            >
              Live Preview URL
            </button>
          </form>
        )}

        <div className="p-4 sm:p-8">
          {tab === 'cv' ? (
            <CvSheet cv={cv} />
          ) : (
            <LinkedInKitView kit={kit} onChangeKit={setKit} />
          )}
        </div>
      </div>
    </div>
  );
};
