import { useEffect, useRef, useState } from 'react';
import { Database, Lock, ShieldCheck, SunMoon } from 'lucide-react';

const PRIVACY_FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Free for every student',
    description: 'All seven Study Hub modules are included at ₹0 with no paid tiers or locked features.',
  },
  {
    icon: Lock,
    title: 'Supabase Auth & RLS',
    description: 'Signed-in accounts are protected by Row Level Security so only you access your rows.',
  },
  {
    icon: Database,
    title: 'Local data stays safe',
    description: 'Your saved subjects, tasks, and notes remain preserved without automatic wipes.',
  },
  {
    icon: SunMoon,
    title: 'System-matched themes',
    description: 'Follows your device appearance automatically in light or dark mode without third-party ads.',
  },
] as const;

const BADGES = ['Free', 'No ads', 'Light & dark', 'Supabase RLS'] as const;

export function SecuritySection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="security"
      ref={sectionRef}
      className="relative py-24 lg:py-32 bg-foreground/[0.02] overflow-hidden"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24">
          {/* Left: Content & True Badges */}
          <div
            className={`transition-all duration-700 ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
            }`}
          >
            <span className="inline-flex items-center gap-3 text-sm font-mono text-muted-foreground mb-6">
              <span className="w-8 h-px bg-foreground/30" aria-hidden="true" />
              Privacy &amp; access
            </span>
            <h2 className="text-4xl lg:text-6xl font-display tracking-tight mb-8">
              Your data
              <br />
              stays yours.
            </h2>
            <p className="text-xl text-muted-foreground leading-relaxed mb-12">
              Designed for calm study without distractions, tracking scripts, or advertising. Only
              the essentials needed to keep your courses organized.
            </p>

            <div className="flex flex-wrap gap-3">
              {BADGES.map((badge, index) => (
                <span
                  key={badge}
                  className={`px-4 py-2 border border-foreground/10 text-sm font-mono transition-all duration-500 ${
                    isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  }`}
                  style={{ transitionDelay: `${index * 50 + 200}ms` }}
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          {/* Right: 4 True Statements */}
          <div className="grid gap-6">
            {PRIVACY_FEATURES.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className={`p-6 border border-foreground/10 hover:border-foreground/20 transition-all duration-500 group ${
                    isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'
                  }`}
                  style={{ transitionDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-start gap-4">
                    <div className="shrink-0 w-10 h-10 flex items-center justify-center border border-foreground/10 group-hover:bg-foreground group-hover:text-background transition-colors duration-300">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-lg font-medium mb-1 group-hover:translate-x-1 transition-transform duration-300">
                        {feature.title}
                      </h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
