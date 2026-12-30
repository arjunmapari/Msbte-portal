import { GraduationCap, ExternalLink, Shield, Info, Mail } from './Icons.jsx';

export default function Footer({ nav }) {
  const linkBtnStyle = {
    background: 'none',
    border: 'none',
    padding: '0.15rem 0',
    color: '#CBD5E1',
    fontSize: '0.85rem',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'color 0.15s ease',
  };

  return (
    <footer style={{ background: 'var(--navy-dark)', color: '#CBD5E1', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
      <div className="container" style={{ paddingTop: 'clamp(2.5rem, 5vw, 3.5rem)', paddingBottom: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(210px, 100%), 1fr))', gap: '2rem', marginBottom: '2.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '0.875rem' }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg, var(--blue), var(--cyan))', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <GraduationCap size={20} />
              </div>
              <div>
                <div style={{ color: '#FFFFFF', fontWeight: 800, fontSize: '1rem', fontFamily: "'Manrope', sans-serif" }}>MSBTE Study Portal</div>
                <div style={{ color: '#67E8F9', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Academic Resource Hub</div>
              </div>
            </div>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.65, color: '#94A3B8', marginBottom: '0.875rem' }}>
              Free, organized access to model answer papers, K-Scheme syllabus documents, practical manuals, and academic study resources for MSBTE diploma engineering students.
            </p>
            <p style={{ fontSize: '0.78rem', lineHeight: 1.5, color: '#CBD5E1', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 10, padding: '0.65rem 0.75rem' }}>
              Independent educational portal for student reference. Not an official MSBTE government website.
            </p>
          </div>

          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem' }}>
              Quick Navigation
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {[
                ['home', 'Home'],
                ['about', 'About Portal'],
                ['services', 'Student Services'],
                ['dashboard', 'Student Dashboard'],
                ['notifications', 'Notifications & Updates'],
                ['contact', 'Contact & Support'],
              ].map(([p, label]) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => nav(p)}
                  style={linkBtnStyle}
                  onMouseEnter={e => e.currentTarget.style.color = '#67E8F9'}
                  onMouseLeave={e => e.currentTarget.style.color = '#CBD5E1'}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem' }}>
              Study &amp; Exam Resources
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {[
                ['browse', 'Model Answer Papers'],
                ['manual', 'Practical Manual Answers'],
                ['syllabus', 'K-Scheme Syllabus'],
                ['manualpdf', 'Downloadable Manual PDFs'],
                ['examination', 'Examination Information'],
                ['results', 'Results & Verification Guide'],
              ].map(([p, label]) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => nav(p)}
                  style={linkBtnStyle}
                  onMouseEnter={e => e.currentTarget.style.color = '#67E8F9'}
                  onMouseLeave={e => e.currentTarget.style.color = '#CBD5E1'}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '1rem' }}>
              Official Links &amp; Support
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <a
                href="https://msbte.ac.in"
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#E2E8F0', fontSize: '0.85rem' }}
              >
                <span>MSBTE Official Website</span>
                <ExternalLink size={13} />
              </a>
              <a
                href="https://result.msbte.ac.in"
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#E2E8F0', fontSize: '0.85rem' }}
              >
                <span>MSBTE Official Results</span>
                <ExternalLink size={13} />
              </a>
              <button
                type="button"
                onClick={() => nav('contact')}
                style={{ ...linkBtnStyle, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                onMouseEnter={e => e.currentTarget.style.color = '#67E8F9'}
                onMouseLeave={e => e.currentTarget.style.color = '#CBD5E1'}
              >
                <Mail size={14} /> <span>Send a Query via Contact Form</span>
              </button>
              <button
                type="button"
                onClick={() => nav('privacy')}
                style={{ ...linkBtnStyle, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                onMouseEnter={e => e.currentTarget.style.color = '#67E8F9'}
                onMouseLeave={e => e.currentTarget.style.color = '#CBD5E1'}
              >
                <Shield size={14} /> <span>Privacy Policy</span>
              </button>
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', fontSize: '0.8125rem', color: '#94A3B8' }}>
          <p>&copy; {new Date().getFullYear()} MSBTE Study Portal. Open educational access for diploma students.</p>
          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => nav('privacy')} style={{ ...linkBtnStyle, display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#94A3B8' }}>
              <Shield size={14} /> Privacy Policy
            </button>
            <button type="button" onClick={() => nav('about')} style={{ ...linkBtnStyle, display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#94A3B8' }}>
              <Info size={14} /> About Us
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
