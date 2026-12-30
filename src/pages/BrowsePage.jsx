import { useState, useEffect, useMemo } from 'react';
import { MODEL_ANSWER_BRANCHES, SEMS, bOf, dlUrlFn } from '../constants.js';
import { PageHeader, Breadcrumb, BackBar, EmptyState, ConfirmModal } from '../components/UI.jsx';
import { BranchIcon, Download, Eye, FileText, Filter, FolderOpen, Search, Trash2, X, ArrowRight } from '../components/Icons.jsx';

export default function BrowsePage({ papers, onView, isAdmin, onDel, initialFilters = null }) {
  const [selB, setSelB] = useState(initialFilters?.branch || null);
  const [selS, setSelS] = useState(initialFilters?.sem || null);
  const [selSubject, setSelSubject] = useState(null);

  const [searchQ, setSearchQ] = useState(initialFilters?.search || '');
  const [paperTypeFilter, setPaperTypeFilter] = useState(initialFilters?.paperType || 'All');
  const [seasonFilter, setSeasonFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [confirmDelId, setConfirmDelId] = useState(null);

  useEffect(() => {
    if (!initialFilters) return;
    if (initialFilters.branch !== undefined) setSelB(initialFilters.branch || null);
    if (initialFilters.sem !== undefined) setSelS(initialFilters.sem || null);
    if (initialFilters.paperType !== undefined) setPaperTypeFilter(initialFilters.paperType || 'All');
    if (initialFilters.search !== undefined) setSearchQ(initialFilters.search || '');
    setSelSubject(null);
  }, [initialFilters]);

  const years = useMemo(() => {
    const uniq = Array.from(new Set(papers.map(p => p.year).filter(Boolean)));
    return uniq.sort((a, b) => String(b).localeCompare(String(a)));
  }, [papers]);

  const hasGlobalSearch = searchQ.trim().length > 0 || paperTypeFilter !== 'All' || seasonFilter !== 'All' || yearFilter !== 'All';

  const matchingGlobal = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    return papers.filter(p => {
      if (selB && p.branch !== selB) return false;
      if (selS && p.sem !== selS) return false;
      if (paperTypeFilter !== 'All' && (p.paperType || 'Model Answer') !== paperTypeFilter) return false;
      if (seasonFilter !== 'All' && p.season !== seasonFilter) return false;
      if (yearFilter !== 'All' && String(p.year) !== String(yearFilter)) return false;
      if (q) {
        const hay = `${p.subject || ''} ${p.code || ''} ${p.branch || ''} ${p.year || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [papers, selB, selS, paperTypeFilter, seasonFilter, yearFilter, searchQ]);

  const resetFilters = () => {
    setSearchQ('');
    setPaperTypeFilter('All');
    setSeasonFilter('All');
    setYearFilter('All');
  };

  const b = selB ? bOf(selB) : null;

  const breadcrumbs = [
    { label: 'Model Answer Papers', onClick: () => { setSelB(null); setSelS(null); setSelSubject(null); } },
    ...(b ? [{ label: `${b.code} · ${b.name}`, onClick: () => { setSelS(null); setSelSubject(null); } }] : []),
    ...(selS ? [{ label: `Semester ${selS}`, onClick: () => setSelSubject(null) }] : []),
    ...(selSubject ? [{ label: selSubject }] : []),
  ];

  const renderPaperCard = (p) => {
    const type = p.paperType || 'Model Answer';
    const typeBadge =
      type === 'Question Paper' ? 'badge-warning' : type === 'Solving Paper' ? 'badge-cyan' : 'badge-success';
    const accentColor =
      type === 'Question Paper' ? '#D97706' : type === 'Solving Paper' ? '#06B6D4' : '#2563EB';
    const dlHref = p.dlUrl || dlUrlFn(p.pdfUrl);
    const sessionLabel = [p.season, p.year].filter(Boolean).join(' ');
    const isSummer = p.season === 'Summer';

    return (
      <div
        key={p.id}
        className="card card-hover"
        style={{
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Crisp top accent strip */}
        <div style={{ height: 3, background: accentColor, flexShrink: 0 }} />

        <div
          style={{
            padding: '1.15rem 1.25rem 1.15rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.875rem',
            flex: 1,
          }}
        >
          {/* Top Row: Paper Type + Subject Code (never wraps into orphan line) */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
            <span className={`badge ${typeBadge}`}>{type}</span>
            {p.code && (
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  color: 'var(--navy)',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                  background: 'var(--surface-muted)',
                  border: '1px solid var(--border)',
                  padding: '0.18rem 0.55rem',
                  borderRadius: 6,
                  flexShrink: 0,
                }}
              >
                {p.code}
              </span>
            )}
          </div>

          {/* Subject Title + Clean Single-Line Exam Metadata */}
          <div style={{ flex: 1 }}>
            <h3
              className="clamp-2"
              style={{
                fontSize: '1.1rem',
                fontWeight: 800,
                color: 'var(--navy)',
                lineHeight: 1.3,
                marginBottom: '0.4rem',
              }}
            >
              {p.subject}
            </h3>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                flexWrap: 'wrap',
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
              }}
            >
              {sessionLabel && (
                <span style={{ fontWeight: 700, color: isSummer ? '#B45309' : '#0E7490' }}>
                  {sessionLabel}
                </span>
              )}
              {sessionLabel && p.scheme && <span style={{ opacity: 0.45 }}>•</span>}
              {p.scheme && <span>Scheme {p.scheme}</span>}
              {(sessionLabel || p.scheme) && <span style={{ opacity: 0.45 }}>•</span>}
              <span>{p.branch} · Sem {p.sem}</span>
            </div>
          </div>

          {/* Action Footer */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              paddingTop: '0.8rem',
              borderTop: '1px solid var(--border-soft)',
            }}
          >
            <button type="button" onClick={() => onView(p)} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
              <Eye size={15} /> View PDF
            </button>
            {dlHref && (
              <a
                href={dlHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
                title="Download PDF"
                aria-label={`Download ${p.subject}`}
                style={{ width: 38, padding: 0, flexShrink: 0 }}
              >
                <Download size={15} />
              </a>
            )}
            {isAdmin && (
              <button
                type="button"
                onClick={() => setConfirmDelId(p.id)}
                className="btn btn-danger btn-sm"
                title="Delete paper"
                aria-label="Delete paper"
                style={{ width: 38, padding: 0, flexShrink: 0 }}
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Search & Filter Toolbar
  const filterToolbar = (
    <div className="card card-padded" style={{ marginBottom: '1.5rem' }}>
      <div className="browse-filter-grid">
        <div className="search-wrap browse-search-span">
          <span className="search-icon"><Search size={17} /></span>
          <input
            className="search-input"
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            placeholder="Search subject name, subject code (e.g. 22317), or branch..."
            aria-label="Search papers"
          />
          {searchQ && (
            <button type="button" className="search-clear" onClick={() => setSearchQ('')} aria-label="Clear search">
              <X size={13} />
            </button>
          )}
        </div>

        <select
          className="form-select"
          value={paperTypeFilter}
          onChange={e => setPaperTypeFilter(e.target.value)}
          aria-label="Filter by paper type"
        >
          <option value="All">All Paper Types</option>
          <option value="Model Answer">Model Answer</option>
          <option value="Question Paper">Question Paper</option>
          <option value="Solving Paper">Solving Paper</option>
        </select>

        <select
          className="form-select"
          value={seasonFilter}
          onChange={e => setSeasonFilter(e.target.value)}
          aria-label="Filter by exam season"
        >
          <option value="All">All Seasons</option>
          <option value="Winter">Winter</option>
          <option value="Summer">Summer</option>
        </select>

        <select
          className="form-select"
          value={yearFilter}
          onChange={e => setYearFilter(e.target.value)}
          aria-label="Filter by year"
        >
          <option value="All">All Years</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {hasGlobalSearch && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.875rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-soft)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <Filter size={14} style={{ color: 'var(--blue)' }} />
            <span>Showing <strong>{matchingGlobal.length}</strong> matching document{matchingGlobal.length !== 1 ? 's' : ''}</span>
          </div>
          <button type="button" onClick={resetFilters} className="btn btn-ghost btn-sm">
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="page-wrap">
      <ConfirmModal
        open={!!confirmDelId}
        title="Delete Paper?"
        message="This will permanently remove the selected paper from the repository."
        confirmLabel="Delete"
        onCancel={() => setConfirmDelId(null)}
        onConfirm={() => {
          onDel(confirmDelId);
          setConfirmDelId(null);
        }}
      />

      <PageHeader
        tag="EXAMINATION REPOSITORY"
        badge={`${papers.length} Indexed`}
        title="Model Answer & Exam Papers"
        subtitle="Browse MSBTE diploma papers by branch, semester, and subject, or search directly by subject code."
      />

      <Breadcrumb items={breadcrumbs} />

      {!selSubject && filterToolbar}

      {/* Direct Filter Results Mode */}
      {!selSubject && hasGlobalSearch ? (
        matchingGlobal.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No matching papers found"
            description="Try clearing one of your active filters or searching a different subject code."
            action={<button type="button" onClick={resetFilters} className="btn btn-primary btn-sm">Clear Filters</button>}
          />
        ) : (
          <div className="grid-auto">
            {matchingGlobal.map(renderPaperCard)}
          </div>
        )
      ) : !selB ? (
        /* Step 1: Select Branch */
        <div>
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy)' }}>Select Engineering Branch</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Choose a department to inspect semester-wise subjects</p>
          </div>
          <div className="grid-branches">
            {MODEL_ANSWER_BRANCHES.map(br => {
              const cnt = papers.filter(p => p.branch === br.code).length;
              return (
                <button
                  key={br.code}
                  type="button"
                  onClick={() => setSelB(br.code)}
                  className="card card-hover"
                  style={{ padding: '1.25rem 1rem', cursor: 'pointer', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}
                >
                  <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--blue-soft)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.25rem' }}>
                    <BranchIcon name={br.iconName} size={24} />
                  </div>
                  <div style={{ fontFamily: "'Manrope', sans-serif", fontWeight: 800, fontSize: '1.05rem', color: 'var(--navy)' }}>{br.code}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.35, minHeight: '2.1rem' }}>{br.name}</div>
                  <span className="badge badge-blue" style={{ marginTop: 'auto' }}>
                    {cnt} {cnt === 1 ? 'paper' : 'papers'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : !selS ? (
        /* Step 2: Select Semester */
        <div>
          <BackBar
            onBack={() => setSelB(null)}
            title={`${b.code} — ${b.name}`}
            subtitle="Select semester to view available subjects"
          />
          <div className="grid-semesters">
            {SEMS.map(s => {
              const cnt = papers.filter(p => p.branch === selB && p.sem === s).length;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelS(s)}
                  className="card card-hover"
                  style={{ padding: '1.35rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                    <div style={{ width: 46, height: 46, borderRadius: 12, background: 'var(--navy)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Manrope', sans-serif", fontWeight: 800, fontSize: '1.15rem' }}>
                      {s}
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--navy)' }}>Semester {s}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {s <= 2 ? 'First Year' : s <= 4 ? 'Second Year' : 'Third Year'}
                      </div>
                    </div>
                  </div>
                  <span className="badge badge-blue">{cnt} papers</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : !selSubject ? (
        /* Step 3: Select Subject */
        (() => {
          const filtered = papers.filter(p => p.branch === selB && p.sem === selS);
          const grouped = {};
          filtered.forEach(p => {
            if (!grouped[p.subject]) grouped[p.subject] = [];
            grouped[p.subject].push(p);
          });
          const subjects = Object.keys(grouped).sort();

          return (
            <div>
              <BackBar
                onBack={() => setSelS(null)}
                title={`${b.name} — Semester ${selS}`}
                subtitle={`${subjects.length} subject${subjects.length !== 1 ? 's' : ''} available`}
              />
              {subjects.length === 0 ? (
                <EmptyState
                  icon={FolderOpen}
                  title="No subjects uploaded for this semester yet"
                  description="Try choosing another semester or check K-Scheme Syllabus and Practical Manuals."
                />
              ) : (
                <div className="grid-auto">
                  {subjects.map(subject => {
                    const sp = grouped[subject];
                    const sampleCode = sp.find(x => x.code)?.code;
                    return (
                      <button
                        key={subject}
                        type="button"
                        onClick={() => setSelSubject(subject)}
                        className="card card-hover"
                        style={{ padding: '1.35rem', cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                          <div style={{ width: 42, height: 42, borderRadius: 11, background: 'var(--blue-soft)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FileText size={20} />
                          </div>
                          {sampleCode && <span className="badge badge-slate">{sampleCode}</span>}
                        </div>
                        <h3 className="clamp-2" style={{ fontSize: '0.975rem', fontWeight: 800, color: 'var(--navy)', lineHeight: 1.4, flex: 1 }}>
                          {subject}
                        </h3>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', paddingTop: '0.625rem', borderTop: '1px solid var(--border-soft)' }}>
                          <span className="badge badge-success">{sp.length} document{sp.length !== 1 ? 's' : ''}</span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8125rem', fontWeight: 700, color: 'var(--blue)' }}>
                            Open <ArrowRight size={14} />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()
      ) : (
        /* Step 4: Subject Papers List */
        (() => {
          const subjectPapers = papers.filter(p => p.branch === selB && p.sem === selS && p.subject === selSubject);
          return (
            <div>
              <BackBar
                onBack={() => setSelSubject(null)}
                title={selSubject}
                subtitle={`${b.name} · Semester ${selS} · ${subjectPapers.length} document${subjectPapers.length !== 1 ? 's' : ''}`}
              />
              {subjectPapers.length === 0 ? (
                <EmptyState icon={FileText} title="No papers found" />
              ) : (
                <div className="grid-auto">
                  {subjectPapers.map(renderPaperCard)}
                </div>
              )}
            </div>
          );
        })()
      )}
    </div>
  );
}
