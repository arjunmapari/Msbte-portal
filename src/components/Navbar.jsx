import { useState, useEffect, useRef } from 'react';
import {
  GraduationCap,
  ChevronDown,
  Menu,
  X,
  FolderOpen,
  BookOpen,
  ClipboardList,
  Download,
  Compass,
  Award,
  Bell,
  LayoutDashboard,
  LogIn,
  LogOut,
  Settings,
  FileCheck,
  FileText,
  Home,
  Info,
  Mail,
} from './Icons.jsx';

const SERVICE_ROUTES = ['services', 'manual', 'syllabus', 'manualpdf'];
const EXAM_PAPER_TYPES = ['Question Paper', 'Solving Paper'];

export default function Navbar({ page, navParams = null, nav, user, logout, notificationCount = 0 }) {
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState(null); // 'services' | 'exam' | null
  const [mobOpen, setMobOpen] = useState(false);
  const [mobServicesOpen, setMobServicesOpen] = useState(true);
  const [mobExamOpen, setMobExamOpen] = useState(false);
  const navRef = useRef(null);

  const isExamActive = page === 'examination' || (page === 'browse' && EXAM_PAPER_TYPES.includes(navParams?.paperType));
  const isServicesActive = SERVICE_ROUTES.includes(page) || (page === 'browse' && !isExamActive);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [mobOpen]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const go = (route, params = null) => {
    setOpenMenu(null);
    setMobOpen(false);
    nav(route, params);
  };

  const serviceItems = [
    { key: 'services', title: 'All Student Services', desc: 'Complete hub of study & portal services', icon: Compass, action: () => go('services') },
    { key: 'browse', title: 'Model Answer Papers', desc: 'Branch & semester-wise solved papers', icon: FolderOpen, action: () => go('browse') },
    { key: 'manual', title: 'Practical Manuals', desc: 'K-Scheme lab manuals & practical answers', icon: BookOpen, action: () => go('manual') },
    { key: 'syllabus', title: 'K-Scheme Syllabus', desc: 'Subject codes & syllabus documents', icon: ClipboardList, action: () => go('syllabus') },
    { key: 'manualpdf', title: 'Manual PDFs', desc: 'Downloadable offline study manuals', icon: Download, action: () => go('manualpdf') },
  ];

  const examItems = [
    { key: 'examination', title: 'Examination Hub', desc: 'Exam papers, schemes & official form guide', icon: FileCheck, action: () => go('examination') },
    { key: 'browse-ma', title: 'Model Answer Papers', desc: 'Official-style marking & answer keys', icon: FileText, action: () => go('browse', { paperType: 'Model Answer' }) },
    { key: 'browse-qp', title: 'Question Papers', desc: 'Summer & Winter diploma question sets', icon: FileText, action: () => go('browse', { paperType: 'Question Paper' }) },
    { key: 'browse-sp', title: 'Solving Papers', desc: 'Practice & solving papers by branch', icon: BookOpen, action: () => go('browse', { paperType: 'Solving Paper' }) },
  ];

  return (
    <>
      <header ref={navRef} className={`nav-root${scrolled ? ' scrolled' : ''}`}>
        <div className="nav-inner">
          <button type="button" className="nav-brand" onClick={() => go('home')}>
            <div className="nav-brand-mark">
              <GraduationCap size={21} />
            </div>
            <div>
              <div className="nav-brand-name">MSBTE Portal</div>
              <span className="nav-brand-sub">Academic Hub</span>
            </div>
          </button>

          <nav className="nav-links" aria-label="Main navigation">
            <button type="button" onClick={() => go('home')} className={`nav-link${page === 'home' ? ' active' : ''}`}>
              Home
            </button>
            <button type="button" onClick={() => go('about')} className={`nav-link${page === 'about' ? ' active' : ''}`}>
              About
            </button>

            <div className="nav-item-wrap">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={openMenu === 'services'}
                onClick={() => setOpenMenu(openMenu === 'services' ? null : 'services')}
                className={`nav-link${isServicesActive ? ' active' : ''}`}
              >
                <span>Student Services</span>
                <ChevronDown size={15} style={{ transform: openMenu === 'services' ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
              </button>
              {openMenu === 'services' && (
                <div className="nav-dropdown" role="menu">
                  {serviceItems.map(item => {
                    const ItemIcon = item.icon;
                    const isActive = page === item.key;
                    return (
                      <button key={item.key} type="button" role="menuitem" onClick={item.action} className={`nav-dd-item${isActive ? ' active' : ''}`}>
                        <div className="nav-dd-icon"><ItemIcon size={17} /></div>
                        <div>
                          <div className="nav-dd-title">{item.title}</div>
                          <div className="nav-dd-desc">{item.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="nav-item-wrap">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={openMenu === 'exam'}
                onClick={() => setOpenMenu(openMenu === 'exam' ? null : 'exam')}
                className={`nav-link${isExamActive ? ' active' : ''}`}
              >
                <span>Examination</span>
                <ChevronDown size={15} style={{ transform: openMenu === 'exam' ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
              </button>
              {openMenu === 'exam' && (
                <div className="nav-dropdown" role="menu">
                  {examItems.map(item => {
                    const ItemIcon = item.icon;
                    const activeItem =
                      (item.key === 'examination' && page === 'examination') ||
                      (item.key === 'browse-qp' && page === 'browse' && navParams?.paperType === 'Question Paper') ||
                      (item.key === 'browse-sp' && page === 'browse' && navParams?.paperType === 'Solving Paper') ||
                      (item.key === 'browse-ma' && page === 'browse' && navParams?.paperType === 'Model Answer');
                    return (
                      <button key={item.key} type="button" role="menuitem" onClick={item.action} className={`nav-dd-item${activeItem ? ' active' : ''}`}>
                        <div className="nav-dd-icon"><ItemIcon size={17} /></div>
                        <div>
                          <div className="nav-dd-title">{item.title}</div>
                          <div className="nav-dd-desc">{item.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button type="button" onClick={() => go('results')} className={`nav-link${page === 'results' ? ' active' : ''}`}>
              Results
            </button>

            <button type="button" onClick={() => go('notifications')} className={`nav-link${page === 'notifications' ? ' active' : ''}`}>
              <span>Notifications</span>
              {notificationCount > 0 && (
                <span style={{ background: 'var(--cyan)', color: 'var(--navy-dark)', fontSize: '0.68rem', fontWeight: 800, padding: '1px 6px', borderRadius: 9999, lineHeight: 1.3 }}>
                  {notificationCount > 99 ? '99+' : notificationCount}
                </span>
              )}
            </button>

            <button type="button" onClick={() => go('contact')} className={`nav-link${page === 'contact' ? ' active' : ''}`}>
              Contact
            </button>
          </nav>

          <div className="nav-right">
            <div className="nav-right-desktop" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => go('dashboard')}
                className={`btn btn-sm ${page === 'dashboard' ? 'btn-primary' : 'btn-outline'}`}
              >
                <LayoutDashboard size={15} />
                <span>Dashboard</span>
              </button>

              {user ? (
                <>
                  <button
                    type="button"
                    onClick={() => go('admin')}
                    className={`btn btn-sm ${page === 'admin' ? 'btn-navy' : 'btn-outline'}`}
                  >
                    <Settings size={15} />
                    <span>Admin</span>
                  </button>
                  <button
                    type="button"
                    onClick={logout}
                    className="btn btn-sm btn-danger"
                    title="Sign out"
                    aria-label="Sign out"
                  >
                    <LogOut size={15} />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => go('login')}
                  className={`btn btn-sm ${page === 'login' ? 'btn-primary' : 'btn-navy'}`}
                >
                  <LogIn size={15} />
                  <span>Login</span>
                </button>
              )}
            </div>

            <button
              type="button"
              className="mob-menu-btn"
              onClick={() => setMobOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobOpen}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {mobOpen && (
        <div className="mob-drawer-backdrop" onClick={() => setMobOpen(false)}>
          <aside className="mob-drawer" onClick={e => e.stopPropagation()} aria-label="Mobile navigation">
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--navy)', color: '#fff' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                <GraduationCap size={20} />
                <span style={{ fontFamily: "'Manrope', sans-serif", fontWeight: 800, fontSize: '1rem' }}>MSBTE Portal</span>
              </div>
              <button
                type="button"
                onClick={() => setMobOpen(false)}
                aria-label="Close navigation menu"
                style={{ background: 'rgba(255,255,255,0.14)', border: 'none', color: '#fff', width: 34, height: 34, borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
              {[
                ['home', 'Home', Home],
                ['dashboard', 'Student Dashboard', LayoutDashboard],
                ['about', 'About Portal', Info],
                ['results', 'Results Guide', Award],
                ['notifications', 'Notifications', Bell],
                ['contact', 'Contact Support', Mail],
              ].map(([key, label, IconComp]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => go(key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.75rem 0.875rem',
                    borderRadius: 10,
                    border: 'none',
                    background: page === key ? 'var(--blue-soft)' : 'transparent',
                    color: page === key ? 'var(--blue-hover)' : 'var(--text)',
                    fontWeight: page === key ? 700 : 600,
                    fontSize: '0.92rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <IconComp size={18} />
                  <span style={{ flex: 1 }}>{label}</span>
                  {key === 'notifications' && notificationCount > 0 && (
                    <span className="badge badge-cyan">{notificationCount}</span>
                  )}
                </button>
              ))}

              <div style={{ marginTop: '0.5rem', borderTop: '1px solid var(--border-soft)', paddingTop: '0.625rem' }}>
                <button
                  type="button"
                  aria-expanded={mobServicesOpen}
                  onClick={() => setMobServicesOpen(v => !v)}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.7rem 0.875rem', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, fontWeight: 700, fontSize: '0.875rem', color: 'var(--navy)', cursor: 'pointer' }}
                >
                  <span>Student Services</span>
                  <ChevronDown size={16} style={{ transform: mobServicesOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
                </button>
                {mobServicesOpen && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', padding: '0.4rem 0 0.4rem 0.5rem' }}>
                    {serviceItems.map(item => {
                      const IconComp = item.icon;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={item.action}
                          style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.6rem 0.75rem', borderRadius: 8, border: 'none', background: page === item.key ? 'var(--blue-soft)' : 'transparent', color: page === item.key ? 'var(--blue-hover)' : 'var(--text-strong-muted)', fontWeight: 600, fontSize: '0.86rem', cursor: 'pointer', textAlign: 'left' }}
                        >
                          <IconComp size={16} />
                          <span>{item.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  aria-expanded={mobExamOpen}
                  onClick={() => setMobExamOpen(v => !v)}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.7rem 0.875rem', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, fontWeight: 700, fontSize: '0.875rem', color: 'var(--navy)', cursor: 'pointer' }}
                >
                  <span>Examination</span>
                  <ChevronDown size={16} style={{ transform: mobExamOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
                </button>
                {mobExamOpen && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', padding: '0.4rem 0 0.4rem 0.5rem' }}>
                    {examItems.map(item => {
                      const IconComp = item.icon;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={item.action}
                          style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.6rem 0.75rem', borderRadius: 8, border: 'none', background: 'transparent', color: 'var(--text-strong-muted)', fontWeight: 600, fontSize: '0.86rem', cursor: 'pointer', textAlign: 'left' }}
                        >
                          <IconComp size={16} />
                          <span>{item.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', background: 'var(--bg)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {user ? (
                <>
                  <button type="button" onClick={() => go('admin')} className="btn btn-navy" style={{ width: '100%' }}>
                    <Settings size={16} /> Open Admin Panel
                  </button>
                  <button type="button" onClick={() => { setMobOpen(false); logout(); }} className="btn btn-danger" style={{ width: '100%' }}>
                    <LogOut size={16} /> Sign Out
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => go('login')} className="btn btn-primary" style={{ width: '100%' }}>
                  <LogIn size={16} /> Admin Login
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
