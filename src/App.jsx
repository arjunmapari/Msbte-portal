import { useState, useEffect, useCallback } from 'react';
import { auth, fbLoad, fbDel, fbLoadNotifications } from './firebase.js';
import { signOut, onAuthStateChanged } from 'firebase/auth';
import { Toasts, toast } from './toast.jsx';
import { recordActivity } from './utils/activity.js';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import PdfModal from './components/PdfModal.jsx';
import HomePage from './pages/HomePage.jsx';
import BrowsePage from './pages/BrowsePage.jsx';
import ManualPage from './pages/ManualPage.jsx';
import SyllabusPage from './pages/SyllabusPage.jsx';
import ManualPdfPage from './pages/ManualPdfPage.jsx';
import ServicesPage from './pages/ServicesPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ExaminationPage from './pages/ExaminationPage.jsx';
import ResultsPage from './pages/ResultsPage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import { ContactPage, LoginPage, AdminPanel, PrivacyPage, AboutPage } from './pages/OtherPages.jsx';

const ROUTE_PATHS = {
  home: '/',
  about: '/about',
  services: '/services',
  browse: '/browse',
  manual: '/manual',
  syllabus: '/syllabus',
  manualpdf: '/manual-pdfs',
  examination: '/examination',
  results: '/results',
  notifications: '/notifications',
  dashboard: '/dashboard',
  contact: '/contact',
  privacy: '/privacy',
  login: '/login',
  admin: '/admin',
};

function resolveRouteFromPath(pathname) {
  const clean = (pathname || '/').replace(/\/+$/, '') || '/';
  const match = Object.entries(ROUTE_PATHS).find(([, path]) => path === clean);
  return match ? match[0] : 'home';
}

export default function App() {
  const [page, setPage] = useState(() => resolveRouteFromPath(window.location.pathname));
  const [navParams, setNavParams] = useState(null);
  const [papers, setPapers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [viewPaper, setViewPaper] = useState(null);

  const nav = useCallback((p, params = null) => {
    const target = ROUTE_PATHS[p] ? p : 'home';
    setPage(target);
    setNavParams(params);
    const nextPath = ROUTE_PATHS[target];
    if (window.location.pathname !== nextPath) {
      window.history.pushState({ page: target }, '', nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setPage(resolveRouteFromPath(window.location.pathname));
      setNavParams(null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore sign-out error
    }
    setUser(null);
    nav('home');
    toast('Signed out successfully', 'i');
  };

  const loadPortalData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [loadedPapers, loadedNotifs] = await Promise.all([
        fbLoad(),
        fbLoadNotifications(),
      ]);
      setPapers(loadedPapers);
      setNotifications(loadedNotifs);
    } catch (err) {
      setLoadError(err?.message || 'Could not reach portal database.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPortalData();
    const unsub = onAuthStateChanged(auth, u => setUser(u));
    return () => unsub();
  }, [loadPortalData]);

  const handleOpenPaper = useCallback((paper) => {
    setViewPaper(paper);
    if (paper?.subject) {
      recordActivity({
        key: `paper_${paper.id || paper.subject}`,
        type: paper.paperType || 'Model Answer',
        title: paper.subject,
        subtitle: [paper.branch, paper.sem ? `Sem ${paper.sem}` : null, paper.year].filter(Boolean).join(' · '),
        branch: paper.branch,
        sem: paper.sem,
        route: 'browse',
      });
    }
  }, []);

  const handleDeletePaper = useCallback(async (id) => {
    try {
      await fbDel(id);
      setPapers(prev => prev.filter(x => x.id !== id));
      toast('Paper removed', 'i');
    } catch (err) {
      toast(err?.message || 'Failed to delete paper', 'e');
    }
  }, []);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem', background: 'var(--bg)', padding: '1.5rem' }}>
        <div style={{ width: 44, height: 44, border: '3.5px solid #DBEAFE', borderTopColor: 'var(--navy)', borderRadius: '50%', animation: 'spin 0.75s linear infinite' }} />
        <div style={{ textAlign: 'center' }}>
          <p style={{ color: 'var(--navy)', fontWeight: 700, fontSize: '0.95rem', fontFamily: "'Manrope', sans-serif" }}>Loading MSBTE Portal...</p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: 4 }}>Connecting to academic resources</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Navbar
        page={page}
        navParams={navParams}
        nav={nav}
        user={user}
        logout={logout}
        notificationCount={notifications.length}
      />

      {loadError && (
        <div style={{ background: 'var(--warning-bg)', borderBottom: '1px solid var(--warning-border)', padding: '0.625rem var(--pad)' }}>
          <div className="container" style={{ paddingInline: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--warning)' }}>
            <span>Some remote study records could not be loaded ({loadError}).</span>
            <button type="button" onClick={loadPortalData} className="btn btn-sm btn-warning">Retry Connection</button>
          </div>
        </div>
      )}

      {viewPaper && <PdfModal paper={viewPaper} onClose={() => setViewPaper(null)} />}

      <main id="main-content" tabIndex={-1} className="app-main">
        {page === 'home' && (
          <HomePage
            papers={papers}
            notifications={notifications}
            nav={nav}
            onViewPaper={handleOpenPaper}
          />
        )}
        {page === 'services' && <ServicesPage papers={papers} nav={nav} />}
        {page === 'dashboard' && (
          <DashboardPage
            papers={papers}
            notifications={notifications}
            nav={nav}
            onViewPaper={handleOpenPaper}
            user={user}
          />
        )}
        {page === 'examination' && <ExaminationPage papers={papers} nav={nav} />}
        {page === 'results' && <ResultsPage nav={nav} />}
        {page === 'notifications' && (
          <NotificationsPage
            papers={papers}
            notifications={notifications}
            nav={nav}
            onViewPaper={handleOpenPaper}
          />
        )}
        {page === 'browse' && (
          <BrowsePage
            papers={papers}
            onView={handleOpenPaper}
            isAdmin={!!user}
            onDel={handleDeletePaper}
            initialFilters={navParams}
          />
        )}
        {page === 'manual' && <ManualPage isAdmin={!!user} initialBranch={navParams?.branch} initialSem={navParams?.sem} />}
        {page === 'syllabus' && <SyllabusPage isAdmin={!!user} initialBranch={navParams?.branch} />}
        {page === 'manualpdf' && <ManualPdfPage isAdmin={!!user} initialBranch={navParams?.branch} initialSem={navParams?.sem} />}
        {page === 'contact' && <ContactPage nav={nav} />}
        {page === 'login' && <LoginPage onLogin={u => { setUser(u); nav('admin'); }} />}
        {page === 'admin' && !user && <LoginPage onLogin={u => { setUser(u); nav('admin'); }} />}
        {page === 'admin' && !!user && (
          <AdminPanel
            papers={papers}
            notifications={notifications}
            onAdd={p => setPapers(prev => [p, ...prev])}
            onDel={handleDeletePaper}
            onAddNotif={n => setNotifications(prev => [n, ...prev])}
            onDelNotif={id => setNotifications(prev => prev.filter(n => n.id !== id))}
            nav={nav}
          />
        )}
        {page === 'privacy' && <PrivacyPage nav={nav} />}
        {page === 'about' && <AboutPage papers={papers} nav={nav} />}
      </main>

      <Footer nav={nav} />
      <Toasts />
    </div>
  );
}
