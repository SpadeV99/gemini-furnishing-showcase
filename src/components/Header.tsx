import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onOpenConsultation: () => void;
}

const NAV_LINKS = [
  { label: 'Packages', href: '#packages' },
  { label: 'Finishes', href: '#finishes' },
  { label: 'Transformations', href: '#gallery' },
  { label: 'Consultation', href: '#consultation' },
  { label: 'Showrooms', href: '#showrooms' },
];

export function Header({ onOpenConsultation }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <a href="#top" className="brand-lockup" aria-label="Gemini Furnishing Home">
            <img
              src="/gemini-logo.jpg"
              alt="Gemini Furnishing Emblem"
              className="brand-lockup__logo"
            />
            <span className="brand-lockup__text">
              <span className="brand-script brand-lockup__script">Gemini</span>
              <span className="brand-lockup__sub">Furnishing</span>
            </span>
          </a>

          <nav className="site-nav" aria-label="Primary Navigation">
            {NAV_LINKS.map((item) => (
              <a key={item.href} href={item.href} className="site-nav__link">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="site-header__actions">
            <button
              type="button"
              className="btn btn--brass btn--sm site-header__cta"
              onClick={onOpenConsultation}
            >
              <span>Book Consultation</span>
            </button>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="mobile-nav-panel">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="site-nav__link"
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            className="btn btn--brass"
            onClick={() => {
              setMobileOpen(false);
              onOpenConsultation();
            }}
          >
            <span>Book Consultation</span>
          </button>
        </div>
      )}
    </>
  );
}
