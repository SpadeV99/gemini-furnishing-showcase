import { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ExternalLink,
  ArrowUpRight,
} from 'lucide-react';
import { GEMINI_BRANCHES } from '../data/branches';

export function ConsultationSection() {
  const [selectedBranchId, setSelectedBranchId] = useState(GEMINI_BRANCHES[0].id);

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
              on Facebook Messenger for site measurement, design advice, and sample viewing.
            </p>
          </div>
        </div>

        <div className="consultation-split">
          {/* Left 50%: Direct Inquiries / Branch Showroom & Desk */}
          <aside className="consultation-showroom">
            <div className="consultation-showroom__media">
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
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <Clock size={15} color="#F2A71B" />
                  <span className="mono" style={{ fontSize: 12, color: 'rgba(250,248,244,0.82)' }}>
                    {activeBranch.hours}
                  </span>
                </div>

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
                  <span>Facebook Page</span>
                  <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </aside>

          {/* Right 50%: Direct Messenger Branch Launcher (No Form Friction) */}
          <div className="consultation-form-wrap" style={{ gap: 16 }}>
            <div style={{ marginBottom: 4 }}>
              <span className="tracked" style={{ display: 'block', marginBottom: 6 }}>
                Instant Messenger Consultation
              </span>
              <h3 className="display-title" style={{ fontSize: 28, color: 'var(--ink)' }}>
                Message Your <em>Nearest</em> Branch
              </h3>
              <p style={{ margin: '8px 0 0', fontSize: 14, color: '#524D43' }}>
                Tap any branch below to open Facebook Messenger directly with our showroom
                coordinators.
              </p>
            </div>

            <div style={{ display: 'grid', gap: 14 }}>
              {GEMINI_BRANCHES.map((branch, idx) => (
                <a
                  key={branch.id}
                  href={branch.messengerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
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

                  <span className="branch-messenger-card__cta">
                    <MessageCircle size={15} />
                    <span>Messenger</span>
                    <ArrowUpRight size={14} />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
