import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { Button } from '../components/common/Button';
import { HeroMandalaIllustration } from '../components/common/FolkIllustrations';
import { setOnboardingCompleted } from '../utils/navigationState';
import './OnboardingPage.css';

function FolkLibrarySlideArt() {
  return (
    <svg viewBox="0 0 260 220" width="100%" fill="none" aria-hidden="true">
      <circle cx="130" cy="110" r="88" stroke="rgba(255, 224, 178, 0.35)" strokeDasharray="6 6" strokeWidth="1.5" />
      <rect x="48" y="48" width="70" height="92" rx="14" fill="rgba(255,255,255,0.12)" stroke="#ffd788" strokeWidth="1.5" />
      <rect x="142" y="48" width="70" height="92" rx="14" fill="rgba(255,255,255,0.12)" stroke="#ffb59e" strokeWidth="1.5" />
      <circle cx="83" cy="84" r="16" fill="rgba(255,215,136,0.22)" stroke="#ffd788" strokeWidth="1.5" />
      <path d="M66 122h34M160 122h34" stroke="#fff3e0" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="165" cy="86" rx="7" ry="15" stroke="#ffb59e" strokeWidth="1.8" />
      <ellipse cx="190" cy="86" rx="7" ry="15" stroke="#ffb59e" strokeWidth="1.8" />
      <path d="M165 71h25M165 101h25M169 73l17 26M186 73l-17 26" stroke="#ffb59e" strokeWidth="1.4" />
      <path d="M60 168 Q130 144 200 168" stroke="#ffd788" strokeWidth="2" strokeLinecap="round" />
      <circle cx="130" cy="156" r="5" fill="#ffd788" />
    </svg>
  );
}

function LearningSlideArt() {
  return (
    <svg viewBox="0 0 260 220" width="100%" fill="none" aria-hidden="true">
      <path d="M44 62c28-14 58-14 86 2 28-16 58-16 86-2v102c-28-12-58-12-86 4-28-16-58-16-86-4V62z" fill="rgba(255,255,255,0.1)" stroke="#ffe0b2" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M130 64v104" stroke="#ffe0b2" strokeWidth="1.6" />
      <path d="M64 88h44M64 106h40M64 124h34" stroke="#ffd788" strokeWidth="2" strokeLinecap="round" />
      <path d="M150 88h44M150 106h40M150 124h34" stroke="#ffb59e" strokeWidth="2" strokeLinecap="round" />
      <path d="M130 24c6 8 6 14 0 20-6-6-6-12 0-20z" fill="#ffd788" />
      <circle cx="130" cy="36" r="18" stroke="rgba(255,215,136,0.4)" strokeDasharray="3 4" />
    </svg>
  );
}

function PlannerSlideArt() {
  return (
    <svg viewBox="0 0 260 220" width="100%" fill="none" aria-hidden="true">
      <rect x="46" y="42" width="168" height="136" rx="18" fill="rgba(255,255,255,0.12)" stroke="#ffe0b2" strokeWidth="1.8" />
      <path d="M46 74h168" stroke="rgba(255,224,178,0.4)" strokeWidth="1.5" />
      <circle cx="76" cy="100" r="8" fill="#7bc488" />
      <path d="M72 100l3 3 5-6" stroke="#182b1d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M96 100h92" stroke="#fff3e0" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="76" cy="128" r="8" fill="#7bc488" />
      <path d="M72 128l3 3 5-6" stroke="#182b1d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M96 128h76" stroke="#fff3e0" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="76" cy="156" r="8" stroke="#ffd788" strokeWidth="2" />
      <path d="M96 156h84" stroke="rgba(255,243,224,0.65)" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="92" cy="58" r="4" fill="#ffd788" />
      <circle cx="168" cy="58" r="4" fill="#ffd788" />
    </svg>
  );
}

