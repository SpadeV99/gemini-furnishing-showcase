import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';

interface HeroProps {
  onOpenConsultation: () => void;
}

const HERO_PLATES = [
  {
    num: '01',
    label: 'PVC Cove Ceiling & UV Marble',
    caption: '3000K Recessed Perimeter Cove · Quadro Walnut Fluting',
    src: '/images/hero-interior.jpg',
  },
  {
    num: '02',
    label: 'Multi-Tier Cove Elevation',
    caption: 'Matte Ivory & Warm Woodgrain PVC · Concealed 0.40mm Grid',
    src: '/images/pkg-ceiling-cove.jpg',
  },
  {
    num: '03',
    label: 'Calacatta UV & Fluted Wall',
    caption: 'Bookmatched 3mm UV Marble · Anodized Matte Black Trim',
    src: '/images/pkg-wall-combined.jpg',
  },
];

export function Hero({ onOpenConsultation }: HeroProps) {
  const [plateIdx, setPlateIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPlateIdx((prev) => (prev + 1) % HERO_PLATES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_PLATES[plateIdx];

  return (
    <section id="top" className="hero-editorial">
      <div className="hero-editorial__left">
        <div className="hero-editorial__top-meta">
          <span className="hero-editorial__line" aria-hidden="true" />
          <span className="tracked" style={{ color: 'rgba(250, 248, 244, 0.58)' }}>
            Architectural Surfaces &amp; Framing
          </span>
        </div>

        <div className="hero-editorial__main">
          <h1 className="display-title hero-editorial__title">
            Refined <em>Ceilings</em>
            <br />
            &amp; Architectural
            <br />
            Wall Systems
          </h1>

          <p className="hero-editorial__lead">
            Precision PVC ceiling elevations, Quadro fluted walls, high-gloss UV marble
            boards, and galvanized steel framing — supplied and installed turnkey.
          </p>

          <div className="hero-editorial__actions">
            <a href="#packages" className="btn btn--brass">
              <span>View Packages</span>
              <ArrowRight size={15} />
            </a>
            <button
              type="button"
              className="hero-editorial__link"
              onClick={onOpenConsultation}
            >
              <span>Book a Consultation</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <div className="hero-editorial__index">
          <span className="mono">01 PVC Ceilings</span>
          <span className="mono">02 Quadro Fluted</span>
          <span className="mono">03 UV Marble</span>
          <span className="mono">04 Metal Framing</span>
        </div>
      </div>

      <div className="hero-editorial__right">
        {HERO_PLATES.map((plate, idx) => (
          <img
            key={plate.num}
            src={plate.src}
            alt={plate.label}
            className={`hero-editorial__img ${idx === plateIdx ? 'is-active' : ''}`}
          />
        ))}
        <div className="hero-editorial__photo-fade" aria-hidden="true" />

        <div className="hero-editorial__caption-bar">
          <div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--brass)', marginBottom: 3 }}>
              {current.num} / 0{HERO_PLATES.length} — {current.label}
            </div>
            <div style={{ fontSize: 12.5, color: 'rgba(250, 248, 244, 0.78)' }}>
              {current.caption}
            </div>
          </div>

          <div className="hero-editorial__dots" role="tablist" aria-label="Hero showcase plates">
            {HERO_PLATES.map((plate, idx) => (
              <button
                key={plate.num}
                type="button"
                role="tab"
                aria-selected={idx === plateIdx}
                aria-label={`Show ${plate.label}`}
                className={`hero-editorial__dot ${idx === plateIdx ? 'is-active' : ''}`}
                onClick={() => setPlateIdx(idx)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
