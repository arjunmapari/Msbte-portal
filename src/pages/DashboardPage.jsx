import { useState, useMemo } from 'react';
import { MODEL_ANSWER_BRANCHES, SEMS, bOf } from '../constants.js';
import {
  getLocalProfile,
  saveLocalProfile,
  getRecentActivity,
  clearRecentActivity,
  formatRelativeDate,
} from '../utils/activity.js';
import { toast } from '../toast.jsx';
import { PageHeader, EmptyState } from '../components/UI.jsx';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  ClipboardList,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileCheck,
  FileText,
  FolderOpen,
  Mail,
  Settings,
  SlidersHorizontal,
} from '../components/Icons.jsx';

export default function DashboardPage({ papers = [], notifications = [], nav, onViewPaper, user }) {
  const [profile, setProfile] = useState(() => getLocalProfile());
  const [showPicker, setShowPicker] = useState(() => !getLocalProfile().branch);
  const [draft, setDraft] = useState(() => getLocalProfile());
  const [recentActivity, setRecentActivity] = useState(() => getRecentActivity());

  const saveProfile = () => {
    saveLocalProfile(draft);
    setProfile(draft);
    setShowPicker(false);
    toast('Saved your branch and semester', 's');
  };

  const resetProfile = () => {
    const empty = { branch: '', sem: '', scheme: 'K' };
    saveLocalProfile(empty);
    setProfile(empty);
    setDraft(empty);
    setShowPicker(true);
    toast('Showing all branches and semesters', 'i');
  };

  const handleClearHistory = () => {
    clearRecentActivity();
    setRecentActivity([]);
    toast('Recent history cleared', 'i');
  };

  const branchInfo = profile.branch ? bOf(profile.branch) : null;
  const activeFilterParams = profile.branch
    ? { branch: profile.branch, sem: profile.sem ? Number(profile.sem) : null }
    : null;

  const myPapers = useMemo(() => {
    return papers
      .filter(p => {
        if (profile.branch && p.branch !== profile.branch) return false;
        if (profile.sem && Number(p.sem) !== Number(profile.sem)) return false;
        return true;
      })
      .slice(0, 6);
  }, [papers, profile.branch, profile.sem]);

  const totalMatchingPapers = useMemo(() => {
    return papers.filter(p => {
      if (profile.branch && p.branch !== profile.branch) return false;
      if (profile.sem && Number(p.sem) !== Number(profile.sem)) return false;
      return true;
    }).length;
  }, [papers, profile.branch, profile.sem]);

  const shortcuts = [
    {
      title: 'Model Answers',
      sub: profile.branch
        ? `${profile.branch}${profile.sem ? ` · Sem ${profile.sem}` : ''} (${totalMatchingPapers})`
        : `${papers.length} papers`,
      icon: FolderOpen,
      onClick: () => nav('browse', activeFilterParams),
    },
    {
      title: 'Practical Manuals',
      sub: profile.branch ? `${profile.branch} lab answers` : 'K-Scheme lab answers',
      icon: BookOpen,
      onClick: () => nav('manual', activeFilterParams),
    },
    {
      title: 'Syllabus',
      sub: profile.branch ? `${profile.branch} subject codes` : 'Semesters 1 to 6',
      icon: ClipboardList,
      onClick: () => nav('syllabus', profile.branch ? { branch: profile.branch } : null),
    },
    {
      title: 'Manual PDFs',
      sub: 'Download for offline',
      icon: Download,
      onClick: () => nav('manualpdf', activeFilterParams),
    },
  ];

  return (
    <div className="page-wrap">
      {/* ═══ FRIENDLY HEADER ═══ */}
      <PageHeader
        tag="MY DASHBOARD"
        badge={
          profile.branch
            ? `${profile.branch}${profile.sem ? ` · Sem ${profile.sem}` : ''} · ${profile.scheme || 'K'} Scheme`
            : 'All Branches'
        }
        title={branchInfo ? `${branchInfo.name}` : 'Your Study Dashboard'}
        subtitle={
          profile.branch
            ? `Everything below is filtered for ${profile.branch}${profile.sem ? ` Semester ${profile.sem}` : ''}. Change anytime.`
            : 'Pick your branch and semester once to see only your subjects here.'
        }
        action={
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => {
                setDraft(profile);
                setShowPicker(v => !v);
              }}
              className="btn btn-cyan btn-sm"
            >
              <SlidersHorizontal size={15} />
              <span>{showPicker ? 'Hide Selector' : profile.branch ? 'Change Branch' : 'Pick Branch'}</span>
            </button>
            {user && (
              <button
                type="button"
                onClick={() => nav('admin')}
                className="btn btn-sm"
                style={{
                  background: 'rgba(255,255,255,0.14)',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.28)',
                }}
              >
                <Settings size={15} /> Admin
              </button>
            )}
          </div>
        }
      />

      {/* ═══ SIMPLE BRANCH & SEMESTER SETUP STRIP ═══ */}
      {showPicker && (
        <div
          className="card card-padded"
          style={{
            marginBottom: '1.5rem',
            background: 'var(--blue-soft)',
            borderColor: 'var(--blue-border)',
          }}
        >
          <div style={{ marginBottom: '0.875rem' }}>
            <h2 style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--navy)' }}>
              Personalize your dashboard
            </h2>
            <p style={{ fontSize: '0.83rem', color: 'var(--text-strong-muted)', marginTop: 2 }}>
              Saved only in your browser — no login needed.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(175px, 100%), 1fr))',
              gap: '0.75rem',
              alignItems: 'end',
            }}
          >
            <div>
              <label className="form-label" htmlFor="dash-branch">Your Branch</label>
              <select
                id="dash-branch"
                className="form-select"
                value={draft.branch}
                onChange={e => setDraft({ ...draft, branch: e.target.value })}
              >
                <option value="">All Branches</option>
                {MODEL_ANSWER_BRANCHES.map(b => (
                  <option key={b.code} value={b.code}>
                    {b.code} — {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" htmlFor="dash-sem">Semester</label>
              <select
                id="dash-sem"
                className="form-select"
                value={draft.sem}
                onChange={e => setDraft({ ...draft, sem: e.target.value })}
              >
                <option value="">All Semesters</option>
                {SEMS.map(s => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" htmlFor="dash-scheme">Scheme</label>
              <select
                id="dash-scheme"
                className="form-select"
                value={draft.scheme}
                onChange={e => setDraft({ ...draft, scheme: e.target.value })}
              >
                {['K', 'I', 'J', 'G'].map(sc => (
                  <option key={sc} value={sc}>
                    {sc} Scheme
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" onClick={saveProfile} className="btn btn-primary" style={{ flex: 1 }}>
                Save
              </button>
              {profile.branch && (
                <button type="button" onClick={resetProfile} className="btn btn-outline">
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══ 4 ONE-CLICK STUDY SHORTCUTS ═══ */}
      <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
        {shortcuts.map(sc => {
          const IconComp = sc.icon;
          return (
            <button
              key={sc.title}
              type="button"
              onClick={sc.onClick}
              className="card card-hover"
              style={{
                padding: '1.25rem',
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                width: '100%',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 11,
                    background: 'var(--blue-soft)',
                    color: 'var(--blue)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <IconComp size={20} />
                </div>
                <ArrowRight size={16} style={{ color: 'var(--blue)' }} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.98rem', color: 'var(--navy)' }}>{sc.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>{sc.sub}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ═══ MAIN WORKSPACE: PAPERS + SIDEBAR ═══ */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
          gap: '1.25rem',
          alignItems: 'start',
        }}
      >
        {/* Left: Papers For You */}
        <div className="card" style={{ overflow: 'hidden', gridColumn: 'span 1' }}>
          <div
            style={{
              padding: '1.15rem 1.35rem',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--navy)' }}>
                {profile.branch ? 'Papers for You' : 'Latest Papers'}
              </h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                {profile.branch
                  ? `Showing ${myPapers.length} of ${totalMatchingPapers} matching documents`
                  : 'Most recently uploaded study papers'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => nav('browse', activeFilterParams)}
              className="btn btn-outline btn-sm"
            >
              See all <ArrowRight size={14} />
            </button>
          </div>

          {myPapers.length === 0 ? (
            <div style={{ padding: '1.5rem' }}>
              <EmptyState
                icon={FileText}
                title="No papers found for this selection"
                description="Try choosing All Semesters or explore K-Scheme Syllabus and Practical Manuals."
                action={
                  <button type="button" onClick={resetProfile} className="btn btn-primary btn-sm">
                    Show All Branches
                  </button>
                }
              />
            </div>
          ) : (
            <div>
              {myPapers.map((p, idx) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.875rem',
                    padding: '0.95rem 1.35rem',
                    borderBottom: idx < myPapers.length - 1 ? '1px solid var(--border-soft)' : 'none',
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        color: 'var(--navy)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {p.subject}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.2rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      <span className="badge badge-blue" style={{ padding: '0.15rem 0.5rem', fontSize: '0.68rem' }}>
                        {p.paperType || 'Model Answer'}
                      </span>
                      <span>
                        {[p.branch, p.sem ? `Sem ${p.sem}` : null, p.code, p.year].filter(Boolean).join(' · ')}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onViewPaper(p)}
                    className="btn btn-primary btn-sm"
                    style={{ flexShrink: 0 }}
                  >
                    <Eye size={14} /> Open
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Recently Opened + Quick Help */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Recently Opened */}
          <div className="card" style={{ overflow: 'hidden' }}>
            <div
              style={{
                padding: '1.05rem 1.25rem',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={17} style={{ color: 'var(--blue)' }} />
                <h2 style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--navy)' }}>Recently Opened</h2>
              </div>
              {recentActivity.length > 0 && (
                <button type="button" onClick={handleClearHistory} className="btn btn-ghost btn-sm">
                  Clear
                </button>
              )}
            </div>

            {recentActivity.length === 0 ? (
              <div style={{ padding: '1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                Nothing opened yet. Any paper, manual, or syllabus PDF you view will appear here for quick access.
              </div>
            ) : (
              <div>
                {recentActivity.slice(0, 4).map((item, idx) => (
                  <button
                    key={item.key + item.ts}
                    type="button"
                    onClick={() =>
                      nav(item.route || 'browse', item.branch ? { branch: item.branch, sem: item.sem } : null)
                    }
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.85rem 1.25rem',
                      background: 'transparent',
                      border: 'none',
                      borderBottom: idx < Math.min(recentActivity.length, 4) - 1 ? '1px solid var(--border-soft)' : 'none',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: '0.86rem',
                          color: 'var(--navy)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {item.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 1 }}>
                        {item.type} · {item.subtitle}
                      </div>
                    </div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', flexShrink: 0 }}>
                      {formatRelativeDate(item.ts)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Latest Notices (only shown if admin posted notices) */}
          {notifications.length > 0 && (
            <div className="card card-padded">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Bell size={17} style={{ color: 'var(--blue)' }} />
                  <h2 style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--navy)' }}>Notices</h2>
                </div>
                <button type="button" onClick={() => nav('notifications')} className="btn btn-ghost btn-sm">
                  View all
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {notifications.slice(0, 2).map(n => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => nav('notifications')}
                    style={{
                      padding: '0.75rem',
                      borderRadius: 10,
                      border: '1px solid var(--border)',
                      background: n.important ? 'var(--warning-bg)' : 'var(--bg)',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--navy)' }}>{n.title}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      {formatRelativeDate(n.ts)}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Exam, Results & Help Links */}
          <div className="card card-padded">
            <h2 style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '0.75rem' }}>
              More Helpful Links
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => nav('examination')}
                className="btn btn-outline btn-sm"
                style={{ width: '100%', justifyContent: 'space-between' }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FileCheck size={15} /> Examination Hub
                </span>
                <ArrowRight size={14} />
              </button>
              <a
                href="https://result.msbte.ac.in"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
                style={{ width: '100%', justifyContent: 'space-between' }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Award size={15} /> Official MSBTE Results
                </span>
                <ExternalLink size={14} />
              </a>
              <button
                type="button"
                onClick={() => nav('contact')}
                className="btn btn-outline btn-sm"
                style={{ width: '100%', justifyContent: 'space-between' }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Mail size={15} /> Request a Paper / Help
                </span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
