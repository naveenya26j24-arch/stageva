import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarPlus,
  Clock,
  MapPin,
  Music,
  Shirt,
  Sparkles,
  Users,
  LayoutGrid,
  ExternalLink,
  PlayCircle,
  BookOpen,
} from 'lucide-react';
import { folkFormService } from '../services/folkFormService';
import { planService } from '../services/planService';
import { useAsync } from '../hooks/useAsync';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { BookmarkButton } from '../components/common/BookmarkButton';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { CategoryIllustration } from '../components/common/FolkIllustrations';
import { PlanFormModal } from '../components/planner/PlanFormModal';
import './FolkDetailPage.css';

export function FolkDetailPage({ showToast }) {
  const { identifier } = useParams();
  const navigate = useNavigate();
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const {
    data: form,
    loading,
    error,
  } = useAsync(() => folkFormService.getByIdentifier(identifier), [identifier]);

  const handleCreatePlan = async (payload) => {
    const created = await planService.create(payload);
    showToast(`Created performance plan "${created.title}".`);
    navigate(`/planner/${created._id}`);
  };

  if (loading) {
    return (
      <div className="container page-section">
        <LoadingSpinner label="Loading folk tradition details..." />
      </div>
    );
  }

  if (error || !form) {
    return (
      <div className="container page-section stack-md">
        <div className="error-banner">{error || 'Folk performance form not found.'}</div>
        <div>
          <Link to="/explore">
            <Button variant="outline">
              <ArrowLeft size={16} /> Back to Explore
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section">
      <Link to="/explore" className="detail-back">
        <ArrowLeft size={16} /> Back to all folk forms
      </Link>

      <div className="folk-hero" style={{ borderTopColor: form.accentColor }}>
        <div className="folk-hero__top">
          <div className="folk-hero__badges">
            <Badge tone="primary">{form.category}</Badge>
            <Badge tone="secondary">{form.difficulty}</Badge>
            <Badge tone="neutral">
              <MapPin size={12} /> {form.originPlace}
              {form.state ? ` • ${form.state}` : ''} ({form.region})
            </Badge>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <BookmarkButton
              itemType="performance"
              itemId={form._id}
              title={form.title}
              subtitle={`${form.originPlace} (${form.region})`}
              category={form.category}
              routePath={`/explore/${form.slug}`}
              size="md"
              showToast={showToast}
            />
            {form.videoUrl ? (
              <a href={form.videoUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline">
                  <PlayCircle size={17} />
                  <span>Watch Reference Video</span>
                </Button>
              </a>
            ) : null}
            <Button onClick={() => setPlanModalOpen(true)}>
              <CalendarPlus size={17} />
              <span>Plan This Performance</span>
            </Button>
          </div>
        </div>

        <h1 className="folk-hero__title">{form.title}</h1>
        <p className="folk-hero__summary">{form.summary}</p>

        {form.imageUrl && !imgFailed ? (
          <div className="folk-hero__media">
            <img
              src={form.imageUrl}
              alt={`${form.title} folk performance`}
              onError={() => setImgFailed(true)}
            />
            <div className="folk-hero__caption">
              <span>{form.imageAttribution || 'Verified Cultural Archive Image'}</span>
              {form.imageSourceUrl ? (
                <a href={form.imageSourceUrl} target="_blank" rel="noopener noreferrer">
                  View Image Source <ExternalLink size={12} style={{ display: 'inline' }} />
                </a>
              ) : null}
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 18 }}>
            <CategoryIllustration category={form.category} accentColor={form.accentColor} />
          </div>
        )}

        <div className="folk-hero__facts">
          <div>
            <Clock size={16} />
            <span>Prep Timeline: {form.estimatedPrepWeeks} weeks</span>
          </div>
          <div>
            <Users size={16} />
            <span>Ideal Group: {form.idealGroupSize}</span>
          </div>
        </div>
      </div>

      <div className="detail-grid">
        <article className="detail-card">
          <h2>Origin &amp; Heritage</h2>
          <p>{form.originHistory}</p>
          <h3>Cultural Significance</h3>
          <p>{form.culturalSignificance}</p>
        </article>

        <article className="detail-card">
          <h2>
            <LayoutGrid size={18} /> Stage Formation &amp; Rhythm
          </h2>
          <h3>Stage Layout</h3>
          <p>{form.stageFormation || 'Flexible stage formation depending on ensemble size.'}</p>
          <h3>Rhythm &amp; Tempo</h3>
          <p>{form.rhythmAndTempo || 'Traditional folk cycle led by percussion cues.'}</p>
        </article>

        <article className="detail-card">
          <h2>
            <Music size={18} /> Traditional Instruments
          </h2>
          {form.instruments?.length ? (
            <ul className="detail-list">
              {form.instruments.map((inst) => (
                <li key={inst}>{inst}</li>
              ))}
            </ul>
          ) : (
            <p>Acoustic folk accompaniment.</p>
          )}
        </article>

        <article className="detail-card">
          <h2>
            <Shirt size={18} /> Costumes &amp; Props
          </h2>
          {form.costumesAndProps?.length ? (
            <ul className="detail-list">
              {form.costumesAndProps.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p>Traditional regional performance attire.</p>
          )}
        </article>

        {form.references?.length > 0 ? (
          <article className="detail-card">
            <h2>
              <ExternalLink size={18} /> Cultural References
            </h2>
            <div className="detail-references">
              {form.references.map((ref, idx) => (
                <a
                  key={idx}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="detail-ref-link"
                >
                  <span>
                    {ref.title}
                    {ref.source ? ` (${ref.source})` : ''}
                  </span>
                  <ExternalLink size={15} />
                </a>
              ))}
            </div>
          </article>
        ) : null}

        {form.relatedResources?.length > 0 ? (
          <article className="detail-card">
            <h2>
              <BookOpen size={18} /> Related Stagecraft Guides
            </h2>
            <div className="detail-references">
              {form.relatedResources.map((guide) => (
                <Link key={guide._id} to="/guides" className="detail-ref-link">
                  <span>{guide.title}</span>
                  <Badge tone="secondary">{guide.category}</Badge>
                </Link>
              ))}
            </div>
          </article>
        ) : null}
      </div>

      {form.rehearsalTips?.length > 0 && (
        <section className="detail-tips">
          <h2>
            <Sparkles size={18} /> Rehearsal Tips for Learners
          </h2>
          <ul className="detail-tips__list">
            {form.rehearsalTips.map((tip, index) => (
              <li key={index}>{tip}</li>
            ))}
          </ul>
        </section>
      )}

      <PlanFormModal
        isOpen={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
        onSubmit={handleCreatePlan}
        folkForms={[form]}
        defaultFolkFormId={form._id}
      />
    </div>
  );
}
