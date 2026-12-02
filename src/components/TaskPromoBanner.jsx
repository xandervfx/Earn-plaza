
import React from 'react';
import {
  Zap,
  ArrowRight,
  Target,
  Sparkles
} from 'lucide-react';

export default function TaskPromoBanner({ tasksCount = 0 }) {
  const goToTasks = () => {
    document.getElementById('earn-section')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  };

  return (
    <section className="task-promo relative mt-8 overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-r from-[#073b32] via-[#0b2934] to-[#111b3d] p-6 shadow-xl transition-all duration-500 hover:border-emerald-400/50 hover:shadow-[0_0_35px_rgba(16,185,129,0.15)] sm:p-8">

      {/* Animated background lighting */}
      <div className="promo-glow pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-emerald-400/15 blur-3xl" />
      <div className="promo-glow promo-glow-delay pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />

      <div className="relative z-10 flex flex-col justify-between gap-7 md:flex-row md:items-center">

        {/* Text */}
        <div className="max-w-xl">
          <div className="mb-4 flex w-fit items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-300">
            <Sparkles size={13} className="animate-pulse" />
            Earn Plaza Opportunities
          </div>

          <h2 className="text-2xl font-black leading-tight text-white sm:text-3xl">
            Turn your free time into
            <span className="text-emerald-400"> earning opportunities.</span>
          </h2>

          <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300">
            Explore available tasks, complete their instructions and earn rewards when your submissions are approved.
          </p>

          <button
            type="button"
            onClick={goToTasks}
            className="promo-button mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-black text-slate-950 transition-all duration-300 hover:-translate-y-1 hover:bg-emerald-300 hover:shadow-[0_0_25px_rgba(52,211,153,0.45)] active:scale-95"
          >
            Explore Tasks
            <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>

        {/* Visual */}
        <div className="flex shrink-0 items-center justify-center md:pr-8">
          <div className="promo-orbit relative flex h-36 w-36 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/5 shadow-[0_0_35px_rgba(16,185,129,0.12)] sm:h-44 sm:w-44">
            <div className="absolute inset-3 rounded-full border border-dashed border-emerald-400/30" />

            <div className="promo-icon flex h-24 w-24 items-center justify-center rounded-3xl border border-emerald-400/20 bg-emerald-400/10 shadow-[0_0_30px_rgba(16,185,129,0.2)] sm:h-28 sm:w-28">
              <Zap size={52} className="text-emerald-400 drop-shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
            </div>

            <div className="promo-float absolute -right-2 top-4 rounded-xl border border-cyan-400/20 bg-[#102b3a] p-2.5 text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
              <Target size={20} />
            </div>

            <div className="promo-float-delay absolute -bottom-2 -left-2 rounded-xl border border-purple-400/20 bg-[#211c3c] px-3 py-2 shadow-[0_0_20px_rgba(168,85,247,0.2)]">
              <p className="text-[9px] font-bold uppercase text-purple-300">
                Available
              </p>
              <p className="text-lg font-black text-white">
                {tasksCount}
              </p>
            </div>
          </div>
        </div>

      </div>

      <style>{`
        @keyframes promoPulse {
          0%, 100% { opacity: 0.5; transform: scale(0.95); }
          50% { opacity: 1; transform: scale(1.08); }
        }

        @keyframes promoFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-9px); }
        }

        @keyframes promoGlow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }

        .promo-glow {
          animation: promoGlow 5s ease-in-out infinite;
        }

        .promo-glow-delay {
          animation-delay: 2.5s;
        }

        .promo-orbit {
          animation: promoPulse 5s ease-in-out infinite;
        }

        .promo-icon {
          animation: promoFloat 4s ease-in-out infinite;
        }

        .promo-float {
          animation: promoFloat 3.5s ease-in-out infinite;
        }

        .promo-float-delay {
          animation: promoFloat 4s ease-in-out infinite;
          animation-delay: 1s;
        }

        @media (prefers-reduced-motion: reduce) {
          .promo-glow,
          .promo-orbit,
          .promo-icon,
          .promo-float,
          .promo-float-delay {
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
}
