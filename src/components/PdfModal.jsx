import { useState, useEffect } from 'react';
import { bOf, embedUrl, dlUrlFn } from '../constants.js';
import { Download, ExternalLink, X, FileText } from './Icons.jsx';

export default function PdfModal({ paper, onClose }) {
  const [frameLoading, setFrameLoading] = useState(true);
  const title = paper.subject || paper.title || 'Document Preview';
  const rawUrl = paper.pdfUrl || paper.url || '';
  const downloadHref = paper.dlUrl || dlUrlFn(rawUrl);
  const b = paper.branch ? bOf(paper.branch) : null;

  useEffect(() => {
    setFrameLoading(true);
  }, [rawUrl]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const metaParts = [
    paper.branch,
    paper.sem ? `Semester ${paper.sem}` : null,
    paper.year,
    paper.season,
    paper.code,
  ].filter(Boolean);

  return (
    <div className="overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div
        style={{ background: 'var(--surface)', borderRadius: 20, width: '100%', maxWidth: 960, maxHeight: '92vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: 'var(--sh-xl)', border: '1px solid var(--border)' }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ background: `linear-gradient(105deg, var(--navy-dark), ${b ? b.color : 'var(--navy)'})`, padding: '1rem 1.35rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0, gap: '0.875rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: 0 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: 'rgba(255,255,255,0.14)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <FileText size={19} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.975rem', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: "'Manrope', sans-serif" }}>
                {title}
              </div>
              {metaParts.length > 0 && (
                <div style={{ color: 'rgba(255,255,255,0.72)', fontSize: '0.75rem', marginTop: 2 }}>
                  {metaParts.join(' · ')}
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
            {downloadHref && (
              <a
                href={downloadHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm"
                style={{ background: 'rgba(6, 182, 212, 0.22)', border: '1px solid rgba(103, 232, 249, 0.45)', color: '#ECFEFF' }}
                title="Download PDF"
              >
                <Download size={15} />
                <span>Download</span>
              </a>
            )}
            {rawUrl && (
              <a
                href={rawUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm"
                style={{ background: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.28)', color: '#fff' }}
                title="Open in new tab"
              >
                <ExternalLink size={15} />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close PDF preview"
              style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', width: 34, height: 34, borderRadius: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div style={{ flex: 1, minHeight: 'min(520px, 65vh)', background: '#E2E8F0', position: 'relative' }}>
          {frameLoading && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', background: '#F1F5F9', color: 'var(--text-secondary)', pointerEvents: 'none' }}>
              <div className="spinner" />
              <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Loading document preview...</span>
            </div>
          )}
          <iframe
            src={embedUrl(rawUrl)}
            onLoad={() => setFrameLoading(false)}
            style={{ width: '100%', height: '100%', minHeight: 'min(520px, 65vh)', border: 'none', display: 'block' }}
            title={title}
            loading="eager"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
