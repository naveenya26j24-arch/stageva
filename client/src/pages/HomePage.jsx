import { useEffect, useState } from 'react';
import {
  Compass,
  Map,
  CalendarCheck2,
  BookOpen,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { stagevaApi } from '../api/client';
import StatCard from '../components/common/StatCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Button from '../components/common/Button';
import {
  HeroMandalaIllustration,
  FolkBorderDivider,
} from '../components/common/FolkIllustrations';
import FolkFormCard from '../components/folk/FolkFormCard';
import PlanCard from '../components/planner/PlanCard';

export default function HomePage() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    stagevaApi
      .getOverview()
      .then((res) => {
        if (active) setOverview(res.data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load Stageva overview.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingSpinner label="Preparing Stageva overview..." />;
  }

  const counts = overview?.counts || { folkForms: 0, regions: 0, plans: 0, guides: 0 };

  return (
    <div className="container stack-lg anim-enter">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-kicker">
            <Sparkles size={14} />
            Indian Folk Heritage &amp; Stagecraft Workspace
          </span>
          <h1>Explore traditional folk art, prepare every stage detail.</h1>
          <p>
            Stageva brings scattered regional folk traditions, instruments, costume specifications,
            and stagecraft checklists into one Material Design workspace for learners, educators,
            and performing ensembles.
          </p>
          <div className="row-wrap" style={{ marginTop: '1.5rem' }}>
            <Button to="/explore" variant="filled" size="lg">
              <Compass size={18} />
              <span>Explore Folk Library</span>
            </Button>
            <Button
              to="/planner"
              variant="elevated"
              size="lg"
              className="hero-cta-secondary"
            >
              <CalendarCheck2 size={18} />
              <span>Open Performance Planner</span>
            </Button>
          </div>
        </div>

        <div className="hero-visual anim-gentle-float">
          <HeroMandalaIllustration />
        </div>
      </section>

      {error ? <div className="alert-error">{error}</div> : null}

      <section className="grid-4 anim-stagger" aria-label="Stageva overview statistics">
        <StatCard label="Folk Forms Indexed" value={counts.folkForms} folkIcon="mandala" icon={Compass} />
        <StatCard label="Cultural Regions" value={counts.regions} folkIcon="lotus" icon={Map} />
        <StatCard label="Active Stage Plans" value={counts.plans} folkIcon="stage" icon={CalendarCheck2} />
        <StatCard label="Stagecraft Guides" value={counts.guides} folkIcon="diya" icon={BookOpen} />
      </section>

      <FolkBorderDivider />

      <section>
        <div className="section-header">
          <div>
            <span className="section-kicker">Curated Traditions</span>
            <h2 className="section-title">Featured Folk Performance Forms</h2>
            <p className="section-subtitle">
              Inspect origin history, percussion cues, costume requirements, and stage formations.
            </p>
          </div>
          <Button to="/explore" variant="outlined">
            <span>View All Forms</span>
            <ArrowRight size={16} />
          </Button>
        </div>

        <div className="grid-2 anim-stagger">
          {(overview?.featuredForms || []).map((form) => (
            <FolkFormCard key={form._id} form={form} />
          ))}
        </div>
      </section>

      <FolkBorderDivider />

      <section>
        <div className="section-header">
          <div>
            <span className="section-kicker">Rehearsal Workspace</span>
            <h2 className="section-title">Recent Performance Plans</h2>
            <p className="section-subtitle">
              Jump back into active ensemble checklists, rehearsal logs, and lighting cues.
            </p>
          </div>
          <Button to="/planner" variant="outlined">
            <span>Manage All Plans</span>
            <ArrowRight size={16} />
          </Button>
        </div>

        <div className="grid-3 anim-stagger">
          {(overview?.recentPlans || []).map((plan) => (
            <PlanCard key={plan._id} plan={plan} />
          ))}
        </div>
      </section>
    </div>
  );
}