const ONBOARDING_SLIDES = [
  {
    id: 'purpose',
    badge: 'Heritage & Stage',
    title: 'Welcome to Stageva',
    description:
      'Preserving India’s vibrant folk performance traditions in one unified workspace—built for learners, cultural educators, and performing troupes.',
    highlights: [
      'Regional dance, percussion, ritual, and mask theatre knowledge',
      'Clean Material-inspired interface crafted for focus',
      'Seamless preparation from first rehearsal to stage curtain',
    ],
    renderArt: () => <HeroMandalaIllustration />,
  },
  {
    id: 'performances',
    badge: 'Folk Library',
    title: 'Discover Authentic Folk Forms',
    description:
      'Explore Tamil Nadu, Kerala, Assam, Bengal, Rajasthan, Maharashtra, and Gujarat traditions with verified history, instruments, and stage layouts.',
    highlights: [
      'Filter by region, category, difficulty, or traditional instruments',
      'Inspect costume specifications, rhythm cycles, and formations',
      'Bookmark favorite performances for instant stage reference',
    ],
    renderArt: () => <FolkLibrarySlideArt />,
  },
  {
    id: 'learning',
    badge: 'Stagecraft Learning',
    title: 'Learn Acoustics, Costumes & Care',
    description:
      'Browse practical field guides, video lessons, and folk glossaries covering percussion miking, warm-ups, prop care, and festival staging.',
    highlights: [
      'Curated cultural articles with attributed sources',
      'Video references and categorized folk photo galleries',
      'Interactive knowledge quizzes to test your cultural mastery',
    ],
    renderArt: () => <LearningSlideArt />,
  },
  {
    id: 'planning',
    badge: 'Performance Planner',
    title: 'Plan Rehearsals Without Guesswork',
    description:
      'Turn any folk tradition into an actionable production plan with auto-generated checklists, rehearsal schedules, calendar views, and readiness milestones.',
    highlights: [
      'Track costumes, lighting cues, and soundcheck milestones',
      'Organize tasks, deadlines, and ensemble rehearsals',
      'Monitor readiness progress before curtain call',
    ],
    renderArt: () => <PlannerSlideArt />,
  },
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0);

  const currentSlide = ONBOARDING_SLIDES[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === ONBOARDING_SLIDES.length - 1;

  function completeOnboarding() {
    setOnboardingCompleted(true);
    navigate('/', { replace: true });
  }

  function handleNext() {
    if (isLast) {
      completeOnboarding();
      return;
    }
    setStepIndex((prev) => Math.min(prev + 1, ONBOARDING_SLIDES.length - 1));
  }

  function handlePrev() {
    setStepIndex((prev) => Math.max(prev - 1, 0));
  }

  return (
    <div className="onboarding-page">
      <section className="onboarding-card" aria-label="Stageva onboarding">
        <div className="onboarding-visual">
          <span className="onboarding-visual-badge">
            <Sparkles size={13} />
            {currentSlide.badge}
          </span>
          <div key={currentSlide.id} className="onboarding-art">
            {currentSlide.renderArt()}
          </div>
        </div>

        <div className="onboarding-body">
          <div className="onboarding-topbar">
            <span className="onboarding-step-label">
              Step {stepIndex + 1} of {ONBOARDING_SLIDES.length}
            </span>
            <Button variant="ghost" size="sm" onClick={completeOnboarding}>
              Skip
            </Button>
          </div>

          <div key={currentSlide.id} className="onboarding-copy">
            <h1 className="onboarding-title">{currentSlide.title}</h1>
            <p className="onboarding-description">{currentSlide.description}</p>
            <ul className="onboarding-highlights">
              {currentSlide.highlights.map((item) => (
                <li key={item}>
                  <span className="onboarding-highlights-dot" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="onboarding-footer">
            <div className="onboarding-dots" role="tablist" aria-label="Onboarding steps">
              {ONBOARDING_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === stepIndex}
                  aria-label={`Go to ${slide.title}`}
                  className={`onboarding-dot ${idx === stepIndex ? 'onboarding-dot--active' : ''}`}
                  onClick={() => setStepIndex(idx)}
                />
              ))}
            </div>

            <div className="onboarding-actions">
              <Button
                variant="outline"
                onClick={handlePrev}
                disabled={isFirst}
                style={{ visibility: isFirst ? 'hidden' : 'visible' }}
              >
                <ArrowLeft size={16} />
                <span>Back</span>
              </Button>

              <Button variant="primary" size="lg" onClick={handleNext}>
                {isLast ? (
                  <>
                    <CheckCircle2 size={18} />
                    <span>Get Started</span>
                  </>
                ) : (
                  <>
                    <span>Next</span>
                    <ArrowRight size={17} />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
