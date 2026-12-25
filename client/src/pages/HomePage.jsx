import { Link } from 'react-router-dom';
import {
  Compass,
  CalendarCheck2,
  BookOpen,
  Globe2,
  ArrowRight,
  Sparkles,
  Bookmark,
  Clock,
  Layers,
  GraduationCap,
} from 'lucide-react';
import { resourceService } from '../services/resourceService';
import { useAsync } from '../hooks/useAsync';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { StatCard } from '../components/common/StatCard';
import { FolkFormCard } from '../components/folk/FolkFormCard';
import { PlanCard } from '../components/planner/PlanCard';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import './HomePage.css';

export function HomePage() {
  const { data: dashboard, loading, error } = useAsync(
    () => resourceService.getDashboard(),
    []
  );

  const stats = dashboard?.stats || {
    folkFormsCount: 0,
    regionsCount: 0,
    plansCount: 0,
    activePlansCount: 0,
    guidesCount: 0,
  };

  const savedCount = (() => {
    try {
      const raw = localStorage.getItem('stageva_saved_preview');
      return raw ? JSON.parse(raw).length : 0;
    } catch {
      return 0;
    }
  })();

  return (
    <div className="home-page">
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__content">
            <span className="hero__eyebrow">
              <Sparkles size={14} /> Unified Folk Performance Workspace
            </span>
            <h1 className="hero__title">
              Explore Indian folk traditions and plan every stage moment in one place.
            </h1>
            <p className="hero__subtitle">
              Stageva unites regional dance, percussion, ritual, and theatre knowledge with
              learning guides, rehearsal planners, and readiness dashboards.
            </p>
            <div className="hero__actions">
              <Link to="/explore">
                <Button size="lg">
                  <Compass size={18} />
                  <span>Explore Folk Library</span>
                </Button>
              </Link>
              <Link to="/planner">
                <Button variant="outline" size="lg" style={{ background: 'rgba(255,255,255,0.92)', color: '#1f1a17' }}>
                  <CalendarCheck2 size={18} />
                  <span>Open Planner</span>
                </Button>
              </Link>
            </div>
          </div>

          <div className="hero__showcase">
            <div className="hero__panel">
              <div className="hero__panel-label">Your Stageva Snapshot</div>
              <ul className="hero__highlights">
                <li>
                  <Compass size={18} />
                  <div>
                    <strong>{stats.folkFormsCount} Folk Performances</strong>
                    <span>Across {stats.regionsCount} cultural regions ready to explore.</span>
                  </div>
                </li>
                <li>
                  <CalendarCheck2 size={18} />
                  <div>
                    <strong>{stats.activePlansCount} Active Rehearsals</strong>
                    <span>Keep costumes, props, and cues aligned for stage day.</span>
                  </div>
                </li>
                <li>
                  <Bookmark size={18} />
                  <div>
                    <strong>{savedCount} Saved Shortcuts</strong>
                    <span>Quickly revisit bookmarked performances and guides.</span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="container home-stats">
        {loading ? (
          <LoadingSpinner label="Loading Stageva dashboard..." />
        ) : (
          <div className="grid-stats">
            <StatCard
              label="Folk Traditions"
              value={stats.folkFormsCount}
              hint="Documented with stage notes"
              icon={Compass}
            />
            <StatCard
              label="Cultural Regions"
              value={stats.regionsCount}
              hint="Regional references"
              icon={Globe2}
            />
            <StatCard
              label="Performance Plans"
              value={stats.plansCount}
              hint={`${stats.activePlansCount} active in rehearsal`}
              icon={CalendarCheck2}
            />
            <StatCard
              label="Learning Guides"
              value={stats.guidesCount}
              hint="Acoustics, props & glossary"
              icon={BookOpen}
            />
          </div>
        )}
      </section>

      {error ? (
        <div className="container home-section">
          <div className="error-banner">{error}</div>
        </div>
      ) : null}

      <section className="container home-section">
        <div className="home-section__header">
          <div>
            <h2>Quick Navigation</h2>
            <p>Jump straight into discovery, learning, or production planning.</p>
          </div>
        </div>

        <div className="quick-nav-grid">
          <Link to="/explore" className="quick-nav-card">
            <span className="quick-nav-card__icon"><Compass size={20} /></span>
            <div>
              <strong>Folk Library</strong>
              <span>Browse performances &amp; origins</span>
            </div>
          </Link>
          <Link to="/guides" className="quick-nav-card">
            <span className="quick-nav-card__icon"><GraduationCap size={20} /></span>
            <div>
              <strong>Learning Hub</strong>
              <span>Guides, videos &amp; stagecraft</span>
            </div>
          </Link>
          <Link to="/planner" className="quick-nav-card">
            <span className="quick-nav-card__icon"><CalendarCheck2 size={20} /></span>
            <div>
              <strong>Performance Planner</strong>
              <span>Checklists &amp; rehearsal plans</span>
            </div>
          </Link>
          <Link to="/profile" className="quick-nav-card">
            <span className="quick-nav-card__icon"><Bookmark size={20} /></span>
            <div>
              <strong>Saved &amp; Profile</strong>
              <span>Bookmarks &amp; account settings</span>
            </div>
          </Link>
        </div>
      </section>

      {dashboard?.popularCategories?.length > 0 ? (
        <section className="container home-section">
          <div className="home-section__header">
            <div>
              <h2>Popular Categories</h2>
              <p>Explore Indian folk traditions grouped by performance style.</p>
            </div>
            <Link to="/explore" className="home-section__link">
              Explore all <ArrowRight size={16} />
            </Link>
          </div>

          <div className="category-pills-grid">
            {dashboard.popularCategories.map((cat) => (
              <Link
                key={cat.name}
                to={`/explore?category=${encodeURIComponent(cat.name)}`}
                className="category-pill-card"
              >
                <div>
                  <strong>{cat.name}</strong>
                  <span>{cat.count} tradition(s)</span>
                </div>
                <Layers size={18} color="var(--brand-primary)" />
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="container home-section">
        <div className="home-section__header">
          <div>
            <h2>Featured Folk Performances</h2>
            <p>Curated traditions with origin history, instruments, and stage formations.</p>
          </div>
          <Link to="/explore" className="home-section__link">
            View all traditions <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid-cards">
          {(dashboard?.featuredForms || []).slice(0, 3).map((form) => (
            <FolkFormCard key={form._id} form={form} />
          ))}
        </div>
      </section>

      {dashboard?.recentForms?.length > 0 ? (
        <section className="container home-section">
          <div className="home-section__header">
            <div>
              <h2>Recently Added Performances</h2>
              <p>Newest cultural entries indexed in the Stageva library.</p>
            </div>
          </div>

          <div className="grid-cards">
            {dashboard.recentForms.slice(0, 3).map((form) => (
              <FolkFormCard key={form._id} form={form} />
            ))}
          </div>
        </section>
      ) : null}

      {dashboard?.learningShortcuts?.length > 0 ? (
        <section className="container home-section">
          <div className="home-section__header">
            <div>
              <h2>Learning Shortcuts</h2>
              <p>Quick stagecraft reading before your next rehearsal.</p>
            </div>
            <Link to="/guides" className="home-section__link">
              All guides <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-cards">
            {dashboard.learningShortcuts.slice(0, 3).map((guide) => (
              <Card key={guide._id} interactive>
                <div style={{ padding: 20 }} className="stack-sm">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Badge variant="info">{guide.category}</Badge>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={13} /> {guide.readTimeMinutes || 5} min
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.1rem' }}>{guide.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    {guide.summary}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      {dashboard?.upcomingPlans?.length > 0 ? (
        <section className="container home-section">
          <div className="home-section__header">
            <div>
              <h2>Upcoming Planned Activities</h2>
              <p>Active checklists, cues, and scheduled rehearsals.</p>
            </div>
            <Link to="/planner" className="home-section__link">
              Manage all plans <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-cards">
            {dashboard.upcomingPlans.slice(0, 3).map((plan) => (
              <PlanCard key={plan._id} plan={plan} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
