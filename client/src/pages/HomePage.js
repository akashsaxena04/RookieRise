import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AnimatedBackground from '../components/AnimatedBackground';

const CTA_WORDS = ['DISCOVER', 'MATCH', 'PITCH', 'CONNECT', 'GROW'];

function HeroSection({ isAuthenticated, user }) {
  const [matchScore, setMatchScore] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let animationFrameId;
    const duration = 1500;
    const startTime = performance.now();

    const animateCount = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setMatchScore(Math.round(eased * 92));
      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animateCount);
      }
    };

    const timer = setTimeout(() => {
      setIsLoaded(true);
      animationFrameId = requestAnimationFrame(animateCount);
    }, 120);

    return () => {
      clearTimeout(timer);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const dashboardHref = user?.type === 'recruiter' ? '/recruiter-dashboard' : '/dashboard';

  return (
    <section className="relative pt-32 sm:pt-40 pb-20 sm:pb-28 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto z-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        {/* Left Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-soft/90 border border-border text-primary font-mono text-xs font-semibold uppercase tracking-wider select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            <span>Early-Career Talent Network</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-text leading-[1.12] tracking-tight">
            Entry-level roles worth applying to.
          </h1>

          <p className="font-ui text-base sm:text-lg text-text-secondary max-w-xl leading-relaxed">
            Discover vetted junior opportunities, compare your resume skills before applying, and connect directly with hiring managers.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
            {isAuthenticated ? (
              <>
                <Link
                  to="/jobs"
                  className="inline-flex items-center justify-center font-ui text-sm sm:text-base font-bold px-6 py-3.5 rounded-xl bg-primary text-white hover:bg-primary-hover active:scale-[0.98] transition-all shadow-md group"
                >
                  <span>Explore Jobs</span>
                  <span className="ml-2 group-hover:translate-x-1 transition-transform">&rarr;</span>
                </Link>
                <Link
                  to={dashboardHref}
                  className="inline-flex items-center justify-center font-ui text-sm sm:text-base font-bold px-6 py-3.5 rounded-xl bg-surface/80 hover:bg-surface text-text border border-border hover:border-border-strong active:scale-[0.98] transition-all"
                >
                  Open Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center font-ui text-sm sm:text-base font-bold px-6 py-3.5 rounded-xl bg-primary text-white hover:bg-primary-hover active:scale-[0.98] transition-all shadow-md group"
                >
                  <span>Get Started Free</span>
                  <span className="ml-2 group-hover:translate-x-1 transition-transform">&rarr;</span>
                </Link>
                <Link
                  to="/jobs"
                  className="inline-flex items-center justify-center font-ui text-sm sm:text-base font-bold px-6 py-3.5 rounded-xl bg-surface/80 hover:bg-surface text-text border border-border hover:border-border-strong active:scale-[0.98] transition-all"
                >
                  Browse Open Roles
                </Link>
              </>
            )}
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-text-muted font-ui">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              <span>Entry-Level Curated</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              <span>Skill Match Engine</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              <span>Direct Recruiter Chat</span>
            </div>
          </div>
        </div>

        {/* Right Column: Product Card Preview */}
        <div className="lg:col-span-5 relative">
          <div
            className={`transition-all duration-700 transform ${
              isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            <div className="relative rounded-2xl bg-surface border border-border shadow-xl p-5 sm:p-6 select-none overflow-hidden">
              <div className="flex items-center justify-between pb-4 border-b border-border/80">
                <span className="font-mono text-[11px] font-semibold text-text-muted uppercase tracking-widest">
                  ENTRY-LEVEL ROLE
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[var(--radius-sm)] bg-success-bg text-success border border-success/30 font-ui text-xs font-bold uppercase tracking-wider">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                    />
                  </svg>
                  DIRECT HIRE
                </span>
              </div>

              <div className="pt-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-rose-soft text-primary font-bold font-ui text-sm flex items-center justify-center border border-border shrink-0">
                    TC
                  </div>
                  <div className="min-w-0">
                    <div className="font-ui font-extrabold text-base sm:text-lg text-text leading-snug truncate">
                      Junior Frontend Engineer
                    </div>
                    <p className="font-ui text-xs sm:text-sm text-text-secondary mt-0.5">
                      TechCorp Inc.
                    </p>
                    <p className="font-ui text-xs text-text-muted mt-1 flex items-center gap-2">
                      <span>Remote</span>
                      <span>•</span>
                      <span>Full-time</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-border/70 flex items-center gap-1.5 flex-wrap">
                <span className="font-ui text-xs px-2.5 py-1 rounded-[var(--radius-sm)] bg-rose-soft text-primary border border-primary/25 font-semibold">
                  React
                </span>
                <span className="font-ui text-xs px-2.5 py-1 rounded-[var(--radius-sm)] bg-rose-soft text-primary border border-primary/25 font-semibold">
                  Node.js
                </span>
                <span className="font-ui text-xs px-2.5 py-1 rounded-[var(--radius-sm)] bg-rose-soft text-primary border border-primary/25 font-semibold">
                  JavaScript
                </span>
                <span className="font-ui text-xs px-2.5 py-1 rounded-[var(--radius-sm)] bg-surface-alt text-text-muted border border-border">
                  Tailwind CSS
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-surface-alt border border-border">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted block">
                    SKILL MATCH
                  </span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="font-number font-extrabold text-2xl text-primary leading-none">
                      {matchScore}%
                    </span>
                    <span className="font-ui text-[11px] font-bold text-rose uppercase">
                      Match
                    </span>
                  </div>
                </div>

                <div className="border-l border-border pl-3">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted block">
                    COMPENSATION
                  </span>
                  <div className="mt-0.5">
                    <span className="font-number font-bold text-base text-text leading-none block">
                      $65,000
                    </span>
                    <span className="font-ui text-[11px] text-text-muted">
                      per year
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-2">
                <Link
                  to="/jobs"
                  className="w-full flex items-center justify-center font-ui text-xs font-bold py-2.5 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors shadow-xs"
                >
                  Explore Open Roles &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProblemSection() {
  const sectionRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);
  const [hasTriggered, setHasTriggered] = useState(false);

  const steps = [
    { number: '01', title: 'Discover', desc: 'Filter real entry-level jobs and internships without five-year requirements.' },
    { number: '02', title: 'Autofill', desc: 'Parse your PDF resume to extract skills, education, and links in seconds.' },
    { number: '03', title: 'Match', desc: 'See your exact skill overlap percentage against every role requirement.' },
    { number: '04', title: 'Pitch', desc: 'Pair your application with a tailored cover note and optional 60-second video pitch.' },
    { number: '05', title: 'Connect', desc: 'Chat directly with recruiters in real time once your profile is shortlisted.' },
  ];

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasTriggered) {
          setHasTriggered(true);
          let current = 0;
          const interval = setInterval(() => {
            current += 1;
            if (current <= steps.length) {
              setActiveStep(current);
            } else {
              clearInterval(interval);
            }
          }, 280);
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [hasTriggered, steps.length]);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative py-24 sm:py-32 bg-[#1b1216] text-[#f8eef1] z-10 border-y border-[#3a272e] overflow-hidden"
    >
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[radial-gradient(circle,rgba(224,90,122,0.12)_0%,transparent_70%)] blur-[90px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-4">
          <span className="font-mono text-xs uppercase tracking-widest text-[#f08aa2] font-semibold">
            THE REALITY OF EARLY-CAREER HIRING
          </span>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-tight text-[#f8eef1]">
            Entry-level shouldn&apos;t require five years of experience.
          </h2>

          <p className="font-ui text-sm sm:text-base text-[#d8cbd0] leading-relaxed">
            Automated ATS rejections. Zero recruiter feedback. Endless form re-typing. RookieRise replaces black-box job boards with transparent skill matching and direct hiring conversations.
          </p>
        </div>

        <div className="mt-14 sm:mt-16">
          <div className="border-b border-[#3a272e] pb-3 mb-6 flex items-center justify-between flex-wrap gap-2">
            <span className="font-mono text-xs text-[#b9a9b0] uppercase tracking-wider">
              Hiring Lifecycle
            </span>
            <span className="font-mono text-xs text-[#f08aa2]">
              Discover &rarr; Autofill &rarr; Match &rarr; Pitch &rarr; Connect
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {steps.map((step, index) => {
              const isActivated = hasTriggered && index < activeStep;
              return (
                <div
                  key={step.number}
                  className={`p-5 rounded-xl border transition-all duration-300 relative ${
                    isActivated
                      ? 'bg-[#24171d] border-[#f08aa2]/50 shadow-md translate-y-0'
                      : 'bg-[#181014]/60 border-[#3a272e]/60 translate-y-2'
                  }`}
                >
                  <span
                    className={`font-mono text-xs font-bold block transition-colors duration-200 ${
                      isActivated ? 'text-[#f08aa2]' : 'text-[#c7b9be]'
                    }`}
                  >
                    {step.number}
                  </span>
                  <h3 className="font-ui font-extrabold text-base text-[#f8eef1] mt-2 leading-snug">
                    {step.title}
                  </h3>
                  <p className="font-ui text-xs text-[#d8cbd0] mt-2 leading-relaxed">
                    {step.desc}
                  </p>
                  {isActivated && (
                    <div className="absolute top-0 left-4 right-4 h-0.5 bg-[#f08aa2] rounded-full" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function MatchingSection() {
  const sectionRef = useRef(null);
  const [hasTriggered, setHasTriggered] = useState(false);
  const [matchedStep, setMatchedStep] = useState(0);
  const [percentage, setPercentage] = useState(0);

  const candidateSkills = ['React', 'Node.js', 'MongoDB', 'Socket.IO', 'JavaScript'];
  const requirementSkills = [
    { name: 'React', matched: true },
    { name: 'Node.js', matched: true },
    { name: 'MongoDB', matched: true },
    { name: 'Socket.IO', matched: true },
    { name: 'GraphQL', matched: false },
  ];

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasTriggered) {
          setHasTriggered(true);
          let currentMatches = 0;
          const interval = setInterval(() => {
            currentMatches += 1;
            setMatchedStep(currentMatches);
            setPercentage(currentMatches * 20);
            if (currentMatches >= 4) clearInterval(interval);
          }, 340);
        }
      },
      { threshold: 0.25 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [hasTriggered]);

  return (
    <section
      id="matching"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto z-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 order-2 lg:order-1">
          <div className="rounded-2xl bg-surface border border-border shadow-xl p-6 sm:p-7 select-none">
            <div className="flex items-center justify-between pb-5 border-b border-border">
              <div>
                <span className="font-mono text-[11px] text-text-muted uppercase tracking-wider block">
                  RESUME MATCH REPORT
                </span>
                <div className="font-ui font-extrabold text-base text-text mt-0.5">
                  Junior Full-Stack Developer
                </div>
              </div>

              <div className="text-right">
                <span className="font-number font-extrabold text-3xl text-primary leading-none block">
                  {percentage}%
                </span>
                <span className="font-mono text-xs font-bold text-rose uppercase tracking-wide">
                  Match Score
                </span>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs font-ui mb-1.5">
                <span className="text-text-secondary font-medium">Skill overlap</span>
                <span className="font-mono font-bold text-primary">
                  {matchedStep} / 5 MATCHED
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-alt border border-border overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border">
              <div className="space-y-2">
                <span className="font-mono text-[11px] text-text-muted uppercase tracking-wider block">
                  Your Parsed Skills
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {candidateSkills.map((skill) => (
                    <span
                      key={skill}
                      className="font-ui text-xs px-2.5 py-1 rounded-[var(--radius-sm)] bg-surface-alt text-text-secondary border border-border"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-mono text-[11px] text-text-muted uppercase tracking-wider block">
                  Role Requirements
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {requirementSkills.map((req, idx) => {
                    const isMatchedNow = hasTriggered && req.matched && idx < matchedStep;
                    return (
                      <span
                        key={req.name}
                        className={`font-ui text-xs px-2.5 py-1 rounded-[var(--radius-sm)] border font-semibold transition-all duration-300 flex items-center gap-1 ${
                          isMatchedNow
                            ? 'bg-rose-soft text-primary border-primary/30'
                            : req.matched
                            ? 'bg-surface-alt text-text-muted border-border'
                            : 'bg-surface-alt/50 text-text-muted border-dashed border-border'
                        }`}
                      >
                        {isMatchedNow && (
                          <svg className="w-3 h-3 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                          </svg>
                        )}
                        {req.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-border flex items-center gap-2 text-xs text-text-muted">
              <svg className="w-4 h-4 text-text-muted shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
                />
              </svg>
              <span>Parsed directly from your uploaded PDF resume in Profile.</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-soft border border-border text-primary font-mono text-xs font-semibold uppercase tracking-wider select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span>Transparent Skill Matching</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-text leading-tight tracking-tight">
            Find roles built for your actual skills.
          </h2>

          <p className="font-ui text-base text-text-secondary leading-relaxed">
            Upload your PDF resume once. RookieRise extracts your skills and scores every open role transparently so you focus on opportunities where you genuinely fit.
          </p>

          <div className="pt-2 space-y-3 font-ui text-xs sm:text-sm text-text-muted">
            <div className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
              <span>Instant resume parsing populates your profile bio, links, and skills.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
              <span>Clear percentage indicators highlight your strongest matches.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StoriesSection() {
  const stories = [
    {
      id: 'st-1',
      tag: 'Shortlisted in 48h',
      tagClass: 'text-success bg-success-bg border-success/30',
      role: 'Junior Product Designer',
      company: 'TechCorp Inc.',
      quote: 'My 60-second video pitch let the hiring lead see how I think before we even scheduled a call.',
      footer: 'Rookie Hire',
    },
    {
      id: 'st-2',
      tag: '92% Skill Match',
      tagClass: 'text-primary bg-rose-soft border-primary/25',
      role: 'Associate Backend Engineer',
      company: 'NovaStack Labs',
      quote: 'Uploading my resume filled in my entire profile in one click, and the match score pointed me straight to the right teams.',
      footer: 'Fresh Graduate',
    },
    {
      id: 'st-3',
      tag: 'Direct Recruiter Chat',
      tagClass: 'text-success bg-success-bg border-success/30',
      role: 'Frontend Developer',
      company: 'CloudVibe Studio',
      quote: 'Instead of waiting weeks on an automated portal, I messaged the engineering manager directly inside RookieRise.',
      footer: 'Rookie Hire',
    },
    {
      id: 'st-4',
      tag: 'Zero Agency Fees',
      tagClass: 'text-primary bg-rose-soft border-primary/25',
      role: 'Data Analyst Intern',
      company: 'MetricPulse',
      quote: 'Seeing candidate pitches and matched skills side by side cut our screening time in half.',
      footer: 'Hiring Team',
    },
  ];

  return (
    <section className="relative py-24 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto z-10 overflow-hidden">
      <div className="max-w-2xl space-y-3 mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-soft border border-border text-primary font-mono text-xs font-semibold uppercase tracking-wider select-none">
          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
          <span>Built For Real Hiring</span>
        </div>

        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-text leading-tight tracking-tight">
          More signal. Less guesswork.
        </h2>

        <p className="font-ui text-base text-text-secondary leading-relaxed">
          From resume parsing to real-time messaging, every step keeps rookies and recruiters in sync.
        </p>
      </div>

      <div className="flex items-stretch gap-5 overflow-x-auto pb-4 pt-1 no-scrollbar">
        {stories.map((item) => (
          <div
            key={item.id}
            className="w-[295px] sm:w-[330px] shrink-0 rounded-2xl bg-surface border border-border shadow-sm p-6 flex flex-col justify-between hover:border-border-strong transition-colors"
          >
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                  Outcome
                </span>
                <span className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded border ${item.tagClass}`}>
                  {item.tag}
                </span>
              </div>

              <div className="pt-3">
                <div className="font-ui font-extrabold text-sm text-text">{item.role}</div>
                <p className="font-ui text-xs text-text-muted mt-0.5">{item.company}</p>
              </div>

              <blockquote className="mt-4 font-ui text-xs sm:text-sm text-text-secondary italic leading-relaxed">
                &ldquo;{item.quote}&rdquo;
              </blockquote>
            </div>

            <div className="mt-5 pt-3 border-t border-border flex items-center justify-between text-[11px]">
              <span className="font-ui font-semibold text-success inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-success" />
                Verified Workflow
              </span>
              <span className="font-mono text-text-muted text-[10px]">{item.footer}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ApplyWorkflowSection() {
  const nodes = [
    {
      step: '01',
      title: 'Resume Autofill',
      desc: 'Upload a PDF resume to populate your skills, education, bio, and portfolio links automatically.',
      badge: 'Parser',
    },
    {
      step: '02',
      title: 'Video Elevator Pitch',
      desc: 'Attach a short pitch URL so recruiters hear your story alongside your technical background.',
      badge: 'Stand Out',
      highlight: true,
    },
    {
      step: '03',
      title: 'Tailored Cover Note',
      desc: 'Submit your application directly inside the job page with zero external redirects.',
      badge: 'Direct Apply',
    },
    {
      step: '04',
      title: 'Real-Time Chat',
      desc: 'Receive instant status notifications and message hiring managers directly in RookieRise.',
      badge: 'Socket.IO',
    },
  ];

  return (
    <section className="relative py-24 sm:py-32 bg-[#2d1b23] text-[#f8eef1] z-10 border-y border-[#51313c] overflow-hidden">
      <div className="absolute -top-20 -left-20 w-96 h-96 bg-[radial-gradient(circle,rgba(224,90,122,0.18)_0%,transparent_70%)] blur-[90px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-2xl space-y-4">
          <span className="font-mono text-xs uppercase tracking-widest text-[#f08aa2] font-semibold">
            FRICTIONLESS APPLICATION
          </span>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-tight text-[#f8eef1]">
            Found the right role? Pitch and apply.
          </h2>

          <p className="font-ui text-sm sm:text-base text-[#d8cbd0] leading-relaxed">
            Pair your parsed skills with a focused cover letter and optional video pitch. Track every status update from one dashboard.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-4 gap-4">
          {nodes.map((item) => (
            <div
              key={item.step}
              className={`p-6 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
                item.highlight
                  ? 'bg-[#3a1d29] border-[#f08aa2] shadow-xl ring-1 ring-[#f08aa2]/40'
                  : 'bg-[#24171d] border-[#51313c] shadow-md'
              }`}
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-[#51313c]">
                  <span className="font-mono text-xs font-bold text-[#f08aa2]">{item.step}</span>
                  <span
                    className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                      item.highlight ? 'bg-[#f08aa2] text-[#241a1e]' : 'bg-[#3a272e] text-[#d8cbd0]'
                    }`}
                  >
                    {item.badge}
                  </span>
                </div>

                <h3 className="font-ui font-extrabold text-base sm:text-lg text-[#f8eef1] mt-3">
                  {item.title}
                </h3>

                <p className="font-ui text-xs text-[#d8cbd0] mt-2 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 flex items-center justify-between flex-wrap gap-4 pt-6 border-t border-[#51313c]">
          <p className="font-ui text-xs text-[#d8cbd0]">
            Recruiters see your matched skills, cover note, and video pitch in one unified review card.
          </p>
          <Link
            to="/jobs"
            className="font-ui text-xs font-bold text-[#f08aa2] hover:text-[#f06b8b] transition-colors inline-flex items-center gap-1"
          >
            <span>Browse open positions</span>
            <span>&rarr;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function TimelineSection() {
  const steps = [
    {
      title: 'Profile & Resume Parsed',
      subtitle: 'Skills extracted in seconds',
      desc: 'Upload a PDF resume or enter your skills manually to unlock real-time job match percentages.',
      time: 'Step 1',
    },
    {
      title: 'Application Submitted',
      subtitle: 'Direct delivery to hiring team',
      desc: 'Send your cover letter directly to the recruiter managing the listing with no third-party redirects.',
      time: 'Step 2',
    },
    {
      title: 'Shortlisted',
      subtitle: 'Real-time notification triggered',
      desc: 'Get notified immediately via live socket alerts when a recruiter moves your application forward.',
      time: 'Step 3',
    },
    {
      title: 'Direct Messaging',
      subtitle: 'Skip the inbox void',
      desc: 'Start a conversation directly with the recruiter inside RookieRise Chat to coordinate next steps.',
      time: 'Step 4',
    },
  ];

  return (
    <section className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto z-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-28">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-soft border border-border text-primary font-mono text-xs font-semibold uppercase tracking-wider select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span>End-to-End Visibility</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-text leading-tight tracking-tight">
            Know where every application stands.
          </h2>

          <p className="font-ui text-base text-text-secondary leading-relaxed">
            Track pending reviews, shortlists, and recruiter conversations from your dashboard with live status updates.
          </p>

          <div className="pt-3 border-t border-border">
            <span className="font-mono text-xs text-text-muted">
              Real-time Socket.IO notifications keep you informed as decisions happen.
            </span>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="relative pl-6 sm:pl-8 space-y-6 select-none">
            <div className="absolute left-2.5 sm:left-3 top-3 bottom-3 w-0.5 bg-border -translate-x-1/2">
              <div className="w-full h-full bg-primary" />
            </div>

            {steps.map((step) => (
              <div key={step.title} className="relative">
                <div className="absolute -left-6 sm:-left-8 top-1 w-5 h-5 rounded-full border-2 bg-primary border-primary text-white shadow-xs -translate-x-1/2 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-current" />
                </div>

                <div className="p-5 rounded-xl border border-border bg-surface shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="font-ui font-extrabold text-base text-text">{step.title}</span>
                      <p className="font-ui text-xs font-semibold text-primary mt-0.5">{step.subtitle}</p>
                    </div>
                    <span className="font-mono text-xs text-text-muted bg-surface-alt px-2 py-0.5 rounded border border-border">
                      {step.time}
                    </span>
                  </div>
                  <p className="font-ui text-xs text-text-secondary mt-2 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function RecruiterSection() {
  return (
    <section id="recruiters" className="relative py-20 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto z-10">
      <div className="rounded-3xl bg-surface border border-border shadow-md p-8 sm:p-12 lg:p-16 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[radial-gradient(circle,rgba(248,228,234,0.6)_0%,transparent_70%)] blur-[70px] pointer-events-none" />

        <div className="max-w-2xl space-y-4 relative z-10">
          <span className="font-mono text-xs uppercase tracking-widest text-primary font-semibold">
            FOR EMPLOYERS & HIRING MANAGERS
          </span>

          <h2 className="font-display text-3xl sm:text-4xl text-text leading-tight tracking-tight">
            Hire early-career talent with better signals.
          </h2>

          <p className="font-ui text-sm sm:text-base text-text-secondary leading-relaxed">
            Publish structured listings, review candidate pitches and video intros, track pipeline analytics, and message shortlisted rookies directly.
          </p>

          <div className="pt-4 flex items-center gap-4 flex-wrap">
            <Link
              to="/register"
              className="inline-flex items-center justify-center font-ui text-sm font-bold px-6 py-3 rounded-xl bg-primary text-white hover:bg-primary-hover active:scale-[0.98] transition-all shadow-xs"
            >
              Start Hiring on RookieRise &rarr;
            </Link>
            <span className="font-ui text-xs text-text-muted">
              Built-in applicant pipeline analytics and direct candidate chat.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalCTA({ isAuthenticated }) {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [displayText, setDisplayText] = useState(CTA_WORDS[0]);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentWord = CTA_WORDS[currentWordIndex];
    let timeout;

    if (!isDeleting && displayText === currentWord) {
      timeout = setTimeout(() => setIsDeleting(true), 1200);
    } else if (isDeleting && displayText === '') {
      timeout = setTimeout(() => {
        setIsDeleting(false);
        setCurrentWordIndex((prev) => (prev + 1) % CTA_WORDS.length);
      }, 250);
    } else if (isDeleting) {
      timeout = setTimeout(() => setDisplayText((prev) => prev.slice(0, -1)), 50);
    } else {
      timeout = setTimeout(() => setDisplayText((prev) => currentWord.slice(0, prev.length + 1)), 90);
    }

    return () => clearTimeout(timeout);
  }, [displayText, isDeleting, currentWordIndex]);

  return (
    <section className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto z-10 text-center select-none">
      <div className="max-w-3xl mx-auto space-y-6">
        <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-text leading-[1.15] tracking-tight">
          Your first career break deserves better tools.
        </h2>

        <div className="min-h-[48px] sm:min-h-[56px] flex items-center justify-center">
          <span className="font-mono font-extrabold text-2xl sm:text-3xl md:text-4xl lg:text-[40px] text-primary tracking-[0.06em] uppercase">
            {displayText}
            <span className="inline-block text-rose font-light ml-1 animate-cursor-blink" aria-hidden="true">
              |
            </span>
          </span>
        </div>

        <div className="pt-4">
          <Link
            to={isAuthenticated ? '/jobs' : '/register'}
            className="inline-flex items-center justify-center font-ui text-base font-bold px-8 py-4 rounded-xl bg-primary text-white hover:bg-primary-hover active:scale-[0.98] transition-all shadow-lg group"
          >
            <span>{isAuthenticated ? 'Explore Opportunities' : 'Get Started with RookieRise'}</span>
            <span className="ml-2 group-hover:translate-x-1 transition-transform">&rarr;</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  const sections = [
    {
      title: 'Platform',
      links: [
        { label: 'Browse Jobs', to: '/jobs' },
        { label: 'How It Works', to: '/#how-it-works', anchor: true },
        { label: 'Skill Match Engine', to: '/#matching', anchor: true },
      ],
    },
    {
      title: 'For Rookies',
      links: [
        { label: 'Create Account', to: '/register' },
        { label: 'Sign In', to: '/login' },
        { label: 'Rookie Dashboard', to: '/dashboard' },
      ],
    },
    {
      title: 'For Recruiters',
      links: [
        { label: 'Recruiter Portal', to: '/recruiter-dashboard' },
        { label: 'Post an Opening', to: '/post-job' },
        { label: 'Candidate Chat', to: '/chat' },
      ],
    },
    {
      title: 'Account',
      links: [
        { label: 'Recover Password', to: '/forgot-password' },
        { label: 'Messages', to: '/chat' },
      ],
    },
  ];

  return (
    <footer className="relative z-10 border-t border-border bg-surface/80 px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-10">
          <div className="lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-white">
                RR
              </div>
              <span className="font-ui text-base font-extrabold text-text">
                Rookie<span className="text-primary">Rise</span>
              </span>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-6 text-text-muted">
              Entry-level job discovery, transparent skill matching, and direct recruiter messaging.
            </p>

            <div className="mt-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-rose-soft/40 px-3 py-1.5 text-xs font-medium text-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Built for early-career talent
              </span>
            </div>
          </div>

          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="mb-4 font-ui text-xs font-bold uppercase tracking-wider text-text">
                {section.title}
              </h3>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.label}>
                    {link.anchor ? (
                      <a
                        href={link.to.replace('/', '')}
                        className="font-ui text-sm text-text-muted transition-colors duration-200 hover:text-primary"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        to={link.to}
                        className="font-ui text-sm text-text-muted transition-colors duration-200 hover:text-primary"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-center sm:flex-row sm:text-left">
          <p className="font-ui text-xs text-text-muted">
            &copy; {new Date().getFullYear()} RookieRise. All rights reserved.
          </p>
          <p className="font-ui text-xs text-text-muted">
            Entry-level hiring without the runaround.
          </p>
        </div>
      </div>
    </footer>
  );
}

function HomePage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="relative">
      <AnimatedBackground />
      <HeroSection isAuthenticated={isAuthenticated} user={user} />
      <ProblemSection />
      <MatchingSection />
      <StoriesSection />
      <ApplyWorkflowSection />
      <TimelineSection />
      <RecruiterSection />
      <FinalCTA isAuthenticated={isAuthenticated} />
      <Footer />
    </div>
  );
}

export default HomePage;
