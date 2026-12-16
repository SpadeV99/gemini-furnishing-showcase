import { MapPin, Phone, MessageCircle, ArrowRight, ArrowUpRight, Navigation } from 'lucide-react';
import { GEMINI_BRANCHES } from '../data/branches';

interface FooterProps {
  onOpenConsultation: () => void;
}

export function Footer({ onOpenConsultation }: FooterProps) {
  return (
    <footer id="showrooms" className="site-footer site-footer--editorial">
      <div className="site-footer__bg" aria-hidden="true">
        <img
          src="/images/hero-interior.jpg"
          alt=""
        />
        <div className="site-footer__scrim" />
      </div>

      <div className="container site-footer__content">
        {/* Dramatic Editorial CTA Header */}
        <div className="site-footer__hero">
          <div className="site-footer__eyebrow">
            <span className="hero-editorial__line" aria-hidden="true" />
            <span className="tracked" style={{ color: 'var(--brass)' }}>
              Start Your Project
            </span>
          </div>

          <h2 className="display-title site-footer__title">
            Have a Space in <em>Mind?</em>
          </h2>

          <p className="site-footer__lead">
            Tell us about your ceiling, wall, or complete-house renovation and our nearest
            branch team will assist you directly on Messenger.
          </p>

          <button type="button" className="btn btn--brass" onClick={onOpenConsultation}>
            <span>Book Consultation</span>
            <ArrowRight size={15} />
          </button>
        </div>

        {/* 3-Branch Architectural Strip */}
        <div className="site-footer__branches">
          {GEMINI_BRANCHES.map((branch, idx) => (
            <div key={branch.id} className="site-footer__branch-card">
              <div className="site-footer__branch-head">
                <span className="mono" style={{ fontSize: 11, color: 'var(--brass)' }}>
                  0{idx + 1}
                </span>
                <h3 className="footer-col__title" style={{ margin: 0 }}>
                  {branch.name}
                </h3>
              </div>

              <ul className="footer-list">
                <li style={{ display: 'flex', gap: 8 }}>
                  <MapPin size={14} color="#F2A71B" style={{ flexShrink: 0, marginTop: 3 }} />
                  <span>
                    {branch.address}
                    {branch.landmark ? ` (${branch.landmark})` : ''}
                  </span>
                </li>
                <li style={{ display: 'flex', gap: 8 }}>
                  <Phone size={14} color="#F2A71B" style={{ flexShrink: 0, marginTop: 3 }} />
                  <span className="mono" style={{ fontSize: 12 }}>
                    {branch.phones
                      .slice(0, 2)
                      .map((p) => p.number)
                      .join(' · ')}
                  </span>
                </li>
                <li style={{ paddingTop: 4, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                  <a
                    href={branch.messengerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mono site-footer__msg-link"
                  >
                    <MessageCircle size={13} />
                    <span>Message {branch.name}</span>
                    <ArrowUpRight size={12} />
                  </a>
                  <a
                    href={branch.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mono"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 12,
                      color: 'var(--moss)',
                    }}
                  >
                    <Navigation size={12} />
                    <span>Directions</span>
                  </a>
                </li>
              </ul>
            </div>
          ))}
        </div>

        {/* Clean Bottom Bar */}
        <div className="footer-bottom">
          <a href="#top" className="brand-lockup" aria-label="Back to top">
            <img
              src="/gemini-logo.jpg"
              alt="Gemini Furnishing Logo"
              className="brand-lockup__logo"
              style={{ width: 34, height: 34 }}
            />
            <span className="brand-lockup__text">
              <span className="brand-script" style={{ fontSize: 18, color: 'var(--brass)', lineHeight: 1 }}>
                Gemini
              </span>
              <span className="brand-lockup__sub" style={{ fontSize: 9 }}>
                Furnishing
              </span>
            </span>
          </a>

          <span>© 2026 Gemini Furnishing · All work completed in-house.</span>
          <span className="mono" style={{ color: 'rgba(250,248,244,0.68)' }}>
            ABULUG · TUGUEGARAO · TABUK
          </span>
        </div>
      </div>
    </footer>
  );
}
