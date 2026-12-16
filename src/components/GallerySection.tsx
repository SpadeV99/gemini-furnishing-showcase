import { useState } from 'react';
import {
  MoveHorizontal,
  MapPin,
  Layers,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  FolderOpen,
  Compass,
  Images,
} from 'lucide-react';
import { BEFORE_AFTER_SETS, type ShowcaseProject } from '../data/catalog';
import { Panorama360Viewer } from './Panorama360Viewer';

interface GallerySectionProps {
  projects: ShowcaseProject[];
  isLiveSynced: boolean;
  onOpenEstimate: () => void;
}

export function GallerySection({
  projects,
  isLiveSynced,
  onOpenEstimate,
}: GallerySectionProps) {
  const [viewMode, setViewMode] = useState<'360' | '2d'>('360');
  const [activeIdx, setActiveIdx] = useState(0);
  const [sliderPos, setSliderPos] = useState(50);
  const [spaceFilter, setSpaceFilter] = useState<'All' | 'Residential' | 'Commercial'>('All');
  const [showingBeforeIds, setShowingBeforeIds] = useState<Record<string, boolean>>({});

  const visibleSets = BEFORE_AFTER_SETS.filter((s) =>
    spaceFilter === 'All' ? true : s.spaceType === spaceFilter
  );

  const activeSet = BEFORE_AFTER_SETS[activeIdx] ?? BEFORE_AFTER_SETS[0];

  const handleSelectSet = (idx: number) => {
    setActiveIdx(idx);
    setSliderPos(50);
  };

  const handlePrev = () => {
    const nextIdx = (activeIdx - 1 + BEFORE_AFTER_SETS.length) % BEFORE_AFTER_SETS.length;
    handleSelectSet(nextIdx);
  };

  const handleNext = () => {
    const nextIdx = (activeIdx + 1) % BEFORE_AFTER_SETS.length;
    handleSelectSet(nextIdx);
  };

  return (
    <section id="gallery" className="section section--sand">
      <div className="container">
        <div className="section-header">
          <div className="section-header__left">
            <span className="tracked section-header__eyebrow">
              Architectural Transformation Studio
            </span>
            <h2 className="display-title section-header__title">
              Before &amp; After <em>Installations</em>
            </h2>
            <p className="section-header__subtitle">
              {viewMode === '360'
                ? 'Explore the complete Gemini Furnishing open-plan house in 360° — PVC Cove Ceiling, Calacatta UV Marble & Quadro Fluted walls, WPC Tubular Divider, Waterproof SPC Flooring, and Outdoor Decking & Spandrel Soffit.'
                : `Drag the divider across ${BEFORE_AFTER_SETS.length} bare-shell-to-finished transformations showcasing Gemini Furnishing PVC ceilings, Quadro fluted walls, and UV marble systems.`}
            </p>
          </div>

          <div className="gallery-header-controls">
            <div
              className="view-mode-switch"
              role="tablist"
              aria-label="Switch between 360 Street View and 2D Photo Sets"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === '360'}
                className={`view-mode-btn ${viewMode === '360' ? 'view-mode-btn--active' : ''}`}
                onClick={() => setViewMode('360')}
              >
                <Compass size={14} />
                <span>360° Street View</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === '2d'}
                className={`view-mode-btn ${viewMode === '2d' ? 'view-mode-btn--active' : ''}`}
                onClick={() => setViewMode('2d')}
              >
                <Images size={14} />
                <span>2D Photo Sets ({BEFORE_AFTER_SETS.length})</span>
              </button>
            </div>

            {viewMode === '2d' && (
              <div className="pkg-tabs" role="tablist" aria-label="Filter transformations by space">
                {(['All', 'Residential', 'Commercial'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={spaceFilter === tab}
                    className={`pkg-tab ${spaceFilter === tab ? 'pkg-tab--active' : ''}`}
                    onClick={() => {
                      setSpaceFilter(tab);
                      const firstMatch = BEFORE_AFTER_SETS.findIndex((s) =>
                        tab === 'All' ? true : s.spaceType === tab
                      );
                      if (firstMatch !== -1) handleSelectSet(firstMatch);
                    }}
                  >
                    {tab === 'All' ? `All ${BEFORE_AFTER_SETS.length} Sets` : tab}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {viewMode === '360' ? (
          <div style={{ marginBottom: 56 }}>
            <Panorama360Viewer onOpenEstimate={onOpenEstimate} />
          </div>
        ) : (
          <>
            {/* Main Interactive Slider + Dynamic Case Study Dossier */}
            <div className="ba-layout">
          <div className="ba-frame" aria-label={`Before and after comparison for ${activeSet.title}`}>
            <img
              src={activeSet.afterImage}
              alt={`Completed Gemini Furnishing installation — ${activeSet.title}`}
            />

            <div
              className="ba-before-clip"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            >
              <img
                src={activeSet.beforeImage}
                alt={`Bare concrete shell before installation — ${activeSet.title}`}
              />
            </div>

            <div className="ba-divider" style={{ left: `${sliderPos}%` }} />
            <div className="ba-handle" style={{ left: `${sliderPos}%` }} aria-hidden="true">
              <MoveHorizontal size={18} />
            </div>

            <span className="ba-label ba-label--left">Before · Bare Shell</span>
            <span className="ba-label ba-label--right">After · Gemini System</span>

            <input
              type="range"
              min={5}
              max={95}
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              className="ba-range"
              aria-label={`Slide to compare before and after for ${activeSet.title}`}
            />
          </div>

          <aside className="ba-dossier">
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <span className="tracked">
                  Set {activeSet.num} / {String(BEFORE_AFTER_SETS.length).padStart(2, '0')} · {activeSet.spaceType}
                </span>
                <div style={{ display: 'inline-flex', gap: 6 }}>
                  <button
                    type="button"
                    className="icon-btn icon-btn--light"
                    style={{ width: 30, height: 30 }}
                    onClick={handlePrev}
                    aria-label="Previous transformation"
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--light"
                    style={{ width: 30, height: 30 }}
                    onClick={handleNext}
                    aria-label="Next transformation"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              </div>

              <h3
                className="display-title"
                style={{ fontSize: 26, marginTop: 10, marginBottom: 6, color: 'var(--ink)' }}
              >
                {activeSet.title} · <em>{activeSet.emphasis}</em>
              </h3>

              <div
                className="tracked"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  marginBottom: 12,
                }}
              >
                <MapPin size={12} color="#C77E0A" />
                <span>{activeSet.location}</span>
              </div>

              <p style={{ fontSize: 13.5, color: '#524D43', margin: 0 }}>{activeSet.summary}</p>

              <div className="ba-dossier__metrics">
                <div className="metric-box">
                  <span className="mono metric-box__val">{activeSet.area}</span>
                  <span className="metric-box__lbl">Total Coverage</span>
                </div>
                <div className="metric-box">
                  <span className="mono metric-box__val">{activeSet.duration}</span>
                  <span className="metric-box__lbl">Install Time</span>
                </div>
                <div className="metric-box">
                  <span className="mono metric-box__val" style={{ fontSize: 14 }}>
                    {activeSet.ceilingPkg}
                  </span>
                  <span className="metric-box__lbl">Ceiling Spec</span>
                </div>
                <div className="metric-box">
                  <span className="mono metric-box__val" style={{ fontSize: 14 }}>
                    {activeSet.wallPkg}
                  </span>
                  <span className="metric-box__lbl">Wall Spec</span>
                </div>
              </div>
            </div>

            <button type="button" className="btn btn--primary" onClick={onOpenEstimate}>
              <span>Book Site Measurement</span>
              <ArrowUpRight size={15} />
            </button>
          </aside>
        </div>

        {/* 10-Set Thumbnail Selector Grid */}
        <div style={{ marginBottom: 56 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
            }}
          >
            <span
              className="tracked"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <SlidersHorizontal size={12} color="#C77E0A" />
              Select any of the {BEFORE_AFTER_SETS.length} Before &amp; After sets to inspect
            </span>
            <span className="mono" style={{ fontSize: 11.5, color: 'var(--stone)' }}>
              CLICK TO LOAD IN SLIDER
            </span>
          </div>

          <div className="ba-thumb-grid">
            {visibleSets.map((set) => {
              const globalIdx = BEFORE_AFTER_SETS.findIndex((item) => item.id === set.id);
              const isSelected = globalIdx === activeIdx;
              return (
                <button
                  key={set.id}
                  type="button"
                  onClick={() => handleSelectSet(globalIdx)}
                  className={`ba-thumb-card ${isSelected ? 'ba-thumb-card--active' : ''}`}
                >
                  <div className="ba-thumb-card__media">
                    <img src={set.afterImage} alt={set.title} loading="lazy" />
                    <span className="mono ba-thumb-card__num">{set.num}</span>
                  </div>
                  <div className="ba-thumb-card__body">
                    <div className="ba-thumb-card__title">{set.title}</div>
                    <div className="mono ba-thumb-card__meta">
                      {set.area} · {set.spaceType}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
          </>
        )}

        {/* Completed Field Installations Grid */}
        <div
          style={{
            paddingTop: 40,
            borderTop: '1px solid var(--line)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              marginBottom: 24,
            }}
          >
            <div>
              <span className="tracked section-header__eyebrow">Field Portfolio</span>
              <h3 className="display-title" style={{ fontSize: 28, color: 'var(--ink)' }}>
                Recent Completed <em>Installations</em>
              </h3>
            </div>
            <span className={`badge ${isLiveSynced ? 'badge--stock' : 'badge--brass'}`}>
              {isLiveSynced ? 'Live Portfolio Feed' : 'Verified Field Work'}
            </span>
          </div>

          {projects.length === 0 ? (
            <div
              style={{
                backgroundColor: 'var(--ivory)',
                border: '1px dashed var(--line)',
                borderRadius: 'var(--radius)',
                padding: '52px 24px',
                textAlign: 'center',
              }}
            >
              <FolderOpen
                size={32}
                color="#8A8578"
                style={{ margin: '0 auto 12px', display: 'block' }}
              />
              <h4
                className="display-title"
                style={{ fontSize: 22, color: 'var(--ink)', marginBottom: 6 }}
              >
                Nothing Here at the Moment
              </h4>
              <p
                style={{
                  margin: '0 auto',
                  maxWidth: 440,
                  fontSize: 13.5,
                  color: 'var(--stone)',
                }}
              >
                Completed Gemini Furnishing installations will be showcased here soon.
              </p>
            </div>
          ) : (
            <div className="gallery-grid">
              {projects.map((project) => {
                const isBefore = Boolean(project.beforeImage && showingBeforeIds[project.id]);
                const activeImg = isBefore && project.beforeImage ? project.beforeImage : project.image;
                return (
                  <article key={project.id} className="gallery-card">
                    <div className="gallery-card__img" style={{ position: 'relative' }}>
                      <img src={activeImg} alt={project.title} loading="lazy" />
                      {project.beforeImage && (
                        <button
                          type="button"
                          className="gallery-ba-pill"
                          onClick={() =>
                            setShowingBeforeIds((prev) => ({
                              ...prev,
                              [project.id]: !prev[project.id],
                            }))
                          }
                        >
                          {isBefore ? 'Viewing: Before · Tap for After' : 'Viewing: After · Tap for Before'}
                        </button>
                      )}
                    </div>
                    <div className="gallery-card__body">
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          marginBottom: 8,
                        }}
                      >
                        <span
                          className="tracked"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                        >
                          <MapPin size={12} color="#C77E0A" />
                          {project.location}
                        </span>
                        <span className="mono" style={{ fontSize: 11.5, color: 'var(--ink-soft)' }}>
                          {project.area} · {project.duration}
                        </span>
                      </div>
                      <h4
                        className="display-title"
                        style={{ fontSize: 20, color: 'var(--ink)', marginBottom: 6 }}
                      >
                        {project.title}
                      </h4>
                      <p
                        className="mono"
                        style={{
                          margin: 0,
                          fontSize: 12,
                          color: 'var(--stone)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Layers size={13} color="#C77E0A" />
                        <span>{project.system}</span>
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
