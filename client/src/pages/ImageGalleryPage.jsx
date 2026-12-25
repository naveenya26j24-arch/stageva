import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Image as ImageIcon,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X,
  ExternalLink,
} from 'lucide-react';
import { galleryService } from '../services/galleryService';
import { useAsync } from '../hooks/useAsync';
import { useDebounce } from '../hooks/useDebounce';
import { SearchFilterBar } from '../components/common/SearchFilterBar';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { CategoryIllustration } from '../components/common/FolkIllustrations';
import './ImageGalleryPage.css';

const GALLERY_CATEGORIES = [
  'All',
  'Folk Dance',
  'Folk Theatre',
  'Percussion Ensemble',
  'Ritual & Narrative',
  'Costume & Craft',
];

export function ImageGalleryPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [failedImages, setFailedImages] = useState({});
  const debouncedSearch = useDebounce(search, 220);

  const { data: images, loading, error } = useAsync(
    () => galleryService.list({ search: debouncedSearch, category }),
    [debouncedSearch, category]
  );

  const groupedImages = useMemo(() => {
    const groups = new Map();
    (images || []).forEach((item) => {
      if (!groups.has(item.category)) {
        groups.set(item.category, []);
      }
      groups.get(item.category).push(item);
    });
    return Array.from(groups.entries());
  }, [images]);

  function openViewer(item) {
    setSelected(item);
    setZoom(1);
  }

  return (
    <div className="container page-section stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="page-eyebrow">
            <ImageIcon size={14} /> Cultural Visual Archive
          </span>
          <h1 className="page-title">Indian Folk Performance Gallery</h1>
          <p className="page-subtitle">
            Browse licensed folk performance photographs grouped by category with full-screen
            zoom viewing and complete source attribution.
          </p>
        </div>
        <Link to="/guides">
          <Button variant="outline">Back to Learning Hub</Button>
        </Link>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search photographs by folk form, state, or caption..."
        onReset={() => {
          setSearch('');
          setCategory('All');
        }}
        filters={[
          { label: 'Categories', value: category, onChange: setCategory, options: GALLERY_CATEGORIES },
        ]}
      />

      {error ? <div className="error-banner">{error}</div> : null}

      {loading ? (
        <LoadingSpinner label="Loading folk photo gallery..." />
      ) : groupedImages.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No photographs match your filter"
          description="Try another category or clear your search term."
        />
      ) : (
        <div className="stack-lg">
          {groupedImages.map(([groupName, items]) => (
            <section key={groupName} className="gallery-group">
              <h2 className="gallery-group__title">{groupName}</h2>
              <div className="gallery-grid">
                {items.map((item) => (
                  <Card
                    key={item._id}
                    interactive
                    className="gallery-card"
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => openViewer(item)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openViewer(item);
                        }
                      }}
                    >
                      <div className="gallery-card__frame">
                        {!failedImages[item._id] ? (
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            loading="lazy"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [item._id]: true }))
                            }
                          />
                        ) : (
                          <CategoryIllustration category={item.category} />
                        )}
                        <span className="gallery-card__zoom-pill" aria-hidden="true">
                          <Maximize2 size={15} />
                        </span>
                      </div>

                      <div className="gallery-card__body">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Badge tone="secondary">{item.state || item.region}</Badge>
                          <Badge tone="neutral">{item.license}</Badge>
                        </div>
                        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.22rem' }}>
                          {item.title}
                        </h3>
                        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                          {item.caption}
                        </p>
                        <span className="gallery-card__attribution">
                          Attribution: {item.attribution}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {selected ? (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
        >
          <div className="lightbox-toolbar">
            <div>
              <strong style={{ fontSize: '1.1rem' }}>{selected.title}</strong>
              <span style={{ marginLeft: 10, opacity: 0.75, fontSize: '0.85rem' }}>
                {selected.state || selected.region} · {selected.license}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
                aria-label="Zoom out"
              >
                <ZoomOut size={15} />
              </Button>
              <span style={{ minWidth: 48, textAlign: 'center', fontSize: '0.85rem' }}>
                {Math.round(zoom * 100)}%
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}
                aria-label="Zoom in"
              >
                <ZoomIn size={15} />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setZoom(1)}
                aria-label="Reset zoom"
              >
                <RotateCcw size={15} />
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setSelected(null)}
                aria-label="Close fullscreen view"
              >
                <X size={16} />
                <span>Close</span>
              </Button>
            </div>
          </div>

          <div className="lightbox-stage">
            <img
              src={selected.imageUrl}
              alt={selected.title}
              style={{ transform: `scale(${zoom})` }}
            />
          </div>

          <div className="lightbox-footer">
            <span>
              {selected.caption} — Attribution: <strong>{selected.attribution}</strong> ({selected.license})
            </span>
            <a
              href={selected.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#ffd788', display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}
            >
              <span>Original Wikimedia Source</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}
