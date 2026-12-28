import React, { useEffect } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { buildInitialCvDocument } from '../data/jasimData';
import { CvDocument } from '../types/cv';
import { exportCvToPdf } from '../utils/pdfExport';
import { CvSheet } from './CvSheet';

interface CvModalDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const CvModalDrawer: React.FC<CvModalDrawerProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const cv: CvDocument = buildInitialCvDocument();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="1-Page CV Preview"
      className="fixed inset-0 z-50 bg-black/75 overflow-y-auto p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="max-w-4xl mx-auto bg-[#111113] text-[#F4F4F5] rounded-lg border border-[#27272A] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-[#1A1A1F] border-b border-[#27272A]">
          <p className="text-sm font-semibold text-[#F4F4F5]">
            1-Page CV — Muhammad Jasim Ali
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-[#F4F4F5] bg-[#111113] border border-[#27272A] hover:border-[#F2B134] rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={() => exportCvToPdf(cv)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium bg-[#F2B134] text-[#111113] hover:bg-[#E0A127] rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close CV preview"
              className="p-1.5 text-[#A1A1AA] hover:text-[#F4F4F5] rounded-md transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-8">
          <CvSheet cv={cv} />
        </div>
      </div>
    </div>
  );
};
