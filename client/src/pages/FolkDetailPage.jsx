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
} from 'lucide-react';
import { folkFormService } from '../services/folkFormService';
import { planService } from '../services/planService';
import { useAsync } from '../hooks/useAsync';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { PlanFormModal } from '../components/planner/PlanFormModal';
import './FolkDetailPage.css';

export function FolkDetailPage({ showToast }) {
  const { identifier } = useParams();
  const navigate = useNavigate();
  const [planModalOpen, setPlanModalOpen] = useState(false);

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
              <MapPin size={12} /> {form.originPlace} ({form.region})
            </Badge>
          </div>

          <Button onClick={() => setPlanModalOpen(true)}>
            <CalendarPlus size={17} />
            <span>Plan This Performance</span>
          </Button>
        </div>

        <h1 className="folk-hero__title">{form.title}</h1>
        <p className="folk-hero__summary">{form.summary}</p>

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
