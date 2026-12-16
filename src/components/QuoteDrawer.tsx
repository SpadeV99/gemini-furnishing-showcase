import { X, MessageCircle, MapPin, ArrowUpRight, Navigation } from 'lucide-react';
import { GEMINI_BRANCHES } from '../data/branches';
import type { InstallationPackage } from '../data/catalog';

interface QuoteDrawerProps {
  open: boolean;
  selectedPackage: InstallationPackage | null;
  onClose: () => void;
}

export function QuoteDrawer({ open, selectedPackage, onClose }: QuoteDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="overlay-backdrop overlay-backdrop--center"
      role="dialog"
      aria-modal="true"
      aria-label="Choose a Gemini Furnishing branch on Messenger"
      onClick={onClose}
    >
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="drawer__header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <MessageCircle size={18} color="#F2A71B" />
            <div>
              <div className="display-title" style={{ fontSize: 19 }}>
                Book Consultation on <em>Messenger</em>
              </div>
              <div className="mono" style={{ fontSize: 11, color: 'rgba(250,248,244,0.62)' }}>
                Select your nearest Gemini Furnishing branch
              </div>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close branch selector"
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '22px 24px 26px', display: 'grid', gap: 14 }}>
          {selectedPackage && (
            <div
              style={{
                padding: '10px 14px',
                backgroundColor: 'var(--ivory-deep)',
                border: '1px solid var(--line)',
                borderLeft: '3px solid var(--brass)',
                borderRadius: 'var(--radius)',
                fontSize: 13,
              }}
            >
              <span className="tracked" style={{ display: 'block', marginBottom: 2 }}>
                Selected Package
              </span>
              <strong style={{ color: 'var(--ink)' }}>
                {selectedPackage.code} — {selectedPackage.name}
              </strong>
            </div>
          )}

          {GEMINI_BRANCHES.map((branch, idx) => (
            <div key={branch.id} className="branch-messenger-card">
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--brass-deep)', fontWeight: 600 }}>
                    0{idx + 1}
                  </span>
                  <span className="display-title" style={{ fontSize: 19, color: 'var(--ink)' }}>
                    {branch.name}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 12.5,
                    color: '#524D43',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <MapPin size={12} color="#8A8578" style={{ flexShrink: 0 }} />
                  <span>{branch.address}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                <a
                  href={branch.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="branch-directions-btn"
                  title={`Directions to ${branch.name}`}
                >
                  <Navigation size={13} />
                  <span>Map</span>
                </a>
                <a
                  href={branch.messengerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="branch-messenger-card__cta"
                >
                  <MessageCircle size={14} />
                  <span>Message</span>
                  <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
