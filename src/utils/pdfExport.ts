import { jsPDF } from 'jspdf';
import { CvDocument } from '../types/cv';
import { buildPdfFilename } from './cvLogic';

const ACCENT: [number, number, number] = [29, 78, 216];
const DARK_TEXT: [number, number, number] = [28, 25, 23];
const MUTED_TEXT: [number, number, number] = [87, 83, 78];
const LINK_COLOR: [number, number, number] = [29, 78, 216];

/**
 * Generates a real vector-text, ATS-friendly 1-page PDF matching the exact
 * visual structure and clickable hyperlinks of Muhammad Jasim Ali's CV.
 */
export function buildCvPdfDoc(cv: CvDocument): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 12.5;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 9;

  let y = 11.5;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomLimit) {
      doc.addPage();
      y = 11.5;
    }
  };

  // Header: Full Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.setTextColor(...ACCENT);
  doc.text(cv.fullName.toUpperCase(), pageWidth / 2, y, { align: 'center' });
  y += 5.0;

  // Header: Role Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...DARK_TEXT);
  doc.text(cv.roleTitle.toUpperCase(), pageWidth / 2, y, { align: 'center' });
  y += 4.3;

  // Header: Contact Row with clickable links
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...MUTED_TEXT);

  const contactSegments: Array<{ label: string; url?: string }> = [
    { label: cv.contact.phone },
    { label: cv.contact.email, url: `mailto:${cv.contact.email}` },
    { label: cv.contact.portfolioLabel, url: cv.contact.portfolioUrl },
    { label: cv.contact.linkedinLabel, url: cv.contact.linkedinUrl },
    { label: cv.contact.githubLabel, url: cv.contact.githubUrl },
    { label: cv.contact.location },
  ].filter((seg) => seg.label.trim().length > 0);

  const separator = '  |  ';
  const totalContactWidth = contactSegments.reduce((acc, seg, idx) => {
    const w = doc.getTextWidth(seg.label);
    return acc + w + (idx < contactSegments.length - 1 ? doc.getTextWidth(separator) : 0);
  }, 0);

  let cx = (pageWidth - totalContactWidth) / 2;
  contactSegments.forEach((seg, idx) => {
    const segWidth = doc.getTextWidth(seg.label);
    if (seg.url) {
      doc.setTextColor(...LINK_COLOR);
      doc.textWithLink(seg.label, cx, y, { url: seg.url });
    } else {
      doc.setTextColor(...MUTED_TEXT);
      doc.text(seg.label, cx, y);
    }
    cx += segWidth;
    if (idx < contactSegments.length - 1) {
      doc.setTextColor(...MUTED_TEXT);
      doc.text(separator, cx, y);
      cx += doc.getTextWidth(separator);
    }
  });

  y += 2.8;
  doc.setDrawColor(...ACCENT);
  doc.setLineWidth(0.45);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 4.2;

  const drawSectionHeading = (title: string) => {
    ensureSpace(7);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...ACCENT);
    doc.text(title.toUpperCase(), marginX, y);
    y += 3.6;
  };

  const drawWrappedText = (
    text: string,
    x: number,
    maxWidth: number,
    fontSize: number,
    lineHeight: number,
    fontStyle: 'normal' | 'bold' | 'italic' = 'normal',
    color: [number, number, number] = DARK_TEXT
  ) => {
    doc.setFont('helvetica', fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth) as string[];
    for (const line of lines) {
      ensureSpace(lineHeight);
      doc.text(line, x, y);
      y += lineHeight;
    }
  };

  // 1. PROFESSIONAL SUMMARY
  if (cv.summary.trim()) {
    drawSectionHeading('PROFESSIONAL SUMMARY');
    drawWrappedText(cv.summary, marginX, contentWidth, 8.15, 3.35, 'normal', DARK_TEXT);
    y += 1.6;
  }

  // 2. SKILLS
  const visibleSkills = cv.skills.filter((s) => s.visible);
  if (visibleSkills.length > 0) {
    drawSectionHeading('SKILLS');
    for (const skill of visibleSkills) {
      const prefix = `${skill.category}: `;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.1);
      const prefixWidth = doc.getTextWidth(prefix);

      doc.setFont('helvetica', 'normal');
      const firstLineBudget = Math.max(20, contentWidth - prefixWidth);
      const words = skill.items.split(' ');
      let firstLine = '';
      let restIndex = words.length;
      for (let i = 0; i < words.length; i++) {
        const candidate = firstLine ? `${firstLine} ${words[i]}` : words[i];
        if (doc.getTextWidth(candidate) <= firstLineBudget) {
          firstLine = candidate;
        } else {
          restIndex = i;
          break;
        }
      }

      ensureSpace(3.4);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...DARK_TEXT);
      doc.text(prefix, marginX, y);

      doc.setFont('helvetica', 'normal');
      doc.text(firstLine, marginX + prefixWidth, y);
      y += 3.25;

      const remainder = words.slice(restIndex).join(' ');
      if (remainder) {
        drawWrappedText(remainder, marginX, contentWidth, 8.1, 3.25, 'normal', DARK_TEXT);
      }
    }
    y += 1.6;
  }

  // 3. PROFESSIONAL EXPERIENCE
  const visibleExperience = cv.experience.filter((e) => e.visible);
  if (visibleExperience.length > 0) {
    drawSectionHeading('PROFESSIONAL EXPERIENCE');
    for (const exp of visibleExperience) {
      ensureSpace(8.5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.4);
      doc.setTextColor(...DARK_TEXT);
      doc.text(`${exp.role} - ${exp.company}`, marginX, y);
      y += 3.2;

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.9);
      doc.setTextColor(...MUTED_TEXT);
      doc.text(`${exp.period} | ${exp.location}`, marginX, y);
      y += 3.25;

      for (const bullet of exp.bullets) {
        const bulletPrefix = '- ';
        const indent = 2.5;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.05);
        doc.setTextColor(...DARK_TEXT);
        const wrapped = doc.splitTextToSize(bullet, contentWidth - indent - 2.0) as string[];
        wrapped.forEach((line, idx) => {
          ensureSpace(3.25);
          if (idx === 0) {
            doc.text(bulletPrefix, marginX + 1.0, y);
          }
          doc.text(line, marginX + indent + 1.0, y);
          y += 3.2;
        });
      }
      y += 1.2;
    }
    y += 0.6;
  }

  // 4. SELECTED PROJECTS
  const visibleProjects = cv.projects.filter((p) => p.visible);
  if (visibleProjects.length > 0) {
    drawSectionHeading('SELECTED PROJECTS');
    for (const proj of visibleProjects) {
      ensureSpace(8);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.3);
      doc.setTextColor(...DARK_TEXT);
      doc.text(`${proj.title} - ${proj.stack}`, marginX, y);
      y += 3.15;

      const wrapped = doc.splitTextToSize(proj.description, contentWidth - 4.0) as string[];
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.0);
      wrapped.forEach((line, idx) => {
        ensureSpace(3.15);
        if (idx === 0) {
          doc.text('- ', marginX + 1.0, y);
        }
        doc.text(line, marginX + 3.5, y);
        y += 3.15;
      });

      if (proj.linkLabel.trim()) {
        ensureSpace(3.2);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.95);
        doc.setTextColor(...DARK_TEXT);
        doc.text('- ', marginX + 1.0, y);

        doc.setTextColor(...LINK_COLOR);
        const linkText = proj.linkLabel.trim();
        const linkX = marginX + 3.5;
        if (proj.linkUrl.trim()) {
          doc.textWithLink(linkText, linkX, y, { url: proj.linkUrl.trim() });
        } else {
          doc.text(linkText, linkX, y);
        }
        const lw = doc.getTextWidth(linkText);
        doc.setDrawColor(...LINK_COLOR);
        doc.setLineWidth(0.2);
        doc.line(linkX, y + 0.45, linkX + lw, y + 0.45);
        y += 3.35;
      }
      y += 0.6;
    }
    y += 0.8;
  }

  // 5. CERTIFICATIONS & CREDENTIALS (with clickable certificate URLs)
  const visibleCerts = cv.certifications.filter((c) => c.visible);
  if (visibleCerts.length > 0) {
    drawSectionHeading('CERTIFICATIONS & CREDENTIALS');
    for (const cert of visibleCerts) {
      ensureSpace(3.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.05);
      doc.setTextColor(...DARK_TEXT);
      doc.text('- ', marginX + 1.0, y);

      const certX = marginX + 3.5;
      if (cert.url?.trim()) {
        doc.setTextColor(...LINK_COLOR);
        doc.textWithLink(cert.text, certX, y, { url: cert.url.trim() });
        const cw = doc.getTextWidth(cert.text);
        doc.setDrawColor(...LINK_COLOR);
        doc.setLineWidth(0.2);
        doc.line(certX, y + 0.45, certX + cw, y + 0.45);
      } else {
        doc.text(cert.text, certX, y);
      }
      y += 3.3;
    }
    y += 1.4;
  }

  // 6. EDUCATION
  const visibleEdu = cv.education.filter((e) => e.visible);
  if (visibleEdu.length > 0) {
    drawSectionHeading('EDUCATION');
    for (const edu of visibleEdu) {
      ensureSpace(6.5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.3);
      doc.setTextColor(...DARK_TEXT);
      doc.text(`${edu.degree} - ${edu.institution}`, marginX, y);
      y += 3.15;

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.9);
      doc.setTextColor(...MUTED_TEXT);
      doc.text(edu.details, marginX, y);
      y += 3.45;
    }
    y += 1.0;
  }

  // 7. MORE WORK
  if (cv.moreWorkText.trim()) {
    drawSectionHeading('MORE WORK');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.05);
    doc.setTextColor(...DARK_TEXT);
    const wrappedMore = doc.splitTextToSize(cv.moreWorkText, contentWidth) as string[];
    for (const line of wrappedMore) {
      ensureSpace(3.3);
      doc.text(line, marginX, y);
      if (cv.moreWorkUrl.trim() && line.includes('github.com')) {
        doc.link(marginX, y - 3, doc.getTextWidth(line), 4, { url: cv.moreWorkUrl.trim() });
      }
      y += 3.3;
    }
  }

  return doc;
}

export function exportCvToPdf(cv: CvDocument): string {
  const doc = buildCvPdfDoc(cv);
  const filename = buildPdfFilename(cv.fullName);
  doc.save(filename);
  return filename;
}
