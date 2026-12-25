import { Link } from 'react-router-dom';
import {
  Compass,
  CalendarCheck2,
  BookOpen,
  Globe2,
  ArrowRight,
  Sparkles,
  CheckSquare,
  Music,
} from 'lucide-react';
import { folkFormService } from '../services/folkFormService';
import { resourceService } from '../services/resourceService';
import { planService } from '../services/planService';
import { useAsync } from '../hooks/useAsync';
import { Button } from '../components/common/Button';
import { StatCard } from '../components/common/StatCard';
import { FolkFormCard } from '../components/folk/FolkFormCard';
import { PlanCard } from '../components/planner/PlanCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import './HomePage.css';

export function HomePage() {
  const { data: stats, loading: statsLoading } = useAsync(
    () => resourceService.getStats(),
    []
  );
  const { data: featuredForms, loading: formsLoading } = useAsync(
    () => folkFormService.list({ featured: true }),
    []
  );
  const { data: plans } = useAsync(() => planService.list(), []);

  return (
    <div className="home-page">
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__content">
            <span className="hero__eyebrow">
              <Sparkles size={14} /> Unified Folk Performance Workspace
            </span>
            <h1 className="hero__title">
              Explore scattered folk traditions and plan every stage moment in one place.
            </h1>
            <p className="hero__subtitle">
              Stageva helps learners discover authentic folk dances, music, and theatre forms—complete
              with instruments, costumes, stage formations, and interactive rehearsal planners.
            </p>
            <div className="hero__actions">
              <Link to="/explore">
                <Button size="lg">
                  <Compass size={18} />
                  <span>Explore Folk Forms</span>
                </Button>
              </Link>
              <Link to="/planner">
                <Button variant="outline" size="lg">
                  <CalendarCheck2 size={18} />
                  <span>Open Planner</span>
                </Button>
              </Link>
            </div>
          </div>

          <div className="hero__showcase">
            <div className="hero__panel">
              <div className="hero__panel-label">Built for Folk Learners</div>
              <ul className="hero__highlights">
                <li>
                  <Music size={18} />
                  <div>
                    <strong>Tradition &amp; Rhythm Profiles</strong>
                    <span>Origins, instruments, tempo cycles, and floor formations side-by-side.</span>
                  </div>
                </li>
                <li>
                  <CheckSquare size={18} />
                  <div>
                    <strong>Smart Stage Checklists</strong>
                    <span>Auto-generated preparation tasks tailored to your chosen folk form.</span>
                  </div>
                </li>
                <li>
                  <BookOpen size={18} />
                  <div>
                    <strong>Stagecraft &amp; Prop Guides</strong>
                    <span>Practical mic, lighting, warm-up, and costume care references.</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="container home-stats">
        {statsLoading ? (
          <LoadingSpinner label="Loading Stageva overview..." />
        ) : (
          <div className="grid-stats">
            <StatCard
              label="Folk Traditions"
              value={stats?.folkFormsCount ?? 0}
              hint="Documented with stage notes"
              icon={Compass}
            />
            <StatCard
              label="Cultural Regions"
              value={stats?.regionsCount ?? 0}
              hint="Cross-regional references"
              icon={Globe2}
            />
            <StatCard
              label="Performance Plans"
              value={stats?.plansCount ?? 0}
              hint={`${stats?.activePlansCount ?? 0} active in rehearsal`}
              icon={CalendarCheck2}
            />
            <StatCard
              label="Stagecraft Guides"
              value={stats?.guidesCount ?? 0}
              hint="Acoustics, props &amp; glossary"
              icon={BookOpen}
            />
          </div>
        )}
      </section>

      <section className="container home-section">
        <div className="home-section__header">
          <div>
            <h2>Featured Folk Traditions</h2>
            <p>Start with curated performance guides designed for learner ensembles.</p>
          </div>
          <Link to="/explore" className="home-section__link">
            View all traditions <ArrowRight size={16} />
          </Link>
        </div>

        {formsLoading ? (
          <LoadingSpinner label="Loading featured folk forms..." />
        ) : (
          <div className="grid-cards">
            {(featuredForms || []).slice(0, 3).map((form) => (
              <FolkFormCard key={form._id} form={form} />
            ))}
          </div>
        )}
      </section>

      {plans && plans.length > 0 && (
        <section className="container home-section">
          <div className="home-section__header">
            <div>
              <h2>Active Performance Plans</h2>
              <p>Pick up your checklists, cue notes, and rehearsal blocks right where you left off.</p>
            </div>
            <Link to="/planner" className="home-section__link">
              Manage all plans <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-cards">
            {plans.slice(0, 2).map((plan) => (
              <PlanCard key={plan._id} plan={plan} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
