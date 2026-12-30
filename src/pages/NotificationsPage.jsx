import { useState, useMemo } from 'react';
import { formatRelativeDate } from '../utils/activity.js';
import { PageHeader, EmptyState } from '../components/UI.jsx';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  ExternalLink,
  Eye,
  FileText,
  Megaphone,
  Search,
  X,
} from '../components/Icons.jsx';

export default function NotificationsPage({ papers = [], notifications = [], nav, onViewPaper }) {
  const [searchQ, setSearchQ] = useState('');
  const [category, setCategory] = useState('All');
  const [importantOnly, setImportantOnly] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const items = useMemo(() => {
    const adminItems = notifications.map(n => ({
      id: `notif_${n.id}`,
      source: 'Announcement',
      category: n.category || 'Announcement',
      important: !!n.important,
      title: n.title || 'Portal Announcement',
      summary: n.message || '',
      body: n.message || '',
      ts: n.ts || Date.now(),
      dateLabel: n.ts ? new Date(n.ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent',
      branch: n.branch || '',
      linkUrl: n.linkUrl || '',
    }));

    const paperItems = papers.slice(0, 40).map(p => ({
      id: `paper_${p.id}`,
      source: 'Repository Update',
      category: p.paperType || 'Model Answer',
      important: false,
      title: `${p.subject}${p.code ? ` (${p.code})` : ''}`,
      summary: `${p.branch} · Semester ${p.sem} · ${p.season || ''} ${p.year || ''} · Scheme ${p.scheme || 'K'}`.replace(/\s+·\s+·/g, ' ·'),
      body: `New ${p.paperType || 'Model Answer'} available in the ${p.branch} Semester ${p.sem} archive for ${p.season || ''} ${p.year || ''} (${p.scheme || 'K'} Scheme).`,
      ts: p.ts || 0,
      dateLabel: p.ts ? new Date(p.ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : (p.year || 'Indexed'),
      branch: p.branch || '',
      paper: p,
    }));

    return [...adminItems, ...paperItems].sort((a, b) => (b.ts || 0) - (a.ts || 0));
  }, [notifications, papers]);

  const categories = ['All', 'Announcement', 'Model Answer', 'Question Paper', 'Solving Paper'];

  const filtered = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return items.filter(it => {
      if (importantOnly && !it.important) return false;
      if (category !== 'All' && it.category !== category) return false;
      if (q) {
        const hay = `${it.title} ${it.summary} ${it.category} ${it.branch}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, searchQ, category, importantOnly]);

  return (
    <div className="page-wrap-sm">
      {selectedItem && (
        <div className="overlay" onClick={() => setSelectedItem(null)} role="dialog" aria-modal="true">
          <div className="modal" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
            <div className="modal-hd">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                <Megaphone size={19} />
                <span style={{ fontWeight: 800, fontSize: '1rem' }}>{selectedItem.category}</span>
              </div>
              <button type="button" onClick={() => setSelectedItem(null)} aria-label="Close detail" style={{ background: 'rgba(255,255,255,0.14)', border: 'none', color: '#fff', width: 32, height: 32, borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={17} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                {selectedItem.important && (
                  <span className="badge badge-warning">
                    <AlertTriangle size={12} /> Important
                  </span>
                )}
                <span className="badge badge-blue">{selectedItem.source}</span>
                {selectedItem.branch && <span className="badge badge-slate">{selectedItem.branch}</span>}
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{selectedItem.dateLabel}</span>
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '0.625rem' }}>
                {selectedItem.title}
              </h3>
              <p style={{ fontSize: '0.92rem', color: 'var(--text)', lineHeight: 1.65 }}>
                {selectedItem.body}
              </p>
            </div>
            <div className="modal-ft" style={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button type="button" onClick={() => setSelectedItem(null)} className="btn btn-outline btn-sm">Close</button>
              {selectedItem.linkUrl && (
                <a href={selectedItem.linkUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                  Open Link <ExternalLink size={14} />
                </a>
              )}
              {selectedItem.paper && (
                <button
                  type="button"
                  onClick={() => {
                    const p = selectedItem.paper;
                    setSelectedItem(null);
                    onViewPaper(p);
                  }}
                  className="btn btn-primary btn-sm"
                >
                  <Eye size={14} /> View PDF
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <PageHeader
        tag="NOTIFICATIONS & UPDATES"
        badge={`${items.length} Entries`}
        title="Notifications & Announcements"
        subtitle="Browse important portal announcements alongside recently added model answer papers and study updates."
        action={
          <a href="https://msbte.ac.in" target="_blank" rel="noopener noreferrer" className="btn btn-cyan btn-sm">
            <span>Official MSBTE Circulars</span>
            <ExternalLink size={14} />
          </a>
        }
      />

      {/* Search & Filter Card */}
      <div className="card card-padded" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.875rem', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.875rem' }}>
          <div className="search-wrap" style={{ flex: '1 1 280px' }}>
            <span className="search-icon"><Search size={17} /></span>
            <input
              className="search-input"
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
              placeholder="Search announcements, subjects, codes, or branches..."
              aria-label="Search notifications"
            />
            {searchQ && (
              <button type="button" className="search-clear" onClick={() => setSearchQ('')} aria-label="Clear search">
                <X size={13} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setImportantOnly(v => !v)}
            className={`btn btn-sm ${importantOnly ? 'btn-warning' : 'btn-outline'}`}
          >
            <AlertTriangle size={14} />
            <span>Important Only</span>
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {categories.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`btn btn-sm ${category === c ? 'btn-primary' : 'btn-outline'}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications match your filters"
          description="Reset your search or category filter to inspect all announcements and recent updates."
          action={
            <button type="button" onClick={() => { setSearchQ(''); setCategory('All'); setImportantOnly(false); }} className="btn btn-primary btn-sm">
              Reset Filters
            </button>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          {filtered.map(it => (
            <div
              key={it.id}
              className="card card-hover"
              style={{
                padding: '1.15rem 1.25rem',
                borderLeft: it.important ? '4px solid var(--warning)' : '4px solid var(--blue)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: '1 1 300px', minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                  {it.important && (
                    <span className="badge badge-warning">
                      <AlertTriangle size={12} /> Important
                    </span>
                  )}
                  <span className={`badge ${it.source === 'Announcement' ? 'badge-cyan' : 'badge-blue'}`}>{it.category}</span>
                  {it.branch && <span className="badge badge-slate">{it.branch}</span>}
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {it.dateLabel} {it.ts ? `(${formatRelativeDate(it.ts)})` : ''}
                  </span>
                </div>

                <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy)', lineHeight: 1.35, marginBottom: '0.2rem' }}>
                  {it.title}
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {it.summary}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                <button type="button" onClick={() => setSelectedItem(it)} className="btn btn-outline btn-sm">
                  <span>Read more</span>
                  <ArrowRight size={14} />
                </button>
                {it.paper && (
                  <button type="button" onClick={() => onViewPaper(it.paper)} className="btn btn-primary btn-sm">
                    <FileText size={14} /> PDF
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
