import { useState, useEffect } from 'react';
import { MBRANCHES, SEMS, dlUrlFn } from '../constants.js';
import { fbLoadManual, fbAddManual, fbUpdateManual, fbDelManual } from '../firebase.js';
import { toast } from '../toast.jsx';
import { recordActivity } from '../utils/activity.js';
import PdfModal from '../components/PdfModal.jsx';
import { PageHeader, Breadcrumb, BackBar, EmptyState, CardSkeleton, ConfirmModal } from '../components/UI.jsx';
import { ArrowRight, BookOpen, BranchIcon, Download, Eye, Pencil, Plus, Search, Trash2, X } from '../components/Icons.jsx';

export default function ManualPage({ isAdmin, initialBranch = null, initialSem = null }) {
  const [selB, setSelB] = useState(initialBranch);
  const [selS, setSelS] = useState(initialSem);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selSubject, setSelSubject] = useState(null);
  const [searchQ, setSearchQ] = useState('');

  const [showAdd, setShowAdd] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [af, setAf] = useState({ subject: '', code: '', description: '', scheme: 'K', date: '', practicals: [] });
  const [aBusy, setABusy] = useState(false);
  const [pdfView, setPdfView] = useState(null);
  const [inlinePrs, setInlinePrs] = useState(null);
  const [confirmDelId, setConfirmDelId] = useState(null);

  const b = selB ? MBRANCHES.find(x => x.code === selB) : null;

  useEffect(() => {
    if (!selB || !selS) return;
    setLoading(true);
    fbLoadManual(selB, selS)
      .then(list => setSubjects(list))
      .catch(err => toast(err?.message || 'Failed to load manuals', 'e'))
      .finally(() => setLoading(false));
  }, [selB, selS]);

  const openAdd = () => {
    setAf({ subject: '', code: '', description: '', scheme: 'K', date: '', practicals: [] });
    setEditItem(null);
    setShowAdd(true);
  };

  const openEdit = (item) => {
    setAf({
      subject: item.subject || '',
      code: item.code || '',
      description: item.description || '',
      scheme: item.scheme || 'K',
      date: item.date || '',
      practicals: item.practicals || [],
    });
    setEditItem(item);
    setShowAdd(true);
  };

  const saveSubject = async () => {
    if (!af.subject.trim()) {
      toast('Subject name is required', 'e');
      return;
    }
    setABusy(true);
    try {
      if (editItem) {
        await fbUpdateManual(editItem.id, { ...af, branch: selB, sem: selS });
        setSubjects(p => p.map(x => (x.id === editItem.id ? { ...x, ...af } : x)));
        if (selSubject && selSubject.id === editItem.id) setSelSubject(prev => ({ ...prev, ...af }));
        toast('Subject updated', 's');
      } else {
        const item = await fbAddManual({ ...af, branch: selB, sem: selS });
        setSubjects(p => [...p, item]);
        toast('Subject added', 's');
      }
      setShowAdd(false);
      setEditItem(null);
    } catch (e) {
      toast(e.message, 'e');
    } finally {
      setABusy(false);
    }
  };

  const delSubject = async (id) => {
    try {
      await fbDelManual(id);
      setSubjects(p => p.filter(x => x.id !== id));
      if (selSubject && selSubject.id === id) setSelSubject(null);
      toast('Subject deleted', 'i');
    } catch (e) {
      toast(e.message, 'e');
    } finally {
      setConfirmDelId(null);
    }
  };

  const addPractical = () => setAf({ ...af, practicals: [...af.practicals, { title: '', pdfUrl: '', dlUrl: '' }] });
  const updPractical = (i, k, v) => {
    const p = [...af.practicals];
    p[i] = { ...p[i], [k]: v };
    setAf({ ...af, practicals: p });
  };
  const delPractical = (i) => {
    const p = [...af.practicals];
    p.splice(i, 1);
    setAf({ ...af, practicals: p });
  };

  const startInline = (item) => setInlinePrs({ id: item.id, prs: [...(item.practicals || []).map(p => ({ ...p }))], saving: false });
  const addInlinePr = () => setInlinePrs(p => ({ ...p, prs: [...p.prs, { title: '', pdfUrl: '' }] }));
  const updInlinePr = (i, k, v) => setInlinePrs(p => {
    const prs = [...p.prs];
    prs[i] = { ...prs[i], [k]: v };
    return { ...p, prs };
  });
  const delInlinePr = (i) => setInlinePrs(p => {
    const prs = [...p.prs];
    prs.splice(i, 1);
    return { ...p, prs };
  });

  const saveInlinePrs = async () => {
    setInlinePrs(p => ({ ...p, saving: true }));
    try {
      await fbUpdateManual(inlinePrs.id, { practicals: inlinePrs.prs });
      setSubjects(prev => prev.map(x => (x.id === inlinePrs.id ? { ...x, practicals: inlinePrs.prs } : x)));
      setSelSubject(prev => ({ ...prev, practicals: inlinePrs.prs }));
      setInlinePrs(null);
      toast('Practicals saved', 's');
    } catch (e) {
      toast(e.message, 'e');
      setInlinePrs(p => ({ ...p, saving: false }));
    }
  };

  const openPracticalPdf = (subjectItem, practical, index) => {
    const title = practical.title || `Practical ${index + 1}`;
    setPdfView({
      title: `${subjectItem.subject} — ${title}`,
      pdfUrl: practical.pdfUrl,
      dlUrl: practical.dlUrl,
      branch: selB,
      sem: selS,
      code: subjectItem.code,
    });
    recordActivity({
      key: `manual_${subjectItem.id}_${index}`,
      type: 'Practical Manual',
      title: `${subjectItem.subject}: ${title}`,
      subtitle: `${selB} · Sem ${selS}`,
      branch: selB,
      sem: selS,
      route: 'manual',
    });
  };

  const breadcrumbs = [
    { label: 'Practical Manuals', onClick: () => { setSelB(null); setSelS(null); setSelSubject(null); } },
    ...(b ? [{ label: `${b.code} · ${b.name}`, onClick: () => { setSelS(null); setSelSubject(null); } }] : []),
    ...(selS ? [{ label: `Semester ${selS}`, onClick: () => setSelSubject(null) }] : []),
    ...(selSubject ? [{ label: selSubject.subject }] : []),
  ];

  const filteredSubjects = subjects.filter(item => {
    if (!searchQ.trim()) return true;
    const q = searchQ.toLowerCase();
    return (item.subject || '').toLowerCase().includes(q) || (item.code || '').toLowerCase().includes(q);
  });

  return (
    <div className="page-wrap-sm">
      {pdfView && <PdfModal paper={pdfView} onClose={() => setPdfView(null)} />}

      <ConfirmModal
        open={!!confirmDelId}
        title="Delete Subject Manual?"
        message="This will remove the subject and its practicals list from Firestore."
        confirmLabel="Delete"
        onCancel={() => setConfirmDelId(null)}
        onConfirm={() => delSubject(confirmDelId)}
      />

      {showAdd && (
        <div className="overlay" onClick={() => setShowAdd(false)} role="dialog" aria-modal="true">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-hd">
              <div>
                <div style={{ fontWeight: 800, fontSize: '1rem' }}>{editItem ? 'Edit Subject Manual' : 'Add Subject Manual'}</div>
                <div style={{ opacity: 0.72, fontSize: '0.75rem', marginTop: 2 }}>{b?.name} · Semester {selS}</div>
              </div>
              <button type="button" onClick={() => setShowAdd(false)} aria-label="Close modal" style={{ background: 'rgba(255,255,255,0.14)', border: 'none', color: '#fff', width: 32, height: 32, borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={17} />
              </button>
            </div>
            <div className="modal-body">
              <div className="grid-2" style={{ gap: '0.875rem', marginBottom: '0.875rem' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Subject Name <span className="req">*</span></label>
                  <input className="form-input" value={af.subject} onChange={e => setAf({ ...af, subject: e.target.value })} placeholder="e.g. Data Structures" />
                </div>
                <div>
                  <label className="form-label">Subject Code</label>
                  <input className="form-input" value={af.code} onChange={e => setAf({ ...af, code: e.target.value })} placeholder="e.g. 22317" />
                </div>
                <div>
                  <label className="form-label">Scheme</label>
                  <select className="form-select" value={af.scheme} onChange={e => setAf({ ...af, scheme: e.target.value })}>
                    {['K', 'I', 'J', 'G'].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input className="form-input" value={af.description} onChange={e => setAf({ ...af, description: e.target.value })} placeholder="Brief subject manual overview" />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--navy)' }}>Practicals ({af.practicals.length})</span>
                <button type="button" onClick={addPractical} className="btn btn-outline btn-sm">
                  <Plus size={14} /> Add Practical
                </button>
              </div>
              {af.practicals.map((pr, i) => (
                <div key={i} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 12, padding: '0.875rem', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--navy)' }}>Practical {i + 1}</span>
                    <button type="button" onClick={() => delPractical(i)} className="btn btn-danger btn-sm">Remove</button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <input className="form-input" value={pr.title} onChange={e => updPractical(i, 'title', e.target.value)} placeholder="Practical title" />
                    <input className="form-input" value={pr.pdfUrl} onChange={e => updPractical(i, 'pdfUrl', e.target.value)} placeholder="PDF URL (Google Drive)" />
                    <input className="form-input" value={pr.dlUrl || ''} onChange={e => updPractical(i, 'dlUrl', e.target.value)} placeholder="Download URL (optional)" />
                  </div>
                </div>
              ))}
            </div>
            <div className="modal-ft">
              <button type="button" onClick={() => setShowAdd(false)} className="btn btn-outline">Cancel</button>
              <button type="button" onClick={saveSubject} disabled={aBusy} className="btn btn-primary" style={{ flex: 1 }}>
                {aBusy ? 'Saving...' : editItem ? 'Save Changes' : 'Add Subject'}
              </button>
            </div>
          </div>
        </div>
      )}

      <PageHeader
        tag="K-SCHEME PRACTICAL MANUAL ANSWERS"
        title="Practical Manuals"
        subtitle="Branch and semester-wise lab manual solutions organized by individual practical experiments."
      />

      <Breadcrumb items={breadcrumbs} />

      {!selB ? (
        <div>
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--navy)' }}>Select Your Branch</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Choose a department to access semester practicals</p>
          </div>
          <div className="grid-branches">
            {MBRANCHES.map(br => (
              <button
                key={br.code}
                type="button"
                onClick={() => setSelB(br.code)}
                className="card card-hover"
                style={{ padding: '1.35rem 1rem', cursor: 'pointer', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}
              >
                <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--blue-soft)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <BranchIcon name={br.iconName} size={24} />
                </div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--navy)', fontFamily: "'Manrope', sans-serif" }}>{br.code}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>{br.name}</div>
                <span className="badge badge-cyan" style={{ marginTop: 'auto' }}>6 Semesters</span>
              </button>
            ))}
          </div>
        </div>
      ) : !selS ? (
        <div>
          <BackBar onBack={() => setSelB(null)} title={`${b.code} — ${b.name}`} subtitle="Select your semester" />
          <div className="grid-3">
            {SEMS.map(s => (
              <button
                key={s}
                type="button"
                onClick={() => setSelS(s)}
                className="card card-hover"
                style={{ padding: '1.35rem', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                  <div style={{ width: 46, height: 46, borderRadius: 12, background: 'var(--navy)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.15rem', fontFamily: "'Manrope', sans-serif" }}>
                    {s}
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, color: 'var(--navy)' }}>Semester {s}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{s <= 2 ? 'First Year' : s <= 4 ? 'Second Year' : 'Third Year'}</div>
                  </div>
                </div>
                <ArrowRight size={16} style={{ color: 'var(--blue)' }} />
              </button>
            ))}
          </div>
        </div>
      ) : selSubject ? (
        <div>
          <BackBar
            onBack={() => { setSelSubject(null); setInlinePrs(null); }}
            title={selSubject.subject}
            subtitle={`${b?.name} · Semester ${selS}${selSubject.code ? ` · Code ${selSubject.code}` : ''}`}
            right={
              isAdmin && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {!inlinePrs && (
                    <button type="button" onClick={() => startInline(selSubject)} className="btn btn-outline btn-sm">
                      <Pencil size={14} /> Edit Practicals
                    </button>
                  )}
                  <button type="button" onClick={() => setConfirmDelId(selSubject.id)} className="btn btn-danger btn-sm">
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              )
            }
          />

          <div className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '1.125rem 1.35rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', background: 'var(--bg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span className="badge badge-navy">{selSubject.scheme || 'K'} Scheme</span>
                {selSubject.code && <span className="badge badge-blue">Code: {selSubject.code}</span>}
              </div>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                {(selSubject.practicals || []).length} Practical{(selSubject.practicals || []).length !== 1 ? 's' : ''}
              </span>
            </div>

            {inlinePrs && (
              <div style={{ padding: '1.25rem', background: 'var(--blue-soft)', borderBottom: '1px solid var(--blue-border)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginBottom: '0.875rem' }}>
                  {inlinePrs.prs.map((pr, j) => (
                    <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', background: '#fff', borderRadius: 10, border: '1px solid var(--border)', padding: '0.625rem', flexWrap: 'wrap' }}>
                      <span className="badge badge-navy">#{j + 1}</span>
                      <input className="form-input" style={{ flex: '2 1 160px', minWidth: 'min(160px, 100%)' }} value={pr.title} onChange={e => updInlinePr(j, 'title', e.target.value)} placeholder={`Practical ${j + 1} title`} />
                      <input className="form-input" style={{ flex: '3 1 200px', minWidth: 'min(200px, 100%)' }} value={pr.pdfUrl} onChange={e => updInlinePr(j, 'pdfUrl', e.target.value)} placeholder="Google Drive PDF URL" />
                      <button type="button" onClick={() => delInlinePr(j)} className="btn btn-danger btn-sm" aria-label="Remove practical">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
                  <button type="button" onClick={addInlinePr} className="btn btn-outline btn-sm"><Plus size={14} /> Add Practical</button>
                  <button type="button" onClick={saveInlinePrs} disabled={inlinePrs.saving} className="btn btn-primary btn-sm">
                    {inlinePrs.saving ? 'Saving...' : 'Save Practicals'}
                  </button>
                  <button type="button" onClick={() => setInlinePrs(null)} className="btn btn-ghost btn-sm">Cancel</button>
                </div>
              </div>
            )}

            {(selSubject.practicals || []).length === 0 ? (
              <div style={{ padding: '2.5rem 1.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                <BookOpen size={28} style={{ color: 'var(--text-subtle)', marginBottom: '0.5rem' }} />
                <p style={{ fontWeight: 700, color: 'var(--navy)' }}>No practicals added yet</p>
                {isAdmin && (
                  <button type="button" onClick={() => startInline(selSubject)} className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }}>
                    <Plus size={14} /> Add Practicals
                  </button>
                )}
              </div>
            ) : (
              <div>
                {(selSubject.practicals || []).map((pr, j) => {
                  const dlHref = pr.dlUrl || dlUrlFn(pr.pdfUrl);
                  return (
                    <div
                      key={j}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', padding: '1rem 1.35rem', borderBottom: j < selSubject.practicals.length - 1 ? '1px solid var(--border-soft)' : 'none', flexWrap: 'wrap' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', flex: '1 1 200px', minWidth: 'min(200px, 100%)' }}>
                        <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--blue-soft)', color: 'var(--blue)', fontWeight: 800, fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {j + 1}
                        </div>
                        <span style={{ fontWeight: 600, fontSize: '0.925rem', color: 'var(--text)' }}>
                          {pr.title || `Practical ${j + 1}`}
                        </span>
                      </div>
                      {pr.pdfUrl ? (
                        <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                          <button type="button" onClick={() => openPracticalPdf(selSubject, pr, j)} className="btn btn-primary btn-sm">
                            <Eye size={14} /> View PDF
                          </button>
                          {dlHref && (
                            <a href={dlHref} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" aria-label="Download practical PDF">
                              <Download size={14} />
                            </a>
                          )}
                        </div>
                      ) : (
                        <span className="badge badge-slate">Unavailable</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div>
          <BackBar
            onBack={() => setSelS(null)}
            title={`${b.name} — Semester ${selS}`}
            subtitle={`${subjects.length} subject${subjects.length !== 1 ? 's' : ''} loaded`}
            right={
              isAdmin && (
                <button type="button" onClick={openAdd} className="btn btn-primary btn-sm">
                  <Plus size={15} /> Add Subject
                </button>
              )
            }
          />

          {subjects.length > 0 && (
            <div className="search-wrap" style={{ marginBottom: '1.25rem' }}>
              <span className="search-icon"><Search size={17} /></span>
              <input className="search-input" value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Filter subjects by name or code..." />
              {searchQ && (
                <button type="button" className="search-clear" onClick={() => setSearchQ('')} aria-label="Clear filter">
                  <X size={13} />
                </button>
              )}
            </div>
          )}

          {loading ? (
            <CardSkeleton count={4} cols="grid-auto" />
          ) : filteredSubjects.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No subjects found"
              description={isAdmin ? 'Click "Add Subject" above to create the first manual entry.' : 'Practical manuals for this semester have not been uploaded yet.'}
            />
          ) : (
            <div className="grid-auto">
              {filteredSubjects.map(item => (
                <div key={item.id} onClick={() => setSelSubject(item)} className="card card-hover" style={{ padding: '1.25rem', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
                    <div style={{ width: 42, height: 42, borderRadius: 11, background: 'var(--blue-soft)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <BookOpen size={20} />
                    </div>
                    {item.code && <span className="badge badge-slate">{item.code}</span>}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy)', lineHeight: 1.35, marginBottom: '0.3rem' }}>{item.subject}</h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.description || 'Practical Manual Answers'}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.625rem', borderTop: '1px solid var(--border-soft)' }}>
                    <span className="badge badge-blue">{(item.practicals || []).length} practical{(item.practicals || []).length !== 1 ? 's' : ''}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.8125rem', fontWeight: 700, color: 'var(--blue)' }}>
                      View <ArrowRight size={14} />
                    </span>
                  </div>
                  {isAdmin && (
                    <div style={{ display: 'flex', gap: '0.5rem' }} onClick={e => e.stopPropagation()}>
                      <button type="button" onClick={() => openEdit(item)} className="btn btn-warning btn-sm" style={{ flex: 1 }}>
                        <Pencil size={13} /> Edit
                      </button>
                      <button type="button" onClick={() => setConfirmDelId(item.id)} className="btn btn-danger btn-sm" style={{ flex: 1 }}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
