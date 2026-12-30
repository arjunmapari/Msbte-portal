import { useEffect } from 'react';
import { ArrowLeft, ChevronRight, FolderOpen, AlertTriangle } from './Icons.jsx';

export function PageHeader({ tag, title, subtitle, action, badge }) {
  return (
    <div className="page-hd">
      <div className="page-hd-content">
        <div>
          {tag && (
            <div className="page-hd-tag">
              <span>{tag}</span>
              {badge && (
                <span style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', padding: '0.18rem 0.6rem', borderRadius: 9999, fontSize: '0.68rem', letterSpacing: 0 }}>
                  {badge}
                </span>
              )}
            </div>
          )}
          <h1 className="page-hd-title">{title}</h1>
          {subtitle && <p className="page-hd-sub">{subtitle}</p>}
        </div>
        {action && <div style={{ flexShrink: 0 }}>{action}</div>}
      </div>
    </div>
  );
}

export function Breadcrumb({ items }) {
  return (
    <nav aria-label="Breadcrumb" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.375rem', marginBottom: '1rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={idx} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
            {idx > 0 && <ChevronRight size={14} style={{ color: 'var(--text-secondary)' }} />}
            {isLast || !item.onClick ? (
              <span style={{ fontWeight: isLast ? 700 : 500, color: isLast ? 'var(--navy)' : 'var(--text-secondary)' }}>
                {item.label}
              </span>
            ) : (
              <button
                type="button"
                onClick={item.onClick}
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--blue-hover)', fontWeight: 600, fontSize: 'inherit' }}
              >
                {item.label}
              </button>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export function BackBar({ onBack, title, subtitle, right }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.35rem', flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', minWidth: 0 }}>
        <button type="button" className="back-btn" onClick={onBack}>
          <ArrowLeft size={16} /> Back
        </button>
        <div style={{ minWidth: 0 }}>
          <h2 style={{ fontSize: 'clamp(1.125rem, 2.5vw, 1.45rem)', fontWeight: 800, color: 'var(--navy)', lineHeight: 1.25 }}>
            {title}
          </h2>
          {subtitle && (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', marginTop: 2 }}>{subtitle}</p>
          )}
        </div>
      </div>
      {right && <div style={{ flexShrink: 0 }}>{right}</div>}
    </div>
  );
}

export function EmptyState({ icon: IconComp = FolderOpen, title, description, action }) {
  return (
    <div className="card" style={{ padding: 'clamp(2.25rem, 5vw, 3.5rem) 1.5rem', textAlign: 'center' }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--blue-soft)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
        <IconComp size={26} />
      </div>
      <h3 style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '0.35rem' }}>{title}</h3>
      {description && (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', maxWidth: 440, margin: '0 auto', lineHeight: 1.6 }}>
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: '1.25rem' }}>{action}</div>}
    </div>
  );
}

export function CardSkeleton({ count = 6, cols = 'grid-3' }) {
  return (
    <div className={cols}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card card-padded" style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 12 }} />
            <div style={{ flex: 1 }}>
              <div className="skeleton" style={{ height: 14, width: '65%', marginBottom: 8 }} />
              <div className="skeleton" style={{ height: 11, width: '40%' }} />
            </div>
          </div>
          <div className="skeleton" style={{ height: 12, width: '90%' }} />
          <div className="skeleton" style={{ height: 12, width: '55%' }} />
        </div>
      ))}
    </div>
  );
}

export function ConfirmModal({ open, title = 'Confirm Action', message, confirmLabel = 'Confirm', danger = true, busy = false, onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape' && !busy) onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div className="overlay" onClick={onCancel} role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal" style={{ maxWidth: 420 }} onClick={e => e.stopPropagation()}>
        <div className="modal-body" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem' }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: danger ? 'var(--error-bg)' : 'var(--warning-bg)', color: danger ? 'var(--error)' : 'var(--warning)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <AlertTriangle size={22} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '0.35rem' }}>{title}</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{message}</p>
            </div>
          </div>
        </div>
        <div className="modal-ft" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={onCancel} disabled={busy}>Cancel</button>
          <button type="button" className={`btn btn-sm ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm} disabled={busy}>
            {busy ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
