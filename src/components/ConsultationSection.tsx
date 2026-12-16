import { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ExternalLink,
  ArrowUpRight,
  Navigation,
  Map as MapIcon,
  Image as ImageIcon,
} from 'lucide-react';
import { GEMINI_BRANCHES } from '../data/branches';

export function ConsultationSection() {
  const [selectedBranchId, setSelectedBranchId] = useState(GEMINI_BRANCHES[0].id);
  const [showMap, setShowMap] = useState(false);

  const activeBranch =
    GEMINI_BRANCHES.find((b) => b.id === selectedBranchId) ?? GEMINI_BRANCHES[0];

  return (
    <section id="consultation" className="section section--ivory">
      <div className="container">
        <div className="section-header">
          <div className="section-header__left">
            <span className="tracked section-header__eyebrow">
              3 Branches · Direct Messenger Desk
            </span>
            <h2 className="display-title section-header__title">
              Book a <em>Consultation</em>
            </h2>
            <p className="section-header__subtitle">
              Choose your nearest Gemini Furnishing branch below to message our team directly
              on Facebook Messenger or get turn-by-turn showroom directions.
            </p>
          </div>
        </div>

        <div className="consultation-split">
          {/* Left 50%: Direct Inquiries / Branch Showroom & Interactive Map */}
          <aside className="consultation-showroom">
            <div className="consultation-showroom__media">
              {showMap ? (
                <iframe
                  title={`Google Map for Gemini Furnishing ${activeBranch.name}`}
                  src={activeBranch.mapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 0,
                    filter: 'contrast(1.04) saturate(0.9)',
                  }}
                />
              ) : (
                <>
                  <img
                    src="/images/pkg-wall-combined.jpg"
                    alt={`Gemini Furnishing ${activeBranch.name}`}
                  />
                  <div className="consultation-showroom__scrim" aria-hidden="true" />
                  <div className="consultation-showroom__heading">
                    <span className="tracked" style={{ color: 'var(--brass)', display: 'block' }}>
                      Direct Inquiries · {activeBranch.region}
                    </span>
                    <h3
                      className="display-title"
                      style={{ fontSize: 30, color: 'var(--ivory)', marginTop: 4 }}
                    >
                      {activeBranch.name} <em>Desk</em>
                    </h3>
                  </div>
                </>
              )}

              <button
                type="button"
                className="showroom-map-toggle"
                onClick={() => setShowMap((prev) => !prev)}
                aria-pressed={showMap}
              >
                {showMap ? <ImageIcon size={13} /> : <MapIcon size={13} />}
                <span>{showMap ? 'Showroom Photo' : 'Interactive Map'}</span>
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                padding: '16px 28px 0',
              }}
              role="tablist"
              aria-label="Inspect Gemini Furnishing branches"
            >
              {GEMINI_BRANCHES.map((branch) => {
                const isSelected = branch.id === activeBranch.id;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedBranchId(branch.id)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 'var(--radius)',
                      border: isSelected
                        ? '1px solid var(--brass)'
                        : '1px solid rgba(250,248,244,0.18)',
                      backgroundColor: isSelected
                        ? 'rgba(242, 167, 27, 0.16)'
                        : 'transparent',
                      color: isSelected ? 'var(--brass)' : 'rgba(250,248,244,0.72)',
                      fontSize: 11,
                      fontWeight: 600,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                    }}
                  >
                    {branch.name}
                  </button>
                );
              })}
            </div>

            <div className="consultation-showroom__body">
              <div className="consultation-showroom__row">
                <MapPin size={15} color="#F2A71B" style={{ flexShrink: 0, marginTop: 3 }} />
                <div>
                  <div className="tracked" style={{ color: 'rgba(250,248,244,0.48)', marginBottom: 2 }}>
                    Showroom Address
                  </div>
                  <div style={{ color: 'var(--ivory)' }}>{activeBranch.address}</div>
                  {activeBranch.landmark && (
                    <div style={{ fontSize: 12.5, color: 'rgba(250,248,244,0.62)', marginTop: 2 }}>
                      {activeBranch.landmark}
                    </div>
                  )}
                </div>
              </div>

              <div className="consultation-showroom__row">
                <Phone size={15} color="#F2A71B" style={{ flexShrink: 0, marginTop: 3 }} />
                <div>
                  <div className="tracked" style={{ color: 'rgba(250,248,244,0.48)', marginBottom: 4 }}>
                    Mobile / Direct Lines
                  </div>
                  <div
                    className="mono"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      gap: '4px 16px',
                      fontSize: 12.5,
                      color: 'var(--ivory)',
                    }}
                  >
                    {activeBranch.phones.map((p) => (
                      <a
                        key={p.number}
                        href={`tel:${p.number.replace(/[^0-9+]/g, '')}`}
                        style={{ color: 'var(--ivory)' }}
                      >
                        {p.number}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="consultation-showroom__row">
                <Mail size={15} color="#F2A71B" style={{ flexShrink: 0, marginTop: 3 }} />
                <div>
                  <div className="tracked" style={{ color: 'rgba(250,248,244,0.48)', marginBottom: 2 }}>
                    Email
                  </div>
                  <a
                    href={`mailto:${activeBranch.email}`}
                    className="mono"
                    style={{ color: 'var(--ivory)', fontSize: 13 }}
                  >
                    {activeBranch.email}
                  </a>
                </div>
              </div>

              <div
                className="consultation-showroom__row"
                style={{
                  paddingTop: 16,
                  borderTop: '1px solid rgba(250,248,244,0.12)',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <Clock size={14} color="#F2A71B" />
                  <span className="mono" style={{ fontSize: 11.5, color: 'rgba(250,248,244,0.82)' }}>
                    {activeBranch.hours}
                  </span>
                </div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
                  <a
                    href={activeBranch.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mono"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 11.5,
                      color: 'var(--moss)',
                    }}
                  >
                    <Navigation size={12} />
                    <span>Directions</span>
                  </a>

                  <a
                    href={activeBranch.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mono"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 11.5,
                      color: 'var(--brass)',
                    }}
                  >
                    <span>Facebook</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </div>
          </aside>

          {/* Right 50%: Direct Messenger Branch Launcher + One-Tap Directions */}
          <div className="consultation-form-wrap" style={{ gap: 16 }}>
            <div style={{ marginBottom: 4 }}>
              <span className="tracked" style={{ display: 'block', marginBottom: 6 }}>
                Instant Messenger &amp; Directions
              </span>
              <h3 className="display-title" style={{ fontSize: 28, color: 'var(--ink)' }}>
                Message Your <em>Nearest</em> Branch
              </h3>
              <p style={{ margin: '8px 0 0', fontSize: 14, color: '#524D43' }}>
                Tap Messenger to chat directly with our showroom team, or open Google Maps for
                turn-by-turn directions to any branch.
              </p>
            </div>

            <div style={{ display: 'grid', gap: 14 }}>
              {GEMINI_BRANCHES.map((branch, idx) => (
                <div
                  key={branch.id}
                  onMouseEnter={() => setSelectedBranchId(branch.id)}
                  className="branch-messenger-card"
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        marginBottom: 4,
                      }}
                    >
                      <span className="mono" style={{ fontSize: 11, color: 'var(--brass-deep)', fontWeight: 600 }}>
                        0{idx + 1}
                      </span>
                      <span
                        className="display-title"
                        style={{ fontSize: 20, color: 'var(--ink)' }}
                      >
                        {branch.name}
                      </span>
                      <span className="tracked" style={{ fontSize: 10 }}>
                        · {branch.region}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: '#524D43' }}>
                      {branch.address}
                      {branch.landmark ? ` — ${branch.landmark}` : ''}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                    <a
                      href={branch.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="branch-directions-btn"
                      title={`Get Google Maps directions to ${branch.name}`}
                      aria-label={`Get Google Maps directions to ${branch.name}`}
                    >
                      <Navigation size={14} />
                      <span>Map</span>
                    </a>

                    <a
                      href={branch.messengerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="branch-messenger-card__cta"
                    >
                      <MessageCircle size={15} />
                      <span>Messenger</span>
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
