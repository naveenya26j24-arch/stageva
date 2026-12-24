import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
    <div className="container stack-lg">
      <section className="hero">
        <span className="hero-kicker">
          <Sparkles size={14} />
          Unified Folk Performance Knowledge Base &amp; Planner
        </span>
        <h1>Explore traditional folk art, prepare every stage detail.</h1>
        <p>
          Stageva brings scattered regional folk traditions, instruments, costume specifications,
          and stagecraft checklists into one organized workspace for learners, educators, and
          performing ensembles.
        </p>
        <div className="row-wrap" style={{ marginTop: '1.35rem' }}>
          <Link to="/explore" className="btn btn-primary">
            <Compass size={17} />
            <span>Explore Folk Library</span>
          </Link>
          <Link
            to="/planner"
            className="btn btn-secondary"
            style={{ background: 'rgba(255,255,255,0.92)' }}
          >
            <CalendarCheck2 size={17} />
            <span>Open Performance Planner</span>
          </Link>
        </div>
      </section>

      {error ? <div className="alert-error">{error}</div> : null}

      <section className="grid-4" aria-label="Stageva overview statistics">
        <StatCard label="Folk Forms Indexed" value={counts.folkForms} icon={Compass} />
        <StatCard label="Cultural Regions" value={counts.regions} icon={Map} />
        <StatCard label="Active Stage Plans" value={counts.plans} icon={CalendarCheck2} />
        <StatCard label="Stagecraft Guides" value={counts.guides} icon={BookOpen} />
      </section>

      <section>
        <div className="section-header">
          <div>
            <span className="section-kicker">Curated Traditions</span>
            <h2 className="section-title">Featured Folk Performance Forms</h2>
            <p className="section-subtitle">
              Inspect origin history, percussion cues, costume requirements, and stage formations.
            </p>
          </div>
          <Link to="/explore" className="btn btn-secondary">
            <span>View All Forms</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid-2">
          {(overview?.featuredForms || []).map((form) => (
            <FolkFormCard key={form._id} form={form} />
          ))}
        </div>
      </section>

      <section>
        <div className="section-header">
          <div>
            <span className="section-kicker">Rehearsal Workspace</span>
            <h2 className="section-title">Recent Performance Plans</h2>
            <p className="section-subtitle">
              Jump back into active ensemble checklists, rehearsal logs, and lighting cues.
            </p>
          </div>
          <Link to="/planner" className="btn btn-secondary">
            <span>Manage All Plans</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid-3">
          {(overview?.recentPlans || []).map((plan) => (
            <PlanCard key={plan._id} plan={plan} />
          ))}
        </div>
      </section>
    </div>
  );
}
