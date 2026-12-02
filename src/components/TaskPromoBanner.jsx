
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
    <section className="relative mt-8 overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-r from-[#073b32] via-[#0b2934] to-[#111b3d] p-6 shadow-xl sm:p-8">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />

      <div className="relative z-10 flex flex-col justify-between gap-7 md:flex-row md:items-center">

        {/* Text */}
        <div className="max-w-xl">
          <div className="mb-4 flex w-fit items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-300">
            <Sparkles size={13} />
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
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-emerald-300"
          >
            Explore Tasks
            <ArrowRight size={17} />
          </button>
        </div>

        {/* Visual */}
        <div className="flex shrink-0 items-center justify-center md:pr-8">
          <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/5 sm:h-44 sm:w-44">
            <div className="absolute inset-3 rounded-full border border-dashed border-emerald-400/30" />

            <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-emerald-400/20 bg-emerald-400/10 shadow-2xl shadow-emerald-500/10 sm:h-28 sm:w-28">
              <Zap size={52} className="text-emerald-400" />
            </div>

            <div className="absolute -right-2 top-4 rounded-xl border border-cyan-400/20 bg-[#102b3a] p-2.5 text-cyan-400 shadow-lg">
              <Target size={20} />
            </div>

            <div className="absolute -bottom-2 -left-2 rounded-xl border border-purple-400/20 bg-[#211c3c] px-3 py-2 shadow-lg">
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
    </section>
  );
}
