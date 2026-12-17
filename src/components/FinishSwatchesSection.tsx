import { useState } from 'react';
import { ArrowRight, Layers, ShieldCheck, Sparkles } from 'lucide-react';

interface FinishItem {
  id: string;
  code: string;
  name: string;
  family: 'Woodgrain & Fluted' | 'UV Marble Stone' | 'Matte Architectural';
  hex: string;
  textureCss: string;
  sheen: string;
  bestFor: string;
  specNote: string;
}

const ARCHITECTURAL_FINISHES: FinishItem[] = [
  {
    id: 'fin-ivory',
    code: 'GF-01',
    name: 'Matte Ivory',
    family: 'Matte Architectural',
    hex: '#F3EFE6',
    textureCss: 'linear-gradient(135deg, #FAF8F4 0%, #EFEAE0 55%, #E6DFD1 100%)',
    sheen: 'Ultra-Matte Architectural',
    bestFor: 'PVC Plain, Drop & Cove Ceilings',
    specNote: '8mm Virgin PVC · Non-Yellowing UV Film',
  },
  {
    id: 'fin-blonde-oak',
    code: 'GF-02',
    name: 'Natural Blonde Oak',
    family: 'Woodgrain & Fluted',
    hex: '#D8C3A5',
    textureCss:
      'repeating-linear-gradient(90deg, #D8C3A5 0px, #D8C3A5 14px, #C7AE8B 14px, #C7AE8B 18px)',
    sheen: 'Satin Embossed Grain',
    bestFor: 'Quadro Fluted Walls & SPC Flooring',
    specNote: '24mm Quadro Profile · 4mm Rigid SPC',
  },
  {
    id: 'fin-warm-teak',
    code: 'GF-03',
    name: 'Warm Teak',
    family: 'Woodgrain & Fluted',
    hex: '#A66E3E',
    textureCss:
      'repeating-linear-gradient(90deg, #A66E3E 0px, #A66E3E 14px, #89562C 14px, #89562C 18px)',
    sheen: 'Natural Warm Satin',
    bestFor: 'Tubular Dividers, Soffit Spandrels & Headboards',
    specNote: '3-in-1 Spandrel · WPC Tubular · Quadro',
  },
  {
    id: 'fin-dark-walnut',
    code: 'GF-04',
    name: 'Dark Walnut',
    family: 'Woodgrain & Fluted',
    hex: '#4B3423',
    textureCss:
      'repeating-linear-gradient(90deg, #4B3423 0px, #4B3423 14px, #352317 14px, #352317 18px)',
    sheen: 'Deep Architectural Matte',
    bestFor: 'Cove Ceiling Accents, Feature Walls & Decking',
    specNote: 'Termite-Proof WPC & Virgin PVC Core',
  },
  {
    id: 'fin-charcoal',
    code: 'GF-05',
    name: 'Smoked Charcoal',
    family: 'Matte Architectural',
    hex: '#242528',
    textureCss:
      'repeating-linear-gradient(90deg, #242528 0px, #242528 14px, #17181B 14px, #17181B 18px)',
    sheen: 'Low-Reflectance Matte',
    bestFor: 'Exterior Cladding, Home Theaters & Trims',
    specNote: 'ASA Weather-Resistant & Anodized Profiles',
  },
  {
    id: 'fin-calacatta',
    code: 'GF-06',
    name: 'Calacatta Gold',
    family: 'UV Marble Stone',
    hex: '#EFECE4',
    textureCss:
      'linear-gradient(125deg, #FAF9F6 0%, #EDE9DF 38%, rgba(242,167,27,0.28) 49%, #F5F2EB 62%, #E3DDD0 100%)',
    sheen: 'Mirror High-Gloss UV',
    bestFor: 'TV Feature Walls, Lobbies & Reception Desks',
    specNote: '1.22m × 2.44m × 3mm UV Cured Marble Sheet',
  },
  {
    id: 'fin-nero',
    code: 'GF-07',
    name: 'Nero Marquina',
    family: 'UV Marble Stone',
    hex: '#18191C',
    textureCss:
      'linear-gradient(128deg, #1B1C20 0%, #121214 44%, rgba(242,167,27,0.34) 51%, #1E2025 58%, #111113 100%)',
    sheen: 'Mirror High-Gloss UV',
    bestFor: 'Executive Suites & Statement Accent Walls',
    specNote: 'Scratch-Resistant UV Clearcoat · Zero Grout',
  },
  {
    id: 'fin-travertine',
    code: 'GF-08',
    name: 'Warm Travertine',
    family: 'UV Marble Stone',
    hex: '#D6C8B4',
    textureCss:
      'linear-gradient(180deg, #E2D6C5 0%, #D6C8B4 45%, #C9B9A2 72%, #DDD1BF 100%)',
    sheen: 'Soft Polished Stone',
    bestFor: 'Waterproof Bathrooms, Spas & Living Walls',
    specNote: '100% Moisture-Proof SPC/PVC Core',
  },
];

