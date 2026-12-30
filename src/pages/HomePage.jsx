import { useState, useMemo } from 'react';
import { MODEL_ANSWER_BRANCHES, SEMS, OFFICIAL_MSBTE_LINKS } from '../constants.js';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  BranchIcon,
  ClipboardList,
  Download,
  ExternalLink,
  Eye,
  FileCheck,
  FolderOpen,
  LayoutDashboard,
  Mail,
  Search,
  X,
} from '../components/Icons.jsx';
import { formatRelativeDate } from '../utils/activity.js';

export default function HomePage({ papers = [], notifications = [], nav, onViewPaper }) {
  const [heroQuery, setHeroQuery] = useState('');
  const [activeBranch, setActiveBranch] = useState('CO');
  const [activePaperTab, setActivePaperTab] = useState('All');

  // Popular real quick-search chips pulled from live Firestore papers
  const quickSearchChips = useMemo(() => {
    const seen = new Set();
    const chips = [];
    for (const p of papers) {
      const label = p.code || '';
      if (label && !seen.has(label) && chips.length < 4) {
        seen.add(label);
        chips.push({ label, query: label });
      }
    }
    const fallbacks = ['Data', 'Java', 'Math', 'Civil'];
    for (const fb of fallbacks) {
      if (chips.length >= 4) break;
      if (!seen.has(fb)) {
        seen.add(fb);
        chips.push({ label: fb, query: fb });
      }
    }
    return chips;
  }, [papers]);

  const quickMatches = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    if (!q) return [];
    return papers
      .filter(p => `${p.subject || ''} ${p.code || ''} ${p.branch || ''} ${p.year || ''}`.toLowerCase().includes(q))
      .slice(0, 5);
  }, [heroQuery, papers]);

  const handleHeroSearchSubmit = (e) => {
    e.preventDefault();
    const q = heroQuery.trim();
    nav('browse', q ? { search: q } : null);
  };

  const mainResources = [
    {
      key: 'browse',
      icon: FolderOpen,
      title: 'Model Answer Papers',
      desc: 'Previous exam answers and question papers organized by branch and semester.',
      action: 'Browse Papers',
      meta: papers.length > 0 ? `${papers.length} available` : 'All branches',
    },
    {
      key: 'manual',
      icon: BookOpen,
      title: 'Practical Manuals',
      desc: 'Lab manual answers for K-Scheme subjects, easy to read before practicals.',
      action: 'Open Manuals',
      meta: 'K-Scheme',
    },
    {
      key: 'syllabus',
      icon: ClipboardList,
      title: 'Syllabus',
      desc: 'Subject-wise MSBTE syllabus PDFs with course codes for semesters 1 to 6.',
      action: 'View Syllabus',
      meta: 'Sem 1–6',
    },
    {
      key: 'manualpdf',
      icon: Download,
      title: 'Manual PDFs',
      desc: 'Download complete subject manual PDFs to study offline on your phone.',
      action: 'Download PDFs',
      meta: 'Free PDFs',
    },
  ];

  // Live branch semester breakdown for the interactive finder
  const activeBranchInfo = MODEL_ANSWER_BRANCHES.find(b => b.code === activeBranch) || MODEL_ANSWER_BRANCHES[0];
  const branchTotal = useMemo(
    () => papers.filter(p => p.branch === activeBranch).length,
    [papers, activeBranch]
  );

  // Live interactive recent papers feed filtered by paper type tab
  const filteredRecentPapers = useMemo(() => {
    return papers
      .filter(p => {
        if (activePaperTab === 'All') return true;
        return (p.paperType || 'Model Answer') === activePaperTab;
      })
      .slice(0, 5);
  }, [papers, activePaperTab]);

  return (
    <div>
      {/* ═══ INTERACTIVE, POLISHED HERO ═══ */}
      <section
        style={{
          background: 'linear-gradient(155deg, #0B192E 0%, #142B4A 55%, #1A3A68 100%)',
          color: '#FFFFFF',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 68% 60% at 50% -10%, rgba(6, 182, 212, 0.24) 0%, rgba(37, 99, 235, 0.14) 45%, transparent 75%), radial-gradient(ellipse 50% 45% at 88% 92%, rgba(37, 99, 235, 0.18) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.11) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            maskImage: 'radial-gradient(ellipse 75% 75% at 50% 35%, #000 20%, transparent 80%)',
            WebkitMaskImage: 'radial-gradient(ellipse 75% 75% at 50% 35%, #000 20%, transparent 80%)',
            pointerEvents: 'none',
          }}
        />

        <div
          className="container"
          style={{
            paddingTop: 'clamp(3rem, 6.5vw, 4.75rem)',
            paddingBottom: 'clamp(2.75rem, 6vw, 4.25rem)',
            position: 'relative',
            zIndex: 1,
            maxWidth: 880,
          }}
        >
          {/* Anchored Pill Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(103, 232, 249, 0.3)',
              backdropFilter: 'blur(8px)',
              padding: '0.35rem 0.9rem',
              borderRadius: 9999,
              marginBottom: '1.25rem',
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: '#22D3EE',
                boxShadow: '0 0 0 3px rgba(34, 211, 238, 0.22)',
                display: 'inline-block',
              }}
            />
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: '#ECFEFF',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              MSBTE Diploma Study Portal
            </span>
          </div>

          {/* Balanced Two-Line Headline */}
          <h1
            style={{
              fontSize: 'clamp(2rem, 4.8vw, 3.35rem)',
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: '-0.03em',
              marginBottom: '1rem',
              color: '#FFFFFF',
            }}
          >
            Your Academic Journey,
            <br />
            <span
              style={{
                background: 'linear-gradient(90deg, #67E8F9 0%, #22D3EE 55%, #38BDF8 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Simplified.
            </span>
          </h1>

          <p
            style={{
              fontSize: 'clamp(0.98rem, 1.9vw, 1.125rem)',
              color: 'rgba(226, 232, 240, 0.88)',
              lineHeight: 1.62,
              maxWidth: 560,
              margin: '0 auto 1.75rem',
            }}
          >
            Find model answer papers, practical manuals, syllabus, exam updates, and results — all free and easy to use.
          </p>

          {/* Instant Search Bar */}
          <form
            onSubmit={handleHeroSearchSubmit}
            style={{
              position: 'relative',
              maxWidth: 560,
              margin: '0 auto 0.85rem',
              textAlign: 'left',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                background: '#FFFFFF',
                borderRadius: 14,
                padding: '0.35rem 0.35rem 0.35rem 0.95rem',
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.28), 0 0 0 1px rgba(255,255,255,0.2)',
                gap: '0.5rem',
              }}
            >
              <Search size={18} style={{ color: '#64748B', flexShrink: 0 }} />
              <input
                type="text"
                value={heroQuery}
                onChange={e => setHeroQuery(e.target.value)}
                placeholder="Search subject or code (e.g. 22317, Java)..."
                aria-label="Search MSBTE papers"
                style={{
                  flex: 1,
                  minWidth: 0,
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  color: '#0F172A',
                  fontSize: '0.95rem',
                  padding: '0.55rem 0',
                }}
              />
              {heroQuery && (
                <button
                  type="button"
                  onClick={() => setHeroQuery('')}
                  aria-label="Clear search"
                  style={{
                    background: '#F1F5F9',
                    border: 'none',
                    color: '#475569',
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <X size={13} />
                </button>
              )}
              <button type="submit" className="btn btn-primary btn-sm" style={{ borderRadius: 10, paddingInline: '1.1rem', flexShrink: 0 }}>
                Search
              </button>
            </div>

            {heroQuery.trim() && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 0.5rem)',
                  left: 0,
                  right: 0,
                  background: '#FFFFFF',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  boxShadow: 'var(--sh-xl)',
                  overflow: 'hidden',
                  zIndex: 50,
                }}
              >
                {quickMatches.length === 0 ? (
                  <div style={{ padding: '0.9rem 1rem', fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                    No direct matches. Press <strong>Search</strong> to check all filters.
                  </div>
                ) : (
                  quickMatches.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setHeroQuery('');
                        onViewPaper(p);
                      }}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        padding: '0.75rem 1rem',
                        border: 'none',
                        borderBottom: '1px solid var(--border-soft)',
                        background: '#FFFFFF',
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--blue-soft)'}
                      onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--navy)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.subject}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {[p.branch, p.sem ? `Sem ${p.sem}` : null, p.code, p.year].filter(Boolean).join(' · ')}
                        </div>
                      </div>
                      <span className="badge badge-blue" style={{ flexShrink: 0 }}>Open PDF</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </form>

          {/* Interactive Popular Code Chips */}
          {quickSearchChips.length > 0 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: '0.45rem',
                marginBottom: '1.65rem',
                fontSize: '0.78rem',
                color: 'rgba(203, 213, 225, 0.85)',
              }}
            >
              <span>Quick search:</span>
              {quickSearchChips.map(chip => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => setHeroQuery(chip.query)}
                  style={{
                    background: 'rgba(255,255,255,0.09)',
                    border: '1px solid rgba(255,255,255,0.18)',
                    color: '#E2E8F0',
                    padding: '0.22rem 0.65rem',
                    borderRadius: 9999,
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'background-color 0.15s ease, border-color 0.15s ease',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.18)';
                    e.currentTarget.style.borderColor = 'rgba(103, 232, 249, 0.5)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.09)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)';
                  }}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          )}

          {/* CTA Buttons */}
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <button
              type="button"
              onClick={() => nav('browse')}
              className="btn btn-cyan btn-lg"
              style={{ boxShadow: '0 10px 26px rgba(6, 182, 212, 0.28)' }}
            >
              <span>Browse Papers</span>
              <ArrowRight size={18} />
            </button>
            <button
              type="button"
              onClick={() => nav('notifications')}
              className="btn btn-lg"
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.3)',
                backdropFilter: 'blur(8px)',
                color: '#FFFFFF',
              }}
            >
              <Bell size={17} />
              <span>Latest Notifications</span>
            </button>
          </div>

          {/* Live Portal Trust Line */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '0.5rem 1.15rem',
              fontSize: '0.82rem',
              color: 'rgba(203, 213, 225, 0.88)',
            }}
          >
            {papers.length > 0 && <span>{papers.length} Indexed Papers</span>}
            {papers.length > 0 && <span style={{ opacity: 0.4 }}>•</span>}
            <span>{MODEL_ANSWER_BRANCHES.length} Diploma Branches</span>
            <span style={{ opacity: 0.4 }}>•</span>
            <span>Semesters 1–6</span>
            <span style={{ opacity: 0.4 }}>•</span>
            <span>100% Free</span>
          </div>
        </div>
      </section>

      {/* ═══ MAIN STUDY RESOURCES (4 CLEAR CARDS) ═══ */}
      <section className="container" style={{ paddingTop: 'clamp(2.5rem, 5vw, 3.75rem)' }}>
        <div style={{ textAlign: 'center', maxWidth: 560, margin: '0 auto 2rem' }}>
          <h2 className="section-title">What are you looking for?</h2>
          <p className="section-sub">Choose a section below to start studying right away.</p>
        </div>

        <div className="grid-4">
          {mainResources.map(item => {
            const IconComp = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => nav(item.key)}
                className="card card-hover"
                style={{
                  padding: '1.5rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.875rem',
                  width: '100%',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 12,
                      background: 'var(--blue-soft)',
                      color: 'var(--blue)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <IconComp size={22} />
                  </div>
                  <span className="badge badge-slate">{item.meta}</span>
                </div>

                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '0.35rem' }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    {item.desc}
                  </p>
                </div>

                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    color: 'var(--blue)',
                    paddingTop: '0.5rem',
                    borderTop: '1px solid var(--border-soft)',
                    width: '100%',
                  }}
                >
                  <span>{item.action}</span>
                  <ArrowRight size={15} />
                </span>
              </button>
            );
          })}
        </div>

        {/* Quiet Shortcut Row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '0.625rem',
            marginTop: '1.5rem',
          }}
        >
          <button type="button" onClick={() => nav('examination')} className="btn btn-outline btn-sm">
            <FileCheck size={15} /> Exam Hub
          </button>
          <button type="button" onClick={() => nav('results')} className="btn btn-outline btn-sm">
            <Award size={15} /> Results Guide
          </button>
          <button type="button" onClick={() => nav('dashboard')} className="btn btn-outline btn-sm">
            <LayoutDashboard size={15} /> My Dashboard
          </button>
          <button type="button" onClick={() => nav('services')} className="btn btn-ghost btn-sm">
            All Services <ArrowRight size={14} />
          </button>
        </div>
      </section>

      {/* ═══ INTERACTIVE BRANCH & SEMESTER FINDER ═══ */}
      <section className="container" style={{ paddingTop: 'clamp(2.5rem, 5vw, 3.5rem)' }}>
        <div className="card card-padded">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1.125rem',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.22rem', fontWeight: 800, color: 'var(--navy)' }}>
                Quick Branch &amp; Semester Finder
              </h2>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                Tap your branch to see available papers by semester.
              </p>
            </div>
            <span className="badge badge-blue">
              {activeBranchInfo?.code} · {branchTotal} {branchTotal === 1 ? 'paper' : 'papers'}
            </span>
          </div>

          {/* Interactive Branch Tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
            {MODEL_ANSWER_BRANCHES.map(br => {
              const isSelected = activeBranch === br.code;
              return (
                <button
                  key={br.code}
                  type="button"
                  onClick={() => setActiveBranch(br.code)}
                  className={`btn btn-sm ${isSelected ? 'btn-navy' : 'btn-outline'}`}
                  aria-pressed={isSelected}
                >
                  <BranchIcon name={br.iconName} size={15} />
                  <span>{br.short || br.code}</span>
                  <span style={{ opacity: 0.72, fontSize: '0.72rem' }}>({br.code})</span>
                </button>
              );
            })}
          </div>

          {/* Live Semester Grid for Selected Branch */}
          <div className="grid-semesters" style={{ marginBottom: '1.125rem' }}>
            {SEMS.map(sem => {
              const cnt = papers.filter(p => p.branch === activeBranch && Number(p.sem) === sem).length;
              return (
                <button
                  key={sem}
                  type="button"
                  onClick={() => nav('browse', { branch: activeBranch, sem })}
                  className="card-hover"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.9rem 1rem',
                    borderRadius: 12,
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    width: '100%',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--navy)' }}>
                      Semester {sem}
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: 1 }}>
                      {cnt} {cnt === 1 ? 'paper' : 'papers'} ready
                    </div>
                  </div>
                  <ArrowRight size={15} style={{ color: 'var(--blue)', flexShrink: 0 }} />
                </button>
              );
            })}
          </div>

          {/* Direct Branch Actions */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-soft)',
            }}
          >
            <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Viewing <strong style={{ color: 'var(--navy)' }}>{activeBranchInfo?.name}</strong>
            </span>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button type="button" onClick={() => nav('browse', { branch: activeBranch })} className="btn btn-primary btn-sm">
                <FolderOpen size={14} /> All {activeBranch} Papers
              </button>
              <button type="button" onClick={() => nav('syllabus', { branch: activeBranch })} className="btn btn-outline btn-sm">
                <ClipboardList size={14} /> {activeBranch} Syllabus
              </button>
              <button type="button" onClick={() => nav('manual', { branch: activeBranch })} className="btn btn-outline btn-sm">
                <BookOpen size={14} /> Manuals
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ LIVE RECENT PAPERS WITH INTERACTIVE TABS ═══ */}
      {papers.length > 0 && (
        <section className="container" style={{ paddingTop: 'clamp(2.5rem, 5vw, 3.5rem)' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.875rem',
              marginBottom: '1rem',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.22rem', fontWeight: 800, color: 'var(--navy)' }}>Recently Added Papers</h2>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                Filter by type and open any PDF immediately.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {['All', 'Model Answer', 'Question Paper', 'Solving Paper'].map(tab => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActivePaperTab(tab)}
                  className={`btn btn-sm ${activePaperTab === tab ? 'btn-primary' : 'btn-outline'}`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ overflow: 'hidden' }}>
            {filteredRecentPapers.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                No {activePaperTab}s uploaded yet. Try another category.
              </div>
            ) : (
              filteredRecentPapers.map((p, idx) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    padding: '1rem 1.25rem',
                    borderBottom: idx < filteredRecentPapers.length - 1 ? '1px solid var(--border-soft)' : 'none',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ minWidth: 0, flex: '1 1 260px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.2rem' }}>
                      <span className="badge badge-blue">{p.paperType || 'Model Answer'}</span>
                      <span className="badge badge-slate">{p.branch} · Sem {p.sem}</span>
                      {p.code && (
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                          {p.code}
                        </span>
                      )}
                      {p.year && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          {p.season ? `${p.season} ` : ''}{p.year}
                        </span>
                      )}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy)' }}>
                      {p.subject}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onViewPaper(p)}
                    className="btn btn-primary btn-sm"
                    style={{ flexShrink: 0 }}
                  >
                    <Eye size={14} /> Open PDF
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* ═══ NOTICES (if published) + OFFICIAL LINKS & HELP ═══ */}
      <section
        className="container"
        style={{ paddingTop: 'clamp(2.5rem, 5vw, 3.5rem)', paddingBottom: 'clamp(2.5rem, 5vw, 3.5rem)' }}
      >
        {notifications.length > 0 && (
          <div className="card card-padded" style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.875rem' }}>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--navy)' }}>Latest Notices</h2>
              <button type="button" onClick={() => nav('notifications')} className="btn btn-ghost btn-sm">
                See all <ArrowRight size={14} />
              </button>
            </div>
            <div className="grid-2">
              {notifications.slice(0, 2).map(n => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => nav('notifications')}
                  className="card-hover"
                  style={{
                    padding: '0.95rem 1rem',
                    borderRadius: 12,
                    border: '1px solid var(--border)',
                    background: n.important ? 'var(--warning-bg)' : 'var(--bg)',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.25rem' }}>
                    <span className={`badge ${n.important ? 'badge-warning' : 'badge-cyan'}`}>
                      {n.important ? 'Important' : (n.category || 'Notice')}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {formatRelativeDate(n.ts)}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--navy)' }}>{n.title}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid-2">
          <div className="card card-padded" style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
            <div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--navy)' }}>Official MSBTE Links</h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                For official results, timetables, and exam forms.
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {OFFICIAL_MSBTE_LINKS.map(link => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.78rem 1rem',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                    fontWeight: 700,
                    fontSize: '0.88rem',
                    color: 'var(--navy)',
                  }}
                >
                  <span>{link.title}</span>
                  <ExternalLink size={15} style={{ color: 'var(--blue)', flexShrink: 0 }} />
                </a>
              ))}
            </div>
          </div>

          <div
            className="card card-padded"
            style={{
              background: 'var(--blue-soft)',
              borderColor: 'var(--blue-border)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '1rem',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--navy)' }}>
                Can’t find a paper or manual?
              </h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-strong-muted)', marginTop: '0.35rem', lineHeight: 1.6 }}>
                Send us your branch, semester, and subject code. We’ll help you locate it or add it to the portal.
              </p>
            </div>
            <div>
              <button type="button" onClick={() => nav('contact')} className="btn btn-primary">
                <Mail size={16} /> Contact Support
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
