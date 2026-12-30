import { useState, useEffect } from 'react';
import { SYLLABUS_BRANCHES, SEMS, dlUrlFn } from '../constants.js';
import { fbLoadSyl, fbAddSyl, fbDelSyl, fbUpdateSyl } from '../firebase.js';
import { toast } from '../toast.jsx';
import { recordActivity } from '../utils/activity.js';
import PdfModal from '../components/PdfModal.jsx';
import { PageHeader, CardSkeleton, EmptyState, ConfirmModal } from '../components/UI.jsx';
import { BranchIcon, ClipboardList, Download, Eye, Pencil, Plus, Search, Trash2, X } from '../components/Icons.jsx';

export default function SyllabusPage({ isAdmin, initialBranch = null }) {
  const [selB, setSelB] = useState(initialBranch);
  const [searchQ, setSearchQ] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [allData, setAllData] = useState({});
  const [loadingAll, setLoadingAll] = useState(false);
  const [pdfView, setPdfView] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [addSem, setAddSem] = useState(1);
  const [af, setAf] = useState({ subjectName: '', subjectCode: '', scheme: 'K', pdfUrl: '', dlUrl: '' });
  const [aBusy, setABusy] = useState(false);
  const [confirmDelItem, setConfirmDelItem] = useState(null);

  const b = selB ? SYLLABUS_BRANCHES.find(x => x.code === selB) : null;

  useEffect(() => {
    if (!selB) {
      setAllData({});
      return;
    }
    setLoadingAll(true);
    Promise.all(SEMS.map(s => fbLoadSyl(selB, s).then(list => ({ s, list }))))
      .then(results => {
        const d = {};
        results.forEach(({ s, list }) => { d[s] = list; });
        setAllData(d);
      })
      .catch(err => toast(err?.message || 'Failed to load syllabus', 'e'))
      .finally(() => setLoadingAll(false));
  }, [selB]);

  const reloadSem = async (s) => {
    const list = await fbLoadSyl(selB, s);
    setAllData(p => ({ ...p, [s]: list }));
  };

  const openAdd = (sem) => {
    setAf({ subjectName: '', subjectCode: '', scheme: 'K', pdfUrl: '', dlUrl: '' });
    setAddSem(sem);
    setEditItem(null);
    setShowAdd(true);
  };

  const openEdit = (item) => {
    setAf({
      subjectName: item.subjectName || '',
      subjectCode: item.subjectCode || '',
      scheme: item.scheme || 'K',
      pdfUrl: item.pdfUrl || '',
      dlUrl: item.dlUrl || '',
    });
    setEditItem(item);
    setAddSem(item.sem);
    setShowAdd(true);
  };

  const saveSubject = async () => {
    if (!af.subjectName.trim() || !af.subjectCode.trim()) {
      toast('Subject name and code are required', 'e');
      return;
    }
    setABusy(true);
    try {
      if (editItem) {
        await fbUpdateSyl(editItem.id, { ...af, branch: selB, sem: editItem.sem });
        await reloadSem(editItem.sem);
        toast('Syllabus updated', 's');
      } else {
        await fbAddSyl({ ...af, branch: selB, sem: addSem });
        await reloadSem(addSem);
        toast('Syllabus added', 's');
      }
      setShowAdd(false);
      setEditItem(null);
    } catch (e) {
      toast(e.message, 'e');
    } finally {
      setABusy(false);
    }
  };

  const delSubject = async (item) => {
    try {
      await fbDelSyl(item.id);
      await reloadSem(item.sem);
      toast('Syllabus entry deleted', 'i');
    } catch (e) {
      toast(e.message, 'e');
    } finally {
      setConfirmDelItem(null);
    }
  };

  const openSyllabusPdf = (item, s) => {
    setPdfView({
      title: `${item.subjectName} (${item.subjectCode})`,
      pdfUrl: item.pdfUrl,
      dlUrl: item.dlUrl,
      branch: selB,
      sem: s,
      code: item.subjectCode,
    });
    recordActivity({
      key: `syl_${item.id}`,
      type: 'Syllabus',
      title: item.subjectName,
      subtitle: `${selB} · Sem ${s} · ${item.subjectCode}`,
      branch: selB,
      sem: s,
      route: 'syllabus',
    });
  };

  const filteredBranches = SYLLABUS_BRANCHES.filter(br =>
    br.name.toLowerCase().includes(searchQ.toLowerCase()) ||
    br.code.toLowerCase().includes(searchQ.toLowerCase())
  );

  return (
    <div className="page-wrap-sm">
      {pdfView && <PdfModal paper={pdfView} onClose={() => setPdfView(null)} />}

      <ConfirmModal
        open={!!confirmDelItem}
        title="Delete Syllabus Entry?"
        message={`Remove ${confirmDelItem?.subjectName || 'this subject'} from Semester ${confirmDelItem?.sem}?`}
        confirmLabel="Delete"
        onCancel={() => setConfirmDelItem(null)}
        onConfirm={() => delSubject(confirmDelItem)}
      />

      {showAdd && (
        <div className="overlay" onClick={() => setShowAdd(false)} role="dialog" aria-modal="true">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-hd">
              <div>
                <div style={{ fontWeight: 800, fontSize: '1rem' }}>{editItem ? 'Edit Syllabus Subject' : 'Add Syllabus Subject'}</div>
                <div style={{ opacity: 0.72, fontSize: '0.75rem', marginTop: 2 }}>{b?.name} · Semester {addSem}</div>
              </div>
              <button type="button" onClick={() => setShowAdd(false)} aria-label="Close modal" style={{ background: 'rgba(255,255,255,0.14)', border: 'none', color: '#fff', width: 32, height: 32, borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={17} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div>
                <label className="form-label">Subject Name <span className="req">*</span></label>
                <input className="form-input" value={af.subjectName} onChange={e => setAf({ ...af, subjectName: e.target.value })} placeholder="e.g. Data Structures Using C" />
              </div>
              <div className="grid-2" style={{ gap: '0.875rem' }}>
                <div>
                  <label className="form-label">Subject Code <span className="req">*</span></label>
                  <input className="form-input" value={af.subjectCode} onChange={e => setAf({ ...af, subjectCode: e.target.value })} placeholder="e.g. 22317" />
                </div>
                <div>
                  <label className="form-label">Scheme</label>
                  <select className="form-select" value={af.scheme} onChange={e => setAf({ ...af, scheme: e.target.value })}>
                    {['K', 'I', 'J', 'G'].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="form-label">View PDF URL</label>
                <input className="form-input" value={af.pdfUrl} onChange={e => setAf({ ...af, pdfUrl: e.target.value })} placeholder="https://drive.google.com/file/d/..." />
              </div>
              <div>
                <label className="form-label">Download PDF URL (optional)</label>
                <input className="form-input" value={af.dlUrl} onChange={e => setAf({ ...af, dlUrl: e.target.value })} placeholder="https://drive.google.com/uc?export=download&id=..." />
              </div>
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
        tag="MSBTE K-SCHEME CURRICULUM"
        title="Syllabus Directory"
        subtitle="Select your branch to inspect subject codes and download syllabus PDFs across Semesters 1 to 6."
      />

      {/* Branch Selector Card */}
      <div className="card card-padded" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy)' }}>Select Engineering Branch</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Search by name/code or pick a department directly</p>
          </div>
          {selB && (
            <button type="button" onClick={() => { setSelB(null); setAllData({}); setSubjectFilter(''); }} className="btn btn-outline btn-sm">
              Change Branch
            </button>
          )}
        </div>

        <div className="search-wrap" style={{ marginBottom: selB ? '0.875rem' : '1.125rem' }}>
          <span className="search-icon"><Search size={17} /></span>
          <input
            className="search-input"
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
            placeholder="Search branch e.g. CO, Civil, Computer..."
            aria-label="Search syllabus branch"
          />
          {searchQ && (
            <button type="button" className="search-clear" onClick={() => setSearchQ('')} aria-label="Clear branch search">
              <X size={13} />
            </button>
          )}
        </div>

        {!selB && (
          filteredBranches.length === 0 ? (
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>No matching branches found.</p>
          ) : (
            <div className="grid-branches">
              {filteredBranches.map(br => (
                <button
                  key={br.code}
                  type="button"
                  onClick={() => { setSelB(br.code); setSearchQ(''); }}
                  className="card card-hover"
                  style={{ padding: '1.15rem 0.875rem', cursor: 'pointer', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.45rem', background: 'var(--bg)' }}
                >
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--blue-soft)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <BranchIcon name={br.iconName} size={21} />
                  </div>
                  <div style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '0.95rem' }}>{br.code}</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', lineHeight: 1.35 }}>{br.name}</div>
                </button>
              ))}
            </div>
          )
        )}

        {selB && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-soft)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
              <span className="badge badge-blue">{b?.code}</span>
              <span style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '0.95rem' }}>{b?.name}</span>
            </div>
            <div className="search-wrap" style={{ minWidth: 'min(220px, 100%)', flex: '1 1 240px', maxWidth: 340 }}>
              <span className="search-icon"><Search size={15} /></span>
              <input
                className="search-input"
                style={{ paddingTop: '0.5rem', paddingBottom: '0.5rem', fontSize: '0.85rem' }}
                value={subjectFilter}
                onChange={e => setSubjectFilter(e.target.value)}
                placeholder="Filter subjects across semesters..."
              />
              {subjectFilter && (
                <button type="button" className="search-clear" onClick={() => setSubjectFilter('')} aria-label="Clear subject filter">
                  <X size={12} />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {selB && loadingAll && <CardSkeleton count={3} cols="grid-1" />}

      {selB && !loadingAll && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {SEMS.map(s => {
            const rawList = allData[s] || [];
            const list = rawList.filter(item => {
              if (!subjectFilter.trim()) return true;
              const q = subjectFilter.toLowerCase();
              return (item.subjectName || '').toLowerCase().includes(q) || (item.subjectCode || '').toLowerCase().includes(q);
            });

            return (
              <div key={s} className="card" style={{ overflow: 'hidden' }}>
                <div style={{ background: 'var(--navy)', color: '#fff', padding: '0.875rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: 34, height: 34, borderRadius: 9, background: 'rgba(6, 182, 212, 0.22)', color: '#67E8F9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                      {s}
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.975rem', fontFamily: "'Manrope', sans-serif" }}>Semester {s}</div>
                      <div style={{ fontSize: '0.74rem', color: 'rgba(255,255,255,0.68)' }}>{list.length} subject{list.length !== 1 ? 's' : ''}</div>
                    </div>
                  </div>
                  {isAdmin && (
                    <button type="button" onClick={() => openAdd(s)} className="btn btn-cyan btn-sm">
                      <Plus size={14} /> Add Subject
                    </button>
                  )}
                </div>

                {list.length === 0 ? (
                  <div style={{ padding: '1.25rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                    {isAdmin ? (
                      <button type="button" onClick={() => openAdd(s)} className="btn btn-outline btn-sm">
                        <Plus size={14} /> Add Semester {s} Subject
                      </button>
                    ) : (
                      subjectFilter ? 'No subjects match your filter in this semester.' : 'No syllabus entries uploaded for this semester yet.'
                    )}
                  </div>
                ) : (
                  <div className="tbl-wrap" style={{ border: 'none', borderRadius: 0 }}>
                    <table className="tbl">
                      <thead>
                        <tr>
                          <th style={{ width: 52 }}>Sr.</th>
                          <th>Course Title</th>
                          <th style={{ width: 120 }}>Code</th>
                          <th style={{ width: 90 }}>Scheme</th>
                          <th style={{ width: 170, textAlign: 'right' }}>Syllabus</th>
                          {isAdmin && <th style={{ width: 110, textAlign: 'center' }}>Admin</th>}
                        </tr>
                      </thead>
                      <tbody>
                        {list.map((item, i) => {
                          const dlHref = item.dlUrl || dlUrlFn(item.pdfUrl);
                          return (
                            <tr key={item.id}>
                              <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{i + 1}</td>
                              <td>
                                {item.pdfUrl ? (
                                  <button
                                    type="button"
                                    onClick={() => openSyllabusPdf(item, s)}
                                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontWeight: 700, color: 'var(--navy)', textAlign: 'left', fontSize: '0.9rem' }}
                                  >
                                    {item.subjectName}
                                  </button>
                                ) : (
                                  <span style={{ fontWeight: 700, color: 'var(--navy)' }}>{item.subjectName}</span>
                                )}
                              </td>
                              <td>
                                <span className="badge badge-blue">{item.subjectCode}</span>
                              </td>
                              <td>
                                <span className="badge badge-slate">{item.scheme || 'K'}</span>
                              </td>
                              <td style={{ textAlign: 'right' }}>
                                {item.pdfUrl ? (
                                  <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                                    <button type="button" onClick={() => openSyllabusPdf(item, s)} className="btn btn-primary btn-sm">
                                      <Eye size={14} /> View
                                    </button>
                                    {dlHref && (
                                      <a href={dlHref} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm" aria-label={`Download ${item.subjectName}`}>
                                        <Download size={14} />
                                      </a>
                                    )}
                                  </div>
                                ) : (
                                  <span style={{ color: 'var(--text-subtle)', fontSize: '0.8rem' }}>Pending</span>
                                )}
                              </td>
                              {isAdmin && (
                                <td style={{ textAlign: 'center' }}>
                                  <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                                    <button type="button" onClick={() => openEdit({ ...item, sem: s })} className="btn btn-warning btn-sm" aria-label="Edit subject">
                                      <Pencil size={13} />
                                    </button>
                                    <button type="button" onClick={() => setConfirmDelItem({ ...item, sem: s })} className="btn btn-danger btn-sm" aria-label="Delete subject">
                                      <Trash2 size={13} />
                                    </button>
                                  </div>
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!selB && (
        <EmptyState
          icon={ClipboardList}
          title="Choose a branch above to view syllabus"
          description="All six semesters and subject codes for the selected branch will load cleanly."
        />
      )}
    </div>
  );
}
