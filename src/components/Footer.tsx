import { MapPin, Phone, MessageCircle, ArrowUpRight } from 'lucide-react';
import { GEMINI_BRANCHES } from '../data/branches';

interface FooterProps {
  onOpenConsultation: () => void;
}

export function Footer({ onOpenConsultation }: FooterProps) {
  return (
    <footer id="showrooms" className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <a href="#top" className="brand-lockup" style={{ marginBottom: 16 }}>
              <img
                src="/gemini-logo.jpg"
                alt="Gemini Furnishing Logo"
                className="brand-lockup__logo"
              />
              <span className="brand-lockup__text">
                <span className="brand-script brand-lockup__script">Gemini</span>
                <span className="brand-lockup__sub">Furnishing</span>
              </span>
            </a>
            <p
              style={{
                fontSize: 13.5,
                color: 'rgba(250, 248, 244, 0.7)',
                maxWidth: 320,
                margin: '0 0 20px',
              }}
            >
              We supply, design, and install precision PVC ceiling panels, Quadro fluted walls,
              high-gloss UV marble boards, and galvanized metal framing across Northern Luzon.
            </p>
            <button type="button" className="btn btn--brass btn--sm" onClick={onOpenConsultation}>
              <span>Book Consultation</span>
              <ArrowUpRight size={14} />
            </button>
          </div>

          {GEMINI_BRANCHES.map((branch) => (
            <div key={branch.id}>
              <h3 className="footer-col__title">{branch.name}</h3>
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
                <li>
                  <a
                    href={branch.messengerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mono"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      color: 'var(--brass)',
                    }}
                  >
                    <MessageCircle size={13} />
                    <span>Message {branch.name}</span>
                    <ArrowUpRight size={12} />
                  </a>
                </li>
              </ul>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <span>© 2026 Gemini Furnishing · Abulug · Tuguegarao · Tabuk. All rights reserved.</span>
          <span className="mono">SUPPLY · DESIGN · INSTALL</span>
        </div>
      </div>
    </footer>
  );
}
