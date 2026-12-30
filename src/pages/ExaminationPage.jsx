import { useState } from 'react';
import { MODEL_ANSWER_BRANCHES, SEMS } from '../constants.js';
import { PageHeader } from '../components/UI.jsx';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ClipboardList,
  ExternalLink,
  FileCheck,
  FileText,
  FolderOpen,
  Info,
} from '../components/Icons.jsx';

export default function ExaminationPage({ papers = [], nav }) {
  const [branch, setBranch] = useState('CO');
  const [sem, setSem] = useState(1);

  const modelCount = papers.filter(p => !p.paperType || p.paperType === 'Model Answer').length;
  const qpCount = papers.filter(p => p.paperType === 'Question Paper').length;
  const spCount = papers.filter(p => p.paperType === 'Solving Paper').length;

  const schemes = [
    { code: 'K', title: 'K-Scheme (Latest)', desc: 'Current outcome-based curriculum with updated practical manuals and syllabus.', badge: 'Active' },
    { code: 'I', title: 'I-Scheme', desc: 'Widely available past model answer keys and Winter/Summer question papers.', badge: 'Archive' },
    { code: 'J', title: 'J-Scheme', desc: 'Selected branch resources and specialized subject manuals.', badge: 'Archive' },
    { code: 'G', title: 'G-Scheme', desc: 'Historical question papers and reference material archive.', badge: 'Legacy' },
  ];

  const examProcesses = [
    {
      title: 'Examination Forms',
      desc: 'Diploma exam forms for Summer and Winter sessions are submitted and confirmed through your respective polytechnic institute and the official MSBTE portal.',
      action: 'Visit msbte.ac.in',
      url: 'https://msbte.ac.in',
    },
    {
      title: 'Hall Tickets & Seating',
      desc: 'Official MSBTE hall tickets are issued before theory/practical exams via institute login and student portals hosted on msbte.ac.in.',
      action: 'Visit msbte.ac.in',
      url: 'https://msbte.ac.in',
    },
    {
      title: 'Exam Timetable & Academic Calendar',
      desc: 'Download verified Winter and Summer exam schedules directly from the Examination section of the official MSBTE website.',
      action: 'Check Official Portal',
      url: 'https://msbte.ac.in',
    },
    {
      title: 'Verification & Revaluation',
      desc: 'Applications for photocopy of answer books and verification/reassessment follow MSBTE post-result circulars via your institute.',
      action: 'View Results Guide',
      internal: () => nav('results'),
    },
  ];

  return (
    <div className="page-wrap">
      <PageHeader
        tag="EXAMINATION INFORMATION"
        badge="Winter & Summer Sessions"
        title="MSBTE Examination Hub"
        subtitle="Jump directly into past question papers, model answer keys, solving papers, and official examination process guidance."
      />

      {/* Quick Paper Launcher */}
      <div className="grid-3" style={{ marginBottom: '1.75rem' }}>
        {[
          { title: 'Model Answer Papers', count: modelCount, type: 'Model Answer', desc: 'Step-by-step marking scheme answers for Winter & Summer exams.', icon: FolderOpen },
          { title: 'Question Papers', count: qpCount, type: 'Question Paper', desc: 'Past exam question papers organized by subject code and year.', icon: FileText },
          { title: 'Solving Papers', count: spCount, type: 'Solving Paper', desc: 'Solved practice sets for focused subject revision.', icon: FileCheck },
        ].map(card => {
          const IconComp = card.icon;
          return (
            <div key={card.type} className="card card-padded card-hover" style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--blue-soft)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <IconComp size={21} />
                </div>
                <span className="badge badge-blue">{card.count} files</span>
              </div>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '0.35rem' }}>{card.title}</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{card.desc}</p>
              </div>
              <button type="button" onClick={() => nav('browse', { paperType: card.type })} className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'space-between' }}>
                <span>Open {card.type}s</span>
                <ArrowRight size={15} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Direct Branch + Semester Jump */}
      <div className="card card-padded" style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy)' }}>Quick Exam Resource Jump</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Choose your branch and semester to open papers, manuals, or syllabus immediately</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: '0.875rem', alignItems: 'end' }}>
          <div>
            <label className="form-label">Engineering Branch</label>
            <select className="form-select" value={branch} onChange={e => setBranch(e.target.value)}>
              {MODEL_ANSWER_BRANCHES.map(b => <option key={b.code} value={b.code}>{b.code} — {b.name}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Semester</label>
            <select className="form-select" value={sem} onChange={e => setSem(Number(e.target.value))}>
              {SEMS.map(s => <option key={s} value={s}>Semester {s}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => nav('browse', { branch, sem })} className="btn btn-primary" style={{ flex: 1 }}>
              <FolderOpen size={16} /> Papers
            </button>
            <button type="button" onClick={() => nav('syllabus', { branch })} className="btn btn-outline">
              <ClipboardList size={16} /> Syllabus
            </button>
            <button type="button" onClick={() => nav('manual', { branch, sem })} className="btn btn-outline">
              <BookOpen size={16} /> Manuals
            </button>
          </div>
        </div>
      </div>

      {/* Official Exam Processes & Scheme Guide */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card card-padded">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.875rem' }}>
            <Calendar size={19} style={{ color: 'var(--blue)' }} />
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--navy)' }}>Official Exam Processes</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {examProcesses.map(proc => (
              <div key={proc.title} style={{ padding: '0.95rem 1rem', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg)' }}>
                <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--navy)', marginBottom: '0.25rem' }}>{proc.title}</div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '0.625rem' }}>{proc.desc}</p>
                {proc.url ? (
                  <a href={proc.url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--blue)' }}>
                    <span>{proc.action}</span>
                    <ExternalLink size={13} />
                  </a>
                ) : (
                  <button type="button" onClick={proc.internal} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', fontWeight: 700, color: 'var(--blue)' }}>
                    <span>{proc.action}</span>
                    <ArrowRight size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="card card-padded">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.875rem' }}>
            <Info size={19} style={{ color: 'var(--cyan-dark)' }} />
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--navy)' }}>MSBTE Curriculum Schemes</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {schemes.map(sc => (
              <div key={sc.code} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem', padding: '0.95rem 1rem', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg)' }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--navy)', color: '#fff', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {sc.code}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--navy)' }}>{sc.title}</span>
                    <span className={`badge ${sc.badge === 'Active' ? 'badge-success' : 'badge-slate'}`}>{sc.badge}</span>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{sc.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
