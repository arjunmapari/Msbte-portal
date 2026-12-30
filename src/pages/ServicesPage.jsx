import { useState } from 'react';
import { OFFICIAL_MSBTE_LINKS } from '../constants.js';
import { PageHeader, EmptyState } from '../components/UI.jsx';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Calendar,
  ClipboardList,
  Compass,
  Download,
  ExternalLink,
  FileCheck,
  FileText,
  FolderOpen,
  LayoutDashboard,
  Mail,
  Info,
  Search,
  X,
} from '../components/Icons.jsx';

export default function ServicesPage({ papers = [], nav }) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');

  const modelCount = papers.filter(p => !p.paperType || p.paperType === 'Model Answer').length;
  const qpCount = papers.filter(p => p.paperType === 'Question Paper').length;
  const spCount = papers.filter(p => p.paperType === 'Solving Paper').length;

  const services = [
    {
      id: 'model-answers',
      category: 'Study Materials',
      icon: FolderOpen,
      title: 'Model Answer Papers',
      desc: 'Browse official-style model answer keys sorted by branch, semester, subject, and exam session.',
      meta: `${modelCount} available`,
      actionLabel: 'Browse Model Answers',
      onClick: () => nav('browse', { paperType: 'Model Answer' }),
    },
    {
      id: 'question-papers',
      category: 'Examinations',
      icon: FileText,
      title: 'Question Papers Archive',
      desc: 'Review Summer and Winter diploma question papers across 7 engineering branches.',
      meta: `${qpCount} available`,
      actionLabel: 'View Question Papers',
      onClick: () => nav('browse', { paperType: 'Question Paper' }),
    },
    {
      id: 'solving-papers',
      category: 'Examinations',
      icon: FileCheck,
      title: 'Solving & Practice Papers',
      desc: 'Solved question paper sets designed for exam pattern practice and time management.',
      meta: `${spCount} available`,
      actionLabel: 'Explore Solving Papers',
      onClick: () => nav('browse', { paperType: 'Solving Paper' }),
    },
    {
      id: 'practical-manuals',
      category: 'Study Materials',
      icon: BookOpen,
      title: 'Practical Manuals',
      desc: 'K-Scheme practical manual answers structured experiment-by-experiment for lab preparation.',
      meta: '6 Branches · Sem 1–6',
      actionLabel: 'Open Practical Manuals',
      onClick: () => nav('manual'),
    },
    {
      id: 'syllabus',
      category: 'Study Materials',
      icon: ClipboardList,
      title: 'K-Scheme Syllabus',
      desc: 'Search subject codes and download complete semester syllabus PDFs by department.',
      meta: '7 Branches · Sem 1–6',
      actionLabel: 'View Syllabus',
      onClick: () => nav('syllabus'),
    },
    {
      id: 'manual-pdfs',
      category: 'Study Materials',
      icon: Download,
      title: 'Downloadable Manual PDFs',
      desc: 'Save complete subject practical manual PDFs to your phone or laptop for offline reading.',
      meta: 'Free Downloads',
      actionLabel: 'Get Manual PDFs',
      onClick: () => nav('manualpdf'),
    },
    {
      id: 'exam-hub',
      category: 'Examinations',
      icon: Calendar,
      title: 'Examination Information Hub',
      desc: 'Guidance on exam forms, hall tickets, exam timetables, schemes, and past paper access.',
      meta: 'Exam Guide',
      actionLabel: 'Open Exam Hub',
      onClick: () => nav('examination'),
    },
    {
      id: 'results',
      category: 'Official Portals & Support',
      icon: Award,
      title: 'Results & Revaluation Guide',
      desc: 'Direct instructions and verified links to check MSBTE Summer & Winter results and verification.',
      meta: 'Official Portal Link',
      actionLabel: 'View Results Guide',
      onClick: () => nav('results'),
    },
    {
      id: 'notifications',
      category: 'Official Portals & Support',
      icon: Bell,
      title: 'Notifications & Announcements',
      desc: 'Stay updated with portal announcements and newly uploaded model answers or question papers.',
      meta: 'Live Feed',
      actionLabel: 'Read Notifications',
      onClick: () => nav('notifications'),
    },
    {
      id: 'dashboard',
      category: 'Study Materials',
      icon: LayoutDashboard,
      title: 'Student Workspace',
      desc: 'Personalize your branch and semester filter, track viewed PDFs, and pin quick study tools.',
      meta: 'Personalized View',
      actionLabel: 'Open Workspace',
      onClick: () => nav('dashboard'),
    },
    {
      id: 'contact',
      category: 'Official Portals & Support',
      icon: Mail,
      title: 'Contact & Material Requests',
      desc: 'Submit a query, request missing subject materials, or report a broken PDF link.',
      meta: 'Support Form',
      actionLabel: 'Contact Support',
      onClick: () => nav('contact'),
    },
    {
      id: 'about',
      category: 'Official Portals & Support',
      icon: Info,
      title: 'About & Portal Guidelines',
      desc: 'Review supported diploma branches, curriculum schemes, and open-access portal information.',
      meta: 'Portal Info',
      actionLabel: 'About MSBTE Portal',
      onClick: () => nav('about'),
    },
  ];

  const categories = ['All', 'Study Materials', 'Examinations', 'Official Portals & Support'];

  const filtered = services.filter(s => {
    if (cat !== 'All' && s.category !== cat) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return s.title.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q) || s.category.toLowerCase().includes(q);
  });

  return (
    <div className="page-wrap">
      <PageHeader
        tag="STUDENT SERVICES DIRECTORY"
        badge={`${services.length} Services`}
        title="Essential Student & Academic Services"
        subtitle="Access every study repository, exam resource, workspace tool, and official board guide from one organized directory."
      />

      {/* Search & Category Filter */}
      <div className="card card-padded" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="search-wrap" style={{ flex: '1 1 280px' }}>
            <span className="search-icon"><Search size={17} /></span>
            <input
              className="search-input"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search services (e.g. hall ticket, syllabus, results, manuals)..."
              aria-label="Search student services"
            />
            {query && (
              <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Clear search">
                <X size={13} />
              </button>
            )}
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {categories.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`btn btn-sm ${cat === c ? 'btn-primary' : 'btn-outline'}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No matching services found"
          description="Try clearing your search or selecting All categories."
          action={<button type="button" onClick={() => { setQuery(''); setCat('All'); }} className="btn btn-primary btn-sm">Reset Filters</button>}
        />
      ) : (
        <div className="grid-3" style={{ marginBottom: '2rem' }}>
          {filtered.map(svc => {
            const IconComp = svc.icon;
            return (
              <div key={svc.id} className="card card-hover" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--blue-soft)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <IconComp size={21} />
                  </div>
                  <span className="badge badge-slate">{svc.meta}</span>
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--cyan-dark)', marginBottom: '0.25rem' }}>
                    {svc.category}
                  </div>
                  <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '0.375rem' }}>
                    {svc.title}
                  </h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {svc.desc}
                  </p>
                </div>

                <button type="button" onClick={svc.onClick} className="btn btn-outline btn-sm" style={{ width: '100%', justifyContent: 'space-between' }}>
                  <span>{svc.actionLabel}</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Verified External Portals */}
      <div className="card card-padded">
        <div style={{ marginBottom: '1rem' }}>
          <span className="badge badge-cyan" style={{ marginBottom: '0.4rem' }}>Verified External Portals</span>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy)' }}>Official Maharashtra State Board (MSBTE) Portals</h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 2 }}>
            For official student enrollment, exam form submission, hall ticket issuance, and mark sheets, visit the official MSBTE websites directly.
          </p>
        </div>

        <div className="grid-2">
          {OFFICIAL_MSBTE_LINKS.map(link => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="card-hover"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', padding: '1rem 1.125rem', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg)' }}
            >
              <div>
                <div style={{ fontWeight: 800, color: 'var(--navy)', fontSize: '0.95rem' }}>{link.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>{link.desc}</div>
              </div>
              <ExternalLink size={18} style={{ color: 'var(--blue)', flexShrink: 0 }} />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