interface FinishSwatchesSectionProps {
  onBookConsultation: () => void;
}

export function FinishSwatchesSection({ onBookConsultation }: FinishSwatchesSectionProps) {
  const [activeId, setActiveId] = useState(ARCHITECTURAL_FINISHES[2].id);

  const active =
    ARCHITECTURAL_FINISHES.find((f) => f.id === activeId) ?? ARCHITECTURAL_FINISHES[0];

  return (
    <section id="finishes" className="section section--dark">
      <div className="container">
        <div className="section-header">
          <div className="section-header__left">
            <span className="tracked section-header__eyebrow" style={{ color: 'var(--brass)' }}>
              Tactile Surface Library
            </span>
            <h2 className="display-title section-header__title">
              Architectural <em>Finishes</em>
            </h2>
            <p
              className="section-header__subtitle"
              style={{ color: 'rgba(250, 248, 244, 0.7)' }}
            >
              Inspect our curated palette of matte PVC ceiling tones, Quadro fluted woodgrains,
              and high-gloss UV marble slabs — physical samples available at all 3 branches.
            </p>
          </div>
          <span className="mono tracked" style={{ color: 'rgba(250, 248, 244, 0.62)' }}>
            {ARCHITECTURAL_FINISHES.length} SIGNATURE SWATCHES
          </span>
        </div>

        <div className="finishes-layout">
          {/* Left: Clickable Swatch Tiles */}
          <div className="finishes-grid" role="tablist" aria-label="Select architectural finish">
            {ARCHITECTURAL_FINISHES.map((finish) => {
              const isSelected = finish.id === active.id;
              return (
                <button
                  key={finish.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(finish.id)}
                  className={`finish-tile ${isSelected ? 'finish-tile--active' : ''}`}
                >
                  <div
                    className="finish-tile__plate"
                    style={{ background: finish.textureCss }}
                    aria-hidden="true"
                  />
                  <div className="finish-tile__meta">
                    <span className="mono finish-tile__code">{finish.code}</span>
                    <span className="finish-tile__name">{finish.name}</span>
                    <span className="finish-tile__family">{finish.family}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Active Finish Spotlight Plate */}
          <aside className="finish-preview">
            <div
              className="finish-preview__plate"
              style={{ background: active.textureCss }}
              aria-hidden="true"
            >
              <span className="mono finish-preview__badge">{active.code} · {active.family}</span>
            </div>

            <div className="finish-preview__body">
              <h3 className="display-title" style={{ fontSize: 28, color: 'var(--ivory)', marginBottom: 8 }}>
                {active.name}
              </h3>

              <div className="finish-preview__specs">
                <div className="finish-preview__row">
                  <Sparkles size={14} color="#F2A71B" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div className="tracked" style={{ color: 'rgba(250,248,244,0.48)' }}>
                      Surface Sheen
                    </div>
                    <div style={{ color: 'var(--ivory)', fontSize: 13.5 }}>{active.sheen}</div>
                  </div>
                </div>

                <div className="finish-preview__row">
                  <Layers size={14} color="#F2A71B" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div className="tracked" style={{ color: 'rgba(250,248,244,0.48)' }}>
                      Recommended Applications
                    </div>
                    <div style={{ color: 'var(--ivory)', fontSize: 13.5 }}>{active.bestFor}</div>
                  </div>
                </div>

                <div className="finish-preview__row">
                  <ShieldCheck size={14} color="#14B8A6" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div className="tracked" style={{ color: 'rgba(250,248,244,0.48)' }}>
                      Material Spec
                    </div>
                    <div className="mono" style={{ color: 'rgba(250,248,244,0.85)', fontSize: 12.5 }}>
                      {active.specNote}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn btn--brass"
                style={{ width: '100%', marginTop: 20 }}
                onClick={onBookConsultation}
              >
                <span>Request {active.name} Sample Viewing</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
