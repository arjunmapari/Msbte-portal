import { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from './components/Icons.jsx';

let _toasts = [];
let _setToasts = null;

export const toast = (msg, type = 's') => {
  const id = Date.now() + Math.random();
  _toasts = [..._toasts, { id, msg, type }];
  if (_setToasts) _setToasts([..._toasts]);
  setTimeout(() => {
    _toasts = _toasts.filter(t => t.id !== id);
    if (_setToasts) _setToasts([..._toasts]);
  }, 3800);
};

const dismissToast = (id) => {
  _toasts = _toasts.filter(t => t.id !== id);
  if (_setToasts) _setToasts([..._toasts]);
};

const META = {
  s: { border: '#BBF7D0', accent: '#16A34A', bg: '#ECFDF5', Icon: CheckCircle2 },
  e: { border: '#FECACA', accent: '#DC2626', bg: '#FEF2F2', Icon: AlertCircle },
  i: { border: '#BFDBFE', accent: '#2563EB', bg: '#EFF6FF', Icon: Info },
  w: { border: '#FDE68A', accent: '#D97706', bg: '#FFFBEB', Icon: AlertTriangle },
};

export function Toasts() {
  const [ts, setTs] = useState([]);
  useEffect(() => {
    _setToasts = setTs;
    return () => { _setToasts = null; };
  }, []);

  if (ts.length === 0) return null;

  return (
    <div className="toast-wrap" role="status" aria-live="polite">
      {ts.map(t => {
        const m = META[t.type] || META.s;
        const IconComp = m.Icon;
        return (
          <div key={t.id} className="toast" style={{ borderLeft: `4px solid ${m.accent}`, borderColor: m.border }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: m.bg, color: m.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <IconComp size={17} />
            </div>
            <span style={{ flex: 1, fontSize: '0.85rem', color: 'var(--text)', lineHeight: 1.4 }}>{t.msg}</span>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              style={{ background: 'none', border: 'none', color: 'var(--text-subtle)', cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center' }}
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
