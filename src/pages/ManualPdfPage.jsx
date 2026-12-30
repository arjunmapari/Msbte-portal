import { useState, useEffect } from 'react';
import { MBRANCHES, SEMS, dlUrlFn, schemeColor } from '../constants.js';
import { fbLoadMPdf, fbAddMPdf, fbUpdateMPdf, fbDelMPdf } from '../firebase.js';
import { toast } from '../toast.jsx';
import { recordActivity } from '../utils/activity.js';
import PdfModal from '../components/PdfModal.jsx';
import { PageHeader, Breadcrumb, BackBar, EmptyState, CardSkeleton, ConfirmModal } from '../components/UI.jsx';
import { ArrowRight, BranchIcon, Download, Eye, FileText, Pencil, Plus, Search, Trash2, X } from '../components/Icons.jsx';

export default function ManualPdfPage({ isAdmin, initialBranch = null, initialSem = null }) {
  const [selB, setSelB] = useState(initialBranch);
  const [selS, setSelS] = useState(initialSem);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [af, setAf] = useState({ subjectName: '', subjectCode: '', scheme: 'K', pdfFiles: [] });
  const [aBusy, setABusy] = useState(false);
  const [pdfView, setPdfView] = useState(null);
  const [confirmDelId, setConfirmDelId] = useState(null);

  const b = selB ? MBRANCHES.find(x => x.code === selB) : null;

  useEffect(() => {
    if (!selB || !selS) return;
    setLoading(true);
    fbLoadMPdf(selB, selS)
      .then(list => setSubjects(list))
      .catch(err => toast(err?.message || 'Failed to load manual PDFs', 'e'))
      .finally(() => setLoading(false));
  }, [selB, selS]);

  const openAdd = () => {
    setAf({ subjectName: '', subjectCode: '', scheme: 'K', pdfFiles: [] });
    setEditItem(null);
    setShowAdd(true);
  };

  const openEdit = (item) => {
    setAf({
      subjectName: item.subjectName || '',
      subjectCode: item.subjectCode || '',
      scheme: item.scheme || 'K',
      pdfFiles: item.pdfFiles || [],
    });
    setEditItem(item);
    setShowAdd(true);
  };

  const addPdfFile = () => setAf({ ...af, pdfFiles: [...af.pdfFiles, { url: '' }] });
  const updatePdfFile = (i, v) => {
    const p = [...af.pdfFiles];
    p[i] = { url: v };
    setAf({ ...af, pdfFiles: p });
  };
  const removePdfFile = (i) => {
    const p = [...af.pdfFiles];
    p.splice(i, 1);
    setAf({ ...af, pdfFiles: p });
  };

  const saveSubject = async () => {
    if (!af.subjectName.trim() || !af.subjectCode.trim()) {
      toast('Subject name and code are required', 'e');
      return;
    }
    setABusy(true);
    try {
      if (editItem) {
        await fbUpdateMPdf(editItem.id, { ...af, branch: selB, sem: selS });
        setSubjects(p => p.map(x => (x.id === editItem.id ? { ...x, ...af } : x)));
        toast('Manual PDF updated', 's');
      } else {
        const item = await fbAddMPdf({ ...af, branch: selB, sem: selS });
        setSubjects(p => [...p, item]);
        toast('Manual PDF added', 's');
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
      await fbDelMPdf(id);
      setSubjects(p => p.filter(x => x.id !== id));
      toast('Manual PDF deleted', 'i');
    } catch (e) {
      toast(e.message, 'e');
    } finally {
      setConfirmDelId(null);
    }
  };

  const openPdf = (item, file, idx) => {
    setPdfView({
      title: `${item.subjectName} — Manual PDF ${idx + 1}`,
      pdfUrl: file.url,
      branch: selB,
      sem: selS,
      code: item.subjectCode,
    });
    recordActivity({
      key: `mpdf_${item.id}_${idx}`,
      type: 'Manual PDF',
      title: `${item.subjectName} (PDF ${idx + 1})`,
      subtitle: `${selB} · Sem ${selS} · ${item.subjectCode}`,
      branch: selB,
      sem: selS,
      route: 'manualpdf',
    });
  };

  const breadcrumbs = [
    { label: 'Manual PDFs', onClick: () => { setSelB(null); setSelS(null); } },
    ...(b ? [{ label: `${b.code} · ${b.name}`, onClick: () => setSelS(null) }] : []),
    ...(selS ? [{ label: `Semester ${selS}` }] : []),
  ];

  const filteredBranches = MBRANCHES.filter(br =>
    br.name.toLowerCase().includes(searchQ.toLowerCase()) ||
    br.code.toLowerCase().includes(searchQ.toLowerCase())
  );

  return (
    <div className="page-wrap-sm">
      {pdfView && <PdfModal paper={pdfView} onClose={() => setPdfView(null)} />}

      <ConfirmModal
        open={!!confirmDelId}
        title="Delete Subject Manual PDF?"
        message="This removes the subject manual PDF entry from Firestore."
        confirmLabel="Delete"
        onCancel={() => setConfirmDelId(null)}
        onConfirm={() => delSubject(confirmDelId)}
      />

      {showAdd && (
        <div className="overlay" onClick={() => setShowAdd(false)} role="dialog" aria-modal="true">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-hd">
              <div>
                <div style={{ fontWeight: 800, fontSize: '1rem' }}>{editItem ? 'Edit Subject PDF' : 'Add Subject PDF'}</div>
                <div style={{ opacity: 0.72, fontSize: '0.75rem', marginTop: 2 }}>{b?.name} · Semester {selS}</div>
              </div>
              <button type="button" onClick={() => setShowAdd(false)} aria-label="Close modal" style={{ background: 'rgba(255,255,255,0.14)', border: 'none', color: '#fff', width: 32, height: 32, borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={17} />
              </button>
            </div>
            <div className="modal-body">
              <div className="grid-2" style={{ gap: '0.875rem', marginBottom: '1rem' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Subject Name <span className="req">*</span></label>
                  <input className="form-input" value={af.subjectName || ''} onChange={e => setAf({ ...af, subjectName: e.target.value })} placeholder="e.g. Data Structures Using C" />
                </div>
                <div>
                  <label className="form-label">Subject Code <span className="req">*</span></label>
                  <input className="form-input" value={af.subjectCode || ''} onChange={e => setAf({ ...af, subjectCode: e.target.value })} placeholder="e.g. 22317" />
                </div>
                <div>
                  <label className="form-label">Scheme</label>
                  <select className="form-select" value={af.scheme || 'K'} onChange={e => setAf({ ...af, scheme: e.target.value })}>
                    {['K', 'I', 'J', 'G'].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--navy)' }}>PDF Files ({(af.pdfFiles || []).length})</span>
                <button type="button" onClick={addPdfFile} className="btn btn-outline btn-sm">
                  <Plus size={14} /> Add PDF
                </button>
              </div>
              {(af.pdfFiles || []).length === 0 ? (
                <div style={{ background: 'var(--bg)', border: '1.5px dashed var(--border)', borderRadius: 12, padding: '1.25rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  No PDF links added yet. Click &ldquo;Add PDF&rdquo; above.
                </div>
              ) : (
                (af.pdfFiles || []).map((f, i) => (
                  <div key={i} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 12, padding: '0.875rem', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--navy)' }}>PDF {i + 1}</span>
                      <button type="button" onClick={() => removePdfFile(i)} className="btn btn-danger btn-sm">Remove</button>
                    </div>
                    <input className="form-input" value={f.url || ''} onChange={e => updatePdfFile(i, e.target.value)} placeholder="Google Drive URL" />
                  </div>
                ))
              )}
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
        tag="K-SCHEME DOWNLOADABLE SUBJECT MANUALS"
        title="Manual PDFs"
        subtitle="Download complete subject manuals organized by engineering branch and semester for offline study."
      />

      <Breadcrumb items={breadcrumbs} />

      {!selB ? (
        <div className="card card-padded">
          <div style={{ marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy)' }}>Select Your Branch</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Search or choose a department below</p>
          </div>
          <div className="search-wrap" style={{ marginBottom: '1.25rem' }}>
            <span className="search-icon"><Search size={17} /></span>
            <input className="search-input" value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search branch e.g. CO, Civil, Computer..." />
            {searchQ && (
              <button type="button" className="search-clear" onClick={() => setSearchQ('')} aria-label="Clear search">
                <X size={13} />
              </button>
            )}
          </div>
          {filteredBranches.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '1.5rem' }}>No matching branches found.</p>
          ) : (
            <div className="grid-branches">
              {filteredBranches.map(br => (
                <button
                  key={br.code}
                  type="button"
                  onClick={() => { setSelB(br.code); setSearchQ(''); }}
                  className="card card-hover"
                  style={{ padding: '1.25rem 0.875rem', cursor: 'pointer', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.45rem', background: 'var(--bg)' }}
                >
                  <div style={{ width: 48, height: 48, borderRadius: 13, background: 'var(--blue-soft)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <BranchIcon name={br.iconName} size={22} />
                  </div>
                  <div style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '1rem' }}>{br.code}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>{br.name}</div>
                  <span className="badge badge-cyan" style={{ marginTop: 'auto' }}>6 Sems</span>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : !selS ? (
        <div>
          <BackBar onBack={() => setSelB(null)} title={`${b.code} — ${b.name}`} subtitle="Select semester to view downloadable manual PDFs" />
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
                  <div style={{ width: 46, height: 46, borderRadius: 12, background: 'var(--navy)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.15rem' }}>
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
      ) : (
        <div>
          <BackBar
            onBack={() => setSelS(null)}
            title={`${b.name} — Semester ${selS}`}
            subtitle={`${subjects.length} subject${subjects.length !== 1 ? 's' : ''}`}
            right={
              isAdmin && (
                <button type="button" onClick={openAdd} className="btn btn-primary btn-sm">
                  <Plus size={15} /> Add Subject PDF
                </button>
              )
            }
          />

          {loading ? (
            <CardSkeleton count={4} cols="grid-1" />
          ) : subjects.length === 0 ? (
            <EmptyState
              icon={Download}
              title="No manual PDFs yet"
              description={isAdmin ? 'Click "Add Subject PDF" above to upload manual files.' : 'Downloadable PDFs for this semester have not been added yet.'}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {subjects.map(item => {
                const pdfFiles = item.pdfFiles || [];
                const sc = schemeColor(item.scheme || 'K');
                return (
                  <div key={item.id} className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: '1 1 260px', minWidth: 0 }}>
                      <div style={{ width: 54, height: 54, borderRadius: 13, background: sc[0], color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <span style={{ fontSize: '0.62rem', fontWeight: 700, opacity: 0.8 }}>{item.scheme || 'K'} SCH</span>
                        <span style={{ fontSize: '0.82rem', fontWeight: 800 }}>{item.subjectCode}</span>
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <h3 style={{ fontSize: '1.02rem', fontWeight: 800, color: 'var(--navy)', lineHeight: 1.3 }}>{item.subjectName}</h3>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.35rem' }}>
                          <span className="badge badge-blue">{item.scheme || 'K'} Scheme</span>
                          <span className={`badge ${pdfFiles.length > 0 ? 'badge-success' : 'badge-warning'}`}>
                            {pdfFiles.length > 0 ? `${pdfFiles.length} PDF${pdfFiles.length > 1 ? 's' : ''} ready` : 'Pending upload'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                      {pdfFiles.map((f, i) => {
                        const dlHref = dlUrlFn(f.url);
                        return (
                          <div key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, padding: '0.35rem 0.5rem' }}>
                            <FileText size={15} style={{ color: 'var(--blue)' }} />
                            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--navy)', marginRight: '0.25rem' }}>
                              PDF {i + 1}
                            </span>
                            <button type="button" onClick={() => openPdf(item, f, i)} className="btn btn-primary btn-sm">
                              <Eye size={13} /> View
                            </button>
                            {dlHref && (
                              <a href={dlHref} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" aria-label={`Download Manual PDF ${i + 1}`}>
                                <Download size={13} />
                              </a>
                            )}
                          </div>
                        );
                      })}
                      {isAdmin && (
                        <>
                          <button type="button" onClick={() => openEdit(item)} className="btn btn-warning btn-sm" aria-label="Edit subject">
                            <Pencil size={14} />
                          </button>
                          <button type="button" onClick={() => setConfirmDelId(item.id)} className="btn btn-danger btn-sm" aria-label="Delete subject">
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
