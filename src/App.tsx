import { lazy, Suspense, useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { PackagesSection } from './components/PackagesSection';
import { FinishSwatchesSection } from './components/FinishSwatchesSection';
import { GallerySection } from './components/GallerySection';
import { ConsultationSection } from './components/ConsultationSection';
import { Footer } from './components/Footer';
import { QuoteDrawer } from './components/QuoteDrawer';
import {
  type InstallationPackage,
  type ShowcaseProject,
} from './data/catalog';
import { fetchGeminiProjects } from './lib/geminiProjects';

const AdminPortal = lazy(() =>
  import('./components/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);

function isAdminPath(pathname: string): boolean {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  return clean === '/geminifurnishing' || clean.startsWith('/geminifurnishing/');
}

export function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [selectedPackage, setSelectedPackage] = useState<InstallationPackage | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [projects, setProjects] = useState<ShowcaseProject[]>([]);
  const [isProjectsSynced, setIsProjectsSynced] = useState(false);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (nextPath: string) => {
    window.history.pushState({}, '', nextPath);
    setPathname(nextPath);
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    if (isAdminPath(pathname)) return;
    let active = true;
    fetchGeminiProjects().then((projRes) => {
      if (!active) return;
      setProjects(projRes.projects);
      setIsProjectsSynced(projRes.connected);
    });
    return () => {
      active = false;
    };
  }, [pathname]);

  if (isAdminPath(pathname)) {
    return (
      <Suspense
        fallback={
          <div className="admin-login-page">
            <div className="mono" style={{ color: 'rgba(250,248,244,0.65)', fontSize: 13 }}>
              Loading Admin Portal...
            </div>
          </div>
        }
      >
        <AdminPortal onNavigateHome={() => navigateTo('/')} />
      </Suspense>
    );
  }

  const handleOpenGeneralConsultation = () => {
    setSelectedPackage(null);
    setModalOpen(true);
  };

  const handleBookPackage = (pkg: InstallationPackage) => {
    setSelectedPackage(pkg);
    setModalOpen(true);
  };

  return (
    <>
      <Header onOpenConsultation={handleOpenGeneralConsultation} />

      <main>
        <Hero onOpenConsultation={handleOpenGeneralConsultation} />

        <PackagesSection onBookPackage={handleBookPackage} />

        <FinishSwatchesSection onBookConsultation={handleOpenGeneralConsultation} />

        <GallerySection
          projects={projects}
          isLiveSynced={isProjectsSynced}
          onOpenEstimate={handleOpenGeneralConsultation}
        />

        <ConsultationSection />
      </main>

      <Footer onOpenConsultation={handleOpenGeneralConsultation} />

      <QuoteDrawer
        open={modalOpen}
        selectedPackage={selectedPackage}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}

export default App;
