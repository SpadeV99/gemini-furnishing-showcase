import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { INSTALLATION_PACKAGES, type InstallationPackage } from '../data/catalog';

interface PackagesSectionProps {
  onBookPackage: (pkg: InstallationPackage) => void;
}

export function PackagesSection({ onBookPackage }: PackagesSectionProps) {
  const [filter, setFilter] = useState<'all' | 'ceiling' | 'wall'>('all');

  const filtered = INSTALLATION_PACKAGES.filter((pkg) =>
    filter === 'all' ? true : pkg.category === filter
  );

  return (
    <section id="packages" className="section section--ivory">
      <div className="container">
        <div className="section-header">
          <div className="section-header__left">
            <span className="tracked section-header__eyebrow">
              Turnkey Architectural Systems
            </span>
            <h2 className="display-title section-header__title">
              Installation <em>Packages</em>
            </h2>
            <p className="section-header__subtitle">
              Six curated supply-and-install systems covering precision PVC ceiling elevations
              and architectural wall cladding — crafted with concealed galvanized framing and
              anodized trim profiles.
            </p>
          </div>

          <div className="pkg-tabs" role="tablist" aria-label="Filter installation packages">
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              className={`pkg-tab ${filter === 'all' ? 'pkg-tab--active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All 6 Packages
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'ceiling'}
              className={`pkg-tab ${filter === 'ceiling' ? 'pkg-tab--active' : ''}`}
              onClick={() => setFilter('ceiling')}
            >
              PVC Ceilings (3)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'wall'}
              className={`pkg-tab ${filter === 'wall' ? 'pkg-tab--active' : ''}`}
              onClick={() => setFilter('wall')}
            >
              Wall Systems (3)
            </button>
          </div>
        </div>

        <div className="packages-grid">
          {filtered.map((pkg, idx) => (
            <article
              key={pkg.id}
              className={`package-card ${pkg.featured ? 'package-card--featured' : ''}`}
            >
              <div>
                <div className="package-card__media">
                  <img src={pkg.image} alt={pkg.name} loading="lazy" />
                  <div className="package-card__scrim" aria-hidden="true" />
                  <span className="mono package-card__code">
                    {String(idx + 1).padStart(2, '0')} · {pkg.code}
                  </span>
                  {pkg.featured && (
                    <span className="package-card__tag">Signature</span>
                  )}
                </div>

                <div className="package-card__body">
                  <div className="package-card__kicker">
                    <span className="tracked">
                      {pkg.category === 'ceiling'
                        ? 'PVC Ceiling System'
                        : 'Architectural Wall System'}
                    </span>
                  </div>

                  <h3 className="display-title package-card__title">{pkg.name}</h3>
                  <p className="package-card__desc">{pkg.tagline}</p>

                  <div className="package-card__rule" aria-hidden="true" />

                  <div className="package-card__matrix">
                    {pkg.highlights.map((item) => (
                      <div key={item.label} className="package-card__cell">
                        <span className="package-card__cell-label">{item.label}</span>
                        <span className="package-card__cell-val">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="package-card__footer">
                <span className="package-card__footer-note">
                  Turnkey · Free Site Assessment
                </span>
                <button
                  type="button"
                  className="package-card__cta"
                  onClick={() => onBookPackage(pkg)}
                >
                  <span>Book Consultation</span>
                  <ArrowRight size={14} />
                </button>
              </div>
              <div className="package-card__gold-line" aria-hidden="true" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
