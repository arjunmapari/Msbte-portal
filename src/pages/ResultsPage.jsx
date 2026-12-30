import { PageHeader } from '../components/UI.jsx';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileCheck,
  FolderOpen,
  Info,
} from '../components/Icons.jsx';

export default function ResultsPage({ nav }) {
  const steps = [
    { n: '1', title: 'Open Official MSBTE Results Portal', desc: 'Visit result.msbte.ac.in or the Examinations / Results link on msbte.ac.in.' },
    { n: '2', title: 'Select Enrollment or Seat Number', desc: 'Choose whether to look up your diploma marksheet using Enrollment No. or Seat No.' },
    { n: '3', title: 'Complete Security Captcha', desc: 'Enter your credential carefully along with the verification captcha shown on the official page.' },
    { n: '4', title: 'Download Provisional Marksheet', desc: 'Submit to view your subject-wise marks, status, and save a PDF copy for reference.' },
  ];

  return (
    <div className="page-wrap-sm">
      <PageHeader
        tag="RESULTS & VERIFICATION GUIDE"
        badge="Official Portal Guidance"
        title="MSBTE Results Information"
        subtitle="Check your Summer and Winter diploma results safely on the official MSBTE portal and review post-result verification steps."
        action={
          <a href="https://result.msbte.ac.in" target="_blank" rel="noopener noreferrer" className="btn btn-cyan btn-sm">
            <span>Open result.msbte.ac.in</span>
            <ExternalLink size={15} />
          </a>
        }
      />

      <div className="card card-padded" style={{ marginBottom: '1.5rem', background: 'var(--blue-soft)', borderColor: 'var(--blue-border)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem' }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--blue)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Info size={19} />
          </div>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '0.25rem' }}>
              Official Result Security Notice
            </h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text)', lineHeight: 1.6 }}>
              MSBTE Study Portal does not collect or store student enrollment numbers, seat numbers, or marksheets. Always verify and download your official diploma result directly from <strong>result.msbte.ac.in</strong> or <strong>msbte.ac.in</strong>.
            </p>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.75rem', alignItems: 'start' }}>
        <div className="card card-padded">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Award size={20} style={{ color: 'var(--blue)' }} />
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--navy)' }}>How to Check Your Result</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', marginBottom: '1.25rem' }}>
            {steps.map(st => (
              <div key={st.n} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem' }}>
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--navy)', color: '#fff', fontWeight: 800, fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {st.n}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--navy)' }}>{st.title}</div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginTop: 2 }}>{st.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
            <a href="https://result.msbte.ac.in" target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
              <span>Go to MSBTE Results</span>
              <ExternalLink size={14} />
            </a>
            <a href="https://msbte.ac.in" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
              <span>Visit msbte.ac.in</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </div>

        <div className="card card-padded">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <FileCheck size={20} style={{ color: 'var(--cyan-dark)' }} />
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--navy)' }}>Photocopy &amp; Verification</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.25rem' }}>
            {[
              { title: 'Compare With Model Answers', text: 'Before applying for reassessment, review the official subject Model Answer Paper in our Browse repository.' },
              { title: 'Photocopy Application Window', text: 'MSBTE publishes official schedule dates for answer-sheet photocopy and verification after result declaration.' },
              { title: 'Institute Confirmation', text: 'Coordinate with your college exam cell within the official MSBTE circular deadline to submit verification forms.' },
            ].map(item => (
              <div key={item.title} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', padding: '0.875rem', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg)' }}>
                <CheckCircle2 size={17} style={{ color: 'var(--success)', marginTop: 2, flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--navy)' }}>{item.title}</div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginTop: 2 }}>{item.text}</p>
                </div>
              </div>
            ))}
          </div>

          <button type="button" onClick={() => nav('browse', { paperType: 'Model Answer' })} className="btn btn-outline btn-sm" style={{ width: '100%', justifyContent: 'space-between' }}>
            <span>Inspect Model Answer Papers</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* Prepare Next Semester */}
      <div className="card card-padded">
        <h2 style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--navy)', marginBottom: '0.875rem' }}>Prepare for Upcoming Semesters</h2>
        <div className="grid-3">
          <button type="button" onClick={() => nav('browse')} className="btn btn-outline" style={{ justifyContent: 'space-between' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}><FolderOpen size={16} /> Model Answer Papers</span>
            <ArrowRight size={15} />
          </button>
          <button type="button" onClick={() => nav('syllabus')} className="btn btn-outline" style={{ justifyContent: 'space-between' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}><ClipboardList size={16} /> K-Scheme Syllabus</span>
            <ArrowRight size={15} />
          </button>
          <button type="button" onClick={() => nav('manual')} className="btn btn-outline" style={{ justifyContent: 'space-between' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}><BookOpen size={16} /> Practical Manuals</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
