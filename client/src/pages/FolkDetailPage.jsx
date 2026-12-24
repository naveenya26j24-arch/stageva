import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarPlus,
  Clock,
  MapPin,
  Music,
  Shirt,
  Users,
  Sparkles,
} from 'lucide-react';
import { stagevaApi } from '../api/client';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Badge from '../components/common/Badge';
import CreatePlanModal from '../components/planner/CreatePlanModal';

export default function FolkDetailPage() {
  const { identifier } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [planModalOpen, setPlanModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    stagevaApi
      .getFolkForm(identifier)
      .then((res) => {
        if (active) setForm(res.data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Folk performance form not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [identifier]);

  async function handleCreatePlan(payload) {
    const res = await stagevaApi.createPlan(payload);
    navigate(`/planner/${res.data._id}`);
  }

  if (loading) {
    return <LoadingSpinner label="Loading folk tradition guide..." />;
  }

  if (error || !form) {
    return (
      <div className="container stack-md">
        <Link to="/explore" className="btn btn-secondary" style={{ width: 'fit-content' }}>
          <ArrowLeft size={16} />
          <span>Back to Explorer</span>
        </Link>
        <div className="alert-error">{error || 'Folk form could not be loaded.'}</div>
      </div>
    );
  }

  return (
    <div className="container stack-lg">
      <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
        <Link to="/explore" className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>All Folk Forms</span>
        </Link>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setPlanModalOpen(true)}
        >
          <CalendarPlus size={17} />
          <span>Plan a {form.title} Performance</span>
        </button>
      </div>

      <section className="card">
        <div
          className="card-accent-strip"
          style={{ backgroundColor: form.accentColor || 'var(--brand-terracotta)' }}
        />
        <div className="card-body stack-md">
          <div className="row-wrap">
            <Badge variant="info">{form.category}</Badge>
            <Badge variant="warning">{form.difficulty}</Badge>
            <Badge variant="outline">
              <MapPin size={12} /> {form.originPlace} • {form.region}
            </Badge>
          </div>

          <div>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}>{form.title}</h1>
            <p style={{ fontSize: '1.06rem', color: 'var(--ink-secondary)', marginBottom: 0 }}>
              {form.summary}
            </p>
          </div>

          <div className="row-wrap" style={{ gap: '1.5rem', color: 'var(--ink-secondary)' }}>
            <span className="row-wrap">
              <Users size={16} />
              <strong>Ensemble:</strong> {form.ensembleSize}
            </span>
            <span className="row-wrap">
              <Clock size={16} />
              <strong>Typical Prep:</strong> ~{form.estimatedPrepWeeks} weeks
            </span>
          </div>
        </div>
      </section>

      <div className="detail-layout">
        <div className="stack-md">
          <article className="card">
            <div className="card-body stack-sm">
              <h3>Origin &amp; Historical Roots</h3>
              <p style={{ marginBottom: 0 }}>{form.originHistory}</p>
            </div>
          </article>

          {form.culturalSignificance ? (
            <article className="card">
              <div className="card-body stack-sm">
                <h3>Cultural Significance</h3>
                <p style={{ marginBottom: 0 }}>{form.culturalSignificance}</p>
              </div>
            </article>
          ) : null}

          <article className="card">
            <div className="card-body stack-sm">
              <h3>Rhythm, Tempo &amp; Stage Formation</h3>
              <p>
                <strong>Rhythm &amp; Tempo:</strong> {form.rhythmAndTempo}
              </p>
              <p style={{ marginBottom: 0 }}>
                <strong>Stage Formation:</strong> {form.stageFormation}
              </p>
            </div>
          </article>

          {form.rehearsalTips?.length > 0 ? (
            <article className="card">
              <div className="card-body stack-sm">
                <h3 className="row-wrap">
                  <Sparkles size={18} color="var(--brand-terracotta)" />
                  <span>Rehearsal Tips for Learners</span>
                </h3>
                <ul>
                  {form.rehearsalTips.map((tip, index) => (
                    <li key={index} style={{ marginBottom: '0.45rem' }}>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ) : null}
        </div>

        <aside className="stack-md">
          <div className="card">
            <div className="card-body stack-sm">
              <h3 className="row-wrap">
                <Music size={18} color="var(--brand-terracotta)" />
                <span>Traditional Instruments</span>
              </h3>
              {form.instruments?.length > 0 ? (
                <div className="row-wrap">
                  {form.instruments.map((item) => (
                    <Badge key={item} variant="outline">
                      {item}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="muted-text">Acoustic folk accompaniment.</p>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-body stack-sm">
              <h3 className="row-wrap">
                <Shirt size={18} color="var(--brand-indigo)" />
                <span>Costumes &amp; Stage Props</span>
              </h3>
              {form.costumesAndProps?.length > 0 ? (
                <ul>
                  {form.costumesAndProps.map((item, idx) => (
                    <li key={idx} style={{ marginBottom: '0.35rem' }}>
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted-text">Traditional regional attire.</p>
              )}
            </div>
          </div>
        </aside>
      </div>

      <CreatePlanModal
        isOpen={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
        onSubmit={handleCreatePlan}
        folkForms={[form]}
        preselectedForm={form}
      />
    </div>
  );
}
