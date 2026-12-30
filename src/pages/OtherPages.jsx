import { useState, useEffect, useMemo } from 'react';
import {
  db,
  auth,
  fbAdd,
  fbAddNotification,
  fbDelNotification,
  fbLoadMessages,
  fbMarkMessageStatus,
} from '../firebase.js';
import { collection, addDoc } from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { MODEL_ANSWER_BRANCHES, SEMS } from '../constants.js';
import { toast } from '../toast.jsx';
import { PageHeader, EmptyState, ConfirmModal } from '../components/UI.jsx';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  HelpCircle,
  Info,
  Lock,
  Mail,
  Megaphone,
  Plus,
  Search,
  Send,
  Shield,
  Trash2,
  X,
} from '../components/Icons.jsx';

/* ══════════════════ CONTACT PAGE ══════════════════ */
export function ContactPage({ nav }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) next.name = 'Please enter your name (at least 2 characters).';
    if (!form.email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please enter a detailed message (at least 10 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (key, val) => {
    setForm(prev => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: '' }));
    if (submitError) setSubmitError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setBusy(true);
    setSubmitError('');
    try {
      await addDoc(collection(db, 'contactMessages'), {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        ts: Date.now(),
        status: 'new',
      });
      setSent(true);
      toast('Message sent successfully', 's');
    } catch (err) {
      const msg = err?.message || 'Unable to send message right now.';
      setSubmitError(msg);
      toast(msg, 'e');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-wrap-sm">
      <PageHeader
        tag="SUPPORT & INQUIRIES"
        title="Contact & Student Support"
        subtitle="Questions about study resources, missing model answer papers, or broken PDF links? Reach out using the form below."
      />

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card card-padded">
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '0.5rem' }}>
              How We Can Help
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1rem' }}>
              Messages submitted here are delivered directly to the portal administrators. Use this form to request subject papers, report incorrect PDF links, or ask portal questions.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {[
                ['Missing Study Papers', 'Include branch code, semester, subject name, and subject code.'],
                ['Broken or Incorrect Links', 'Mention the page name (Model Answers, Manuals, or Syllabus) and subject code.'],
                ['Official Board Queries', 'For official exam forms, hall tickets, or marksheet corrections, contact your institute or msbte.ac.in.'],
              ].map(([title, desc]) => (
                <div key={title} style={{ padding: '0.75rem 0.875rem', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--bg)' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--navy)' }}>{title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>{desc}</div>
                </div>
              ))}
            </div>
          </div>

          {nav && (
            <div className="card card-padded">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.625rem' }}>
                <HelpCircle size={17} style={{ color: 'var(--blue)' }} />
                <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--navy)' }}>Quick Portal Links</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button type="button" onClick={() => nav('browse')} className="btn btn-outline btn-sm">Browse Papers</button>
                <button type="button" onClick={() => nav('results')} className="btn btn-outline btn-sm">Results Guide</button>
                <button type="button" onClick={() => nav('privacy')} className="btn btn-outline btn-sm">Privacy Policy</button>
              </div>
            </div>
          )}
        </div>

        <div className="card card-padded">
          {sent ? (
            <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--success-bg)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                <CheckCircle2 size={28} />
              </div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '0.5rem' }}>
                Message Sent
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                Thank you for contacting MSBTE Study Portal. Your message has been recorded for review.
              </p>
              <div style={{ display: 'flex', gap: '0.625rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }); }}
                  className="btn btn-primary btn-sm"
                >
                  Send Another Message
                </button>
                {nav && (
                  <button type="button" onClick={() => nav('home')} className="btn btn-outline btn-sm">
                    Back to Home
                  </button>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '0.25rem' }}>
                Send a Message
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                Fields marked with * are required.
              </p>

              {submitError && (
                <div style={{ background: 'var(--error-bg)', border: '1px solid var(--error-border)', color: 'var(--error)', borderRadius: 10, padding: '0.75rem 0.875rem', fontSize: '0.84rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertCircle size={16} />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="grid-2" style={{ gap: '0.875rem' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="contact-name">Full Name <span className="req">*</span></label>
                  <input
                    id="contact-name"
                    className={`form-input${errors.name ? ' is-invalid' : ''}`}
                    value={form.name}
                    onChange={e => handleChange('name', e.target.value)}
                    placeholder="Enter your name"
                    aria-invalid={!!errors.name}
                  />
                  {errors.name && <div className="form-error"><AlertCircle size={13} /> {errors.name}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="contact-email">Email Address <span className="req">*</span></label>
                  <input
                    id="contact-email"
                    type="email"
                    className={`form-input${errors.email ? ' is-invalid' : ''}`}
                    value={form.email}
                    onChange={e => handleChange('email', e.target.value)}
                    placeholder="you@example.com"
                    aria-invalid={!!errors.email}
                  />
                  {errors.email && <div className="form-error"><AlertCircle size={13} /> {errors.email}</div>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-subject">Subject</label>
                <input
                  id="contact-subject"
                  className="form-input"
                  value={form.subject}
                  onChange={e => handleChange('subject', e.target.value)}
                  placeholder="e.g. Request CO Sem 4 Model Answer"
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" htmlFor="contact-message">Message <span className="req">*</span></label>
                <textarea
                  id="contact-message"
                  className={`form-textarea${errors.message ? ' is-invalid' : ''}`}
                  value={form.message}
                  onChange={e => handleChange('message', e.target.value)}
                  placeholder="Describe your question, subject code, or feedback..."
                  rows={5}
                  style={{ resize: 'vertical' }}
                  aria-invalid={!!errors.message}
                />
                {errors.message && <div className="form-error"><AlertCircle size={13} /> {errors.message}</div>}
              </div>

              <button type="submit" disabled={busy} className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                <Send size={16} />
                <span>{busy ? 'Sending Message...' : 'Send Message'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════ LOGIN PAGE ══════════════════ */
function friendlyAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Incorrect email or password. Please verify your admin credentials.';
  }
  if (code === 'auth/invalid-email') return 'Please enter a valid email address.';
  if (code === 'auth/too-many-requests') return 'Too many failed attempts. Please wait briefly and try again.';
  return err?.message || 'Sign-in failed. Please try again.';
}

export function LoginPage({ onLogin }) {
  const [em, setEm] = useState('');
  const [pw, setPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);

  const go = async (e) => {
    e.preventDefault();
    const next = {};
    if (!em.trim()) next.em = 'Email is required.';
    if (!pw) next.pw = 'Password is required.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    setAuthError('');
    try {
      const r = await signInWithEmailAndPassword(auth, em.trim(), pw);
      onLogin(r.user);
      toast('Signed in to Admin Panel', 's');
    } catch (err) {
      const msg = friendlyAuthError(err);
      setAuthError(msg);
      toast(msg, 'e');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: '72vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem var(--pad)' }}>
      <div className="card" style={{ width: '100%', maxWidth: 440, overflow: 'hidden', boxShadow: 'var(--sh-lg)' }}>
        <div style={{ background: 'linear-gradient(135deg, var(--navy-dark), var(--navy))', color: '#fff', padding: '1.5rem 1.75rem' }}>
          <div style={{ width: 42, height: 42, borderRadius: 11, background: 'rgba(6, 182, 212, 0.2)', color: '#67E8F9', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.875rem' }}>
            <Lock size={20} />
          </div>
          <h1 style={{ fontSize: '1.375rem', fontWeight: 800 }}>Admin Portal Sign In</h1>
          <p style={{ fontSize: '0.84rem', color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>
            Manage papers, manuals, syllabus entries, and announcements.
          </p>
        </div>

        <form onSubmit={go} style={{ padding: '1.5rem 1.75rem' }} noValidate>
          {authError && (
            <div style={{ background: 'var(--error-bg)', border: '1px solid var(--error-border)', color: 'var(--error)', borderRadius: 10, padding: '0.75rem 0.875rem', fontSize: '0.82rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={16} />
              <span>{authError}</span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email Address <span className="req">*</span></label>
            <input
              id="login-email"
              className={`form-input${errors.em ? ' is-invalid' : ''}`}
              type="email"
              value={em}
              onChange={e => { setEm(e.target.value); setErrors(prev => ({ ...prev, em: '' })); }}
              placeholder="admin@example.com"
              autoComplete="email"
            />
            {errors.em && <div className="form-error"><AlertCircle size={13} /> {errors.em}</div>}
          </div>

          <div className="form-group" style={{ marginBottom: '1.25rem' }}>
            <label className="form-label" htmlFor="login-pw">Password <span className="req">*</span></label>
            <div style={{ position: 'relative' }}>
              <input
                id="login-pw"
                className={`form-input${errors.pw ? ' is-invalid' : ''}`}
                style={{ paddingRight: '2.75rem' }}
                type={showPw ? 'text' : 'password'}
                value={pw}
                onChange={e => { setPw(e.target.value); setErrors(prev => ({ ...prev, pw: '' })); }}
                placeholder="Enter password"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPw(v => !v)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
                style={{ position: 'absolute', right: '0.625rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: 4, display: 'flex', alignItems: 'center' }}
              >
                {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.pw && <div className="form-error"><AlertCircle size={13} /> {errors.pw}</div>}
          </div>

          <button type="submit" disabled={busy} className="btn btn-primary btn-lg" style={{ width: '100%' }}>
            {busy ? 'Signing in...' : 'Sign In'}
          </button>

          <p style={{ marginTop: '1rem', fontSize: '0.78rem', color: 'var(--text-secondary)', textAlign: 'center', lineHeight: 1.5 }}>
            Students do not need an account to browse or download any study materials.
          </p>
        </form>
      </div>
    </div>
  );
}

/* ══════════════════ ADMIN PANEL ══════════════════ */
export function AdminPanel({ papers, notifications = [], onAdd, onDel, onAddNotif, onDelNotif, nav }) {
  const [tab, setTab] = useState('add');
  const [f, setF] = useState({ branch: 'AU', sem: 1, subject: '', code: '', pdfUrl: '', dlUrl: '', year: '2025', scheme: 'K', paperType: 'Model Answer', season: 'Winter' });
  const [busy, setBusy] = useState(false);

  const [paperSearch, setPaperSearch] = useState('');
  const [confirmPaperId, setConfirmPaperId] = useState(null);

  const [nf, setNf] = useState({ title: '', message: '', category: 'Announcement', branch: '', important: false, linkUrl: '' });
  const [nBusy, setNBusy] = useState(false);

  const [messages, setMessages] = useState([]);
  const [msgLoading, setMsgLoading] = useState(false);

  useEffect(() => {
    if (tab === 'messages') {
      setMsgLoading(true);
      fbLoadMessages()
        .then(setMessages)
        .catch(err => toast(err?.message || 'Failed to load messages', 'e'))
        .finally(() => setMsgLoading(false));
    }
  }, [tab]);

  const submitPaper = async (e) => {
    e.preventDefault();
    if (!f.subject.trim() || !f.pdfUrl.trim()) {
      toast('Subject Name and PDF URL are required', 'e');
      return;
    }
    setBusy(true);
    try {
      const p = await fbAdd({
        ...f,
        subject: f.subject.trim(),
        code: f.code.trim(),
        pdfUrl: f.pdfUrl.trim(),
        dlUrl: f.dlUrl.trim(),
      });
      onAdd(p);
      toast('Paper added to catalog', 's');
      setF(prev => ({ ...prev, subject: '', code: '', pdfUrl: '', dlUrl: '' }));
    } catch (err) {
      toast(err.message, 'e');
    } finally {
      setBusy(false);
    }
  };

  const submitNotification = async (e) => {
    e.preventDefault();
    if (!nf.title.trim() || !nf.message.trim()) {
      toast('Title and announcement message are required', 'e');
      return;
    }
    setNBusy(true);
    try {
      const created = await fbAddNotification({
        title: nf.title.trim(),
        message: nf.message.trim(),
        category: nf.category,
        branch: nf.branch.trim(),
        important: !!nf.important,
        linkUrl: nf.linkUrl.trim(),
      });
      if (onAddNotif) onAddNotif(created);
      toast('Announcement published', 's');
      setNf({ title: '', message: '', category: 'Announcement', branch: '', important: false, linkUrl: '' });
    } catch (err) {
      toast(err?.message || 'Failed to publish announcement (check Firestore rules)', 'e');
    } finally {
      setNBusy(false);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await fbDelNotification(id);
      if (onDelNotif) onDelNotif(id);
      toast('Announcement deleted', 'i');
    } catch (err) {
      toast(err?.message || 'Failed to delete announcement', 'e');
    }
  };

  const toggleMessageStatus = async (msg) => {
    const nextStatus = msg.status === 'new' ? 'read' : 'new';
    try {
      await fbMarkMessageStatus(msg.id, nextStatus);
      setMessages(prev => prev.map(m => (m.id === msg.id ? { ...m, status: nextStatus } : m)));
      toast(`Marked as ${nextStatus}`, 'i');
    } catch (err) {
      toast(err?.message || 'Failed to update message status', 'e');
    }
  };

  const filteredPapers = useMemo(() => {
    if (!paperSearch.trim()) return papers;
    const q = paperSearch.toLowerCase();
    return papers.filter(p =>
      `${p.subject || ''} ${p.code || ''} ${p.branch || ''} ${p.year || ''}`.toLowerCase().includes(q)
    );
  }, [papers, paperSearch]);

  const unreadCount = messages.filter(m => m.status === 'new').length;

  return (
    <div className="page-wrap">
      <ConfirmModal
        open={!!confirmPaperId}
        title="Delete Paper?"
        message="This will permanently delete the paper record from Firestore."
        confirmLabel="Delete"
        onCancel={() => setConfirmPaperId(null)}
        onConfirm={() => {
          onDel(confirmPaperId);
          setConfirmPaperId(null);
        }}
      />

      <PageHeader
        tag="PORTAL ADMINISTRATION"
        badge="Authenticated"
        title="Admin Content Workspace"
        subtitle="Add and manage model answer papers, announcements, syllabus entries, manual PDFs, and student support messages."
      />

      {/* Real KPI Cards */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        {[
          { label: 'Catalog Papers', value: papers.length, icon: FileText },
          { label: 'Branches Supported', value: MODEL_ANSWER_BRANCHES.length, icon: FolderOpen },
          { label: 'Published Notices', value: notifications.length, icon: Megaphone },
          { label: 'Support Messages', value: messages.length || 'Load tab', icon: Mail },
        ].map(stat => {
          const IconComp = stat.icon;
          return (
            <div key={stat.label} className="card card-padded" style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
              <div style={{ width: 42, height: 42, borderRadius: 11, background: 'var(--blue-soft)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <IconComp size={20} />
              </div>
              <div>
                <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{stat.label}</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--navy)', fontFamily: "'Manrope', sans-serif" }}>{stat.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[
          ['add', 'Add Paper'],
          ['list', `All Papers (${papers.length})`],
          ['notifications', `Announcements (${notifications.length})`],
          ['syllabus', 'Syllabi'],
          ['manualpdf', 'Manual PDFs'],
          ['messages', unreadCount > 0 ? `Messages (${unreadCount} new)` : 'Messages'],
        ].map(([t, l]) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`btn btn-sm ${tab === t ? 'btn-navy' : 'btn-outline'}`}
          >
            {l}
          </button>
        ))}
      </div>

      {tab === 'add' && (
        <form onSubmit={submitPaper} className="card card-padded" style={{ maxWidth: 720 }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '1.25rem' }}>Add New Paper</h2>
          <div className="grid-3" style={{ gap: '0.875rem', marginBottom: '1rem' }}>
            {[
              ['Branch', 'branch', MODEL_ANSWER_BRANCHES.map(b => b.code)],
              ['Semester', 'sem', SEMS],
              ['Year', 'year', ['2026', '2025', '2024', '2023', '2022', '2021']],
              ['Scheme', 'scheme', ['K', 'I', 'J', 'G']],
              ['Paper Type', 'paperType', ['Model Answer', 'Question Paper', 'Solving Paper']],
              ['Season', 'season', ['Winter', 'Summer']],
            ].map(([lbl, key, opts]) => (
              <div key={key}>
                <label className="form-label" htmlFor={`add-${key}`}>{lbl}</label>
                <select
                  id={`add-${key}`}
                  className="form-select"
                  value={f[key]}
                  onChange={e => setF({ ...f, [key]: key === 'sem' ? Number(e.target.value) : e.target.value })}
                >
                  {opts.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>

          <div className="grid-2" style={{ gap: '0.875rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="add-subject">Subject Name <span className="req">*</span></label>
              <input id="add-subject" className="form-input" value={f.subject} onChange={e => setF({ ...f, subject: e.target.value })} placeholder="e.g. Operating Systems" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="add-code">Subject Code</label>
              <input id="add-code" className="form-input" value={f.code} onChange={e => setF({ ...f, code: e.target.value })} placeholder="e.g. 22516" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="add-pdf">PDF URL <span className="req">*</span></label>
            <input id="add-pdf" className="form-input" value={f.pdfUrl} onChange={e => setF({ ...f, pdfUrl: e.target.value })} placeholder="https://drive.google.com/file/d/.../view" />
          </div>

          <div className="form-group" style={{ marginBottom: '1.25rem' }}>
            <label className="form-label" htmlFor="add-dl">Download URL (optional)</label>
            <input id="add-dl" className="form-input" value={f.dlUrl} onChange={e => setF({ ...f, dlUrl: e.target.value })} placeholder="Optional direct download link" />
          </div>

          <button type="submit" disabled={busy} className="btn btn-primary btn-lg">
            <Plus size={17} />
            <span>{busy ? 'Adding Paper...' : 'Add Paper to Repository'}</span>
          </button>
        </form>
      )}

      {tab === 'list' && (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div className="search-wrap" style={{ flex: '1 1 260px', maxWidth: 420 }}>
              <span className="search-icon"><Search size={16} /></span>
              <input
                className="search-input"
                style={{ paddingTop: '0.52rem', paddingBottom: '0.52rem' }}
                value={paperSearch}
                onChange={e => setPaperSearch(e.target.value)}
                placeholder="Search papers by subject, code, branch, year..."
              />
              {paperSearch && (
                <button type="button" className="search-clear" onClick={() => setPaperSearch('')} aria-label="Clear search">
                  <X size={12} />
                </button>
              )}
            </div>
            <span className="badge badge-blue">{filteredPapers.length} shown</span>
          </div>

          <div className="tbl-wrap" style={{ border: 'none', borderRadius: 0 }}>
            <table className="tbl">
              <thead>
                <tr>
                  <th>Branch</th>
                  <th>Sem</th>
                  <th>Subject</th>
                  <th>Code</th>
                  <th>Year</th>
                  <th>Type</th>
                  <th>Season</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredPapers.map(p => (
                  <tr key={p.id}>
                    <td><span className="badge badge-navy">{p.branch}</span></td>
                    <td>{p.sem}</td>
                    <td style={{ maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 600 }}>{p.subject}</td>
                    <td>{p.code || '—'}</td>
                    <td>{p.year}</td>
                    <td><span className="badge badge-slate">{p.paperType || 'Model Answer'}</span></td>
                    <td>{p.season || '—'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" onClick={() => setConfirmPaperId(p.id)} className="btn btn-danger btn-sm" aria-label={`Delete ${p.subject}`}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <form onSubmit={submitNotification} className="card card-padded">
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '1rem' }}>
              Publish Portal Announcement
            </h2>
            <div className="form-group">
              <label className="form-label" htmlFor="notif-title">Title <span className="req">*</span></label>
              <input id="notif-title" className="form-input" value={nf.title} onChange={e => setNf({ ...nf, title: e.target.value })} placeholder="e.g. Summer K-Scheme Question Papers Added" />
            </div>
            <div className="grid-2" style={{ gap: '0.75rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="notif-cat">Category</label>
                <select id="notif-cat" className="form-select" value={nf.category} onChange={e => setNf({ ...nf, category: e.target.value })}>
                  {['Announcement', 'Exam Update', 'Study Resource', 'Maintenance'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="notif-branch">Branch (optional)</label>
                <input id="notif-branch" className="form-input" value={nf.branch} onChange={e => setNf({ ...nf, branch: e.target.value })} placeholder="e.g. CO, ME" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="notif-msg">Details <span className="req">*</span></label>
              <textarea id="notif-msg" className="form-textarea" rows={4} value={nf.message} onChange={e => setNf({ ...nf, message: e.target.value })} placeholder="Write clear announcement details..." />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="notif-link">External Link (optional)</label>
              <input id="notif-link" className="form-input" value={nf.linkUrl} onChange={e => setNf({ ...nf, linkUrl: e.target.value })} placeholder="https://msbte.ac.in" />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem', fontWeight: 600, color: 'var(--navy)', marginBottom: '1rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={nf.important} onChange={e => setNf({ ...nf, important: e.target.checked })} style={{ width: 16, height: 16 }} />
              <span>Mark as Important Notice</span>
            </label>
            <button type="submit" disabled={nBusy} className="btn btn-primary" style={{ width: '100%' }}>
              <Megaphone size={15} /> {nBusy ? 'Publishing...' : 'Publish Announcement'}
            </button>
          </form>

          <div className="card card-padded">
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '1rem' }}>
              Active Announcements
            </h2>
            {notifications.length === 0 ? (
              <EmptyState icon={Bell} title="No announcements published" description="Announcements you create will appear here and in the Notifications center." />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {notifications.map(n => (
                  <div key={n.id} style={{ padding: '0.875rem', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg)', display: 'flex', justifyContent: 'space-between', gap: '0.75rem' }}>
                    <div>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                        <span className={`badge ${n.important ? 'badge-warning' : 'badge-blue'}`}>{n.category || 'Announcement'}</span>
                        {n.branch && <span className="badge badge-slate">{n.branch}</span>}
                      </div>
                      <div style={{ fontWeight: 700, color: 'var(--navy)', fontSize: '0.92rem' }}>{n.title}</div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 }}>{n.message}</p>
                    </div>
                    <button type="button" onClick={() => deleteNotification(n.id)} className="btn btn-danger btn-sm" style={{ alignSelf: 'flex-start' }} aria-label="Delete announcement">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'syllabus' && (
        <div className="card card-padded" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy)' }}>Manage Syllabus Entries</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: 2 }}>
              Inline add, edit, and delete controls are active directly inside the K-Scheme Syllabus section while signed in.
            </p>
          </div>
          {nav && (
            <button type="button" onClick={() => nav('syllabus')} className="btn btn-primary btn-sm">
              <ClipboardList size={15} /> Open Syllabus Section
            </button>
          )}
        </div>
      )}

      {tab === 'manualpdf' && (
        <div className="card card-padded" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy)' }}>Manage Manual PDFs &amp; Practical Manuals</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: 2 }}>
              While signed in, admin editing controls appear automatically on both the Practical Manuals and Manual PDFs pages.
            </p>
          </div>
          {nav && (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button type="button" onClick={() => nav('manual')} className="btn btn-outline btn-sm">
                <BookOpen size={15} /> Practical Manuals
              </button>
              <button type="button" onClick={() => nav('manualpdf')} className="btn btn-primary btn-sm">
                <Download size={15} /> Manual PDFs
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'messages' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          {msgLoading ? (
            <div className="card card-padded" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>Loading messages...</div>
          ) : messages.length === 0 ? (
            <EmptyState icon={Mail} title="No support messages yet" description="Messages submitted via the Contact page will appear here." />
          ) : (
            messages.map(m => (
              <div key={m.id} className="card card-padded" style={{ borderLeft: m.status === 'new' ? '4px solid var(--blue)' : '4px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 800, color: 'var(--navy)' }}>{m.name}</span>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>({m.email})</span>
                      <span className={`badge ${m.status === 'new' ? 'badge-blue' : 'badge-slate'}`}>
                        {m.status === 'new' ? 'New' : 'Read'}
                      </span>
                    </div>
                    {m.subject && <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text)', marginTop: 3 }}>Subject: {m.subject}</div>}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      {m.ts ? new Date(m.ts).toLocaleDateString('en-IN') : ''}
                    </span>
                    <button type="button" onClick={() => toggleMessageStatus(m)} className="btn btn-outline btn-sm">
                      {m.status === 'new' ? 'Mark Read' : 'Mark New'}
                    </button>
                  </div>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>{m.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

/* ══════════════════ PRIVACY PAGE ══════════════════ */
export function PrivacyPage({ nav }) {
  const sections = [
    ['Information We Collect', 'We do not collect personal registration data from students. Browsing and downloading study materials on this portal requires no account creation or login.'],
    ['How Contact Messages Are Used', 'Messages submitted voluntarily through the Contact form are stored in our database solely to respond to student queries and material requests. We do not sell or distribute user details to third parties.'],
    ['Cookies & Local Preferences', 'This portal does not use advertising or cross-site tracking cookies. Optional workspace preferences (branch, semester, and local recent views) stay in your browser localStorage, while Firebase Authentication uses essential session tokens solely for administrators.'],
    ['Third-Party Services', 'PDF previews and downloads may link to publicly accessible Google Drive resources, and Firebase Firestore hosts the portal catalog. External links to msbte.ac.in and result.msbte.ac.in are governed by their respective policies.'],
    ['Educational Purpose Disclaimer', 'MSBTE Study Portal is an independent educational resource hub for diploma students and is not an official MSBTE government website.'],
  ];

  return (
    <div className="page-wrap-sm">
      <PageHeader
        tag="LEGAL & TRANSPARENCY"
        title="Privacy Policy"
        subtitle="Last updated: December 2026 · Clear practices for student privacy and zero tracking."
      />
      <div className="card card-padded">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {sections.map(([title, text]) => (
            <div key={title} style={{ paddingBottom: '1.125rem', borderBottom: '1px solid var(--border-soft)' }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Shield size={17} style={{ color: 'var(--blue)' }} />
                <span>{title}</span>
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>{text}</p>
            </div>
          ))}
        </div>
        <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => nav('home')} className="btn btn-primary btn-sm">Return Home</button>
          <button type="button" onClick={() => nav('contact')} className="btn btn-outline btn-sm">Contact Us</button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════ ABOUT PAGE ══════════════════ */
export function AboutPage({ papers = [], nav }) {
  const [activeWhy, setActiveWhy] = useState(0);

  const whyItems = [
    {
      title: 'Learn Anywhere, Anytime',
      desc: 'Access organized study resources from desktop, tablet, or smartphone browsers with responsive layouts and built-in PDF viewing.',
    },
    {
      title: '100% Free & Open Access',
      desc: 'No subscription fees or mandatory student signups. Every model answer paper, practical manual, and syllabus PDF is openly accessible.',
    },
    {
      title: 'K-Scheme & Multi-Scheme Support',
      desc: 'Structured around MSBTE K-Scheme practical manuals and syllabi alongside I, J, and G scheme reference archives.',
    },
    {
      title: 'Multiple Diploma Branches Covered',
      desc: 'Dedicated coverage for Computer, Civil, Mechanical, Electrical, Electronics & Telecommunication, Automobile, and Chemical Engineering.',
    },
  ];

  return (
    <div className="page-wrap">
      <PageHeader
        tag="ABOUT MSBTE STUDY PORTAL"
        title="Committed to Accessible Diploma Education"
        subtitle="An independent student-centric platform built to help MSBTE diploma students quickly locate model answer papers, practical manuals, and syllabus documents."
      />

      {/* Intro + Live Metrics */}
      <div className="grid-2" style={{ marginBottom: '2rem', alignItems: 'stretch' }}>
        <div className="card card-padded" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.25rem' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '0.625rem' }}>
              Why This Portal Exists
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', lineHeight: 1.7 }}>
              MSBTE Study Portal helps diploma engineering students who spend valuable study hours searching across fragmented sources for model answer keys, practical manual solutions, and semester-wise syllabus PDFs. Everything is structured cleanly by branch, semester, and subject code.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => nav('browse')} className="btn btn-primary">
              Browse Papers <ArrowRight size={16} />
            </button>
            <button type="button" onClick={() => nav('contact')} className="btn btn-outline">
              Contact Support
            </button>
          </div>
        </div>

        <div className="grid-2" style={{ gap: '0.875rem' }}>
          {[
            { value: papers.length, label: 'Indexed Papers' },
            { value: MODEL_ANSWER_BRANCHES.length, label: 'Diploma Branches' },
            { value: SEMS.length, label: 'Semesters' },
            { value: 'Free', label: 'Open Student Access' },
          ].map(stat => (
            <div key={stat.label} className="card card-padded" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ fontFamily: "'Manrope', sans-serif", fontWeight: 800, fontSize: '1.75rem', color: 'var(--blue)' }}>{stat.value}</div>
              <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)', marginTop: 4 }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* What We Offer */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '1rem' }}>Core Academic Offerings</h2>
        <div className="grid-4">
          {[
            { icon: FolderOpen, title: 'Model Answer Papers', desc: 'Year-wise and semester-wise model answer papers for exam preparation.', route: 'browse' },
            { icon: BookOpen, title: 'Practical Manuals', desc: 'Experiment-by-experiment K-Scheme manual solutions for lab readiness.', route: 'manual' },
            { icon: ClipboardList, title: 'Updated Syllabus', desc: 'Subject codes and curriculum PDFs organized across all six semesters.', route: 'syllabus' },
            { icon: Download, title: 'Downloadable PDFs', desc: 'Save manuals and past papers offline on mobile or desktop.', route: 'manualpdf' },
          ].map(item => {
            const IconComp = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={() => nav(item.route)}
                className="card card-padded card-hover"
                style={{ textAlign: 'left', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}
              >
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--blue-soft)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <IconComp size={21} />
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy)' }}>{item.title}</h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{item.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Why Choose Us Accordion */}
      <div className="card card-padded">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          <Info size={19} style={{ color: 'var(--blue)' }} />
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy)' }}>Key Portal Principles</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
          {whyItems.map((item, i) => {
            const open = activeWhy === i;
            return (
              <div
                key={item.title}
                style={{ border: `1.5px solid ${open ? 'var(--blue)' : 'var(--border)'}`, borderRadius: 12, background: open ? 'var(--blue-soft)' : 'var(--bg)', overflow: 'hidden' }}
              >
                <button
                  type="button"
                  onClick={() => setActiveWhy(open ? -1 : i)}
                  style={{ width: '100%', padding: '0.95rem 1.125rem', background: 'none', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', cursor: 'pointer', textAlign: 'left' }}
                >
                  <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy)' }}>{item.title}</span>
                  <Plus size={17} style={{ color: 'var(--blue)', transform: open ? 'rotate(45deg)' : 'none', transition: 'transform 0.15s' }} />
                </button>
                {open && (
                  <div style={{ padding: '0 1.125rem 1rem', fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {item.desc}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
