
import React from "react";
import { Coins, Clock, Pickaxe } from "lucide-react";

const StatItem = ({ icon: Icon, label, value, delay = "0s" }) => (
  <div
    className="mining-stat-card group relative overflow-hidden rounded-xl border border-slate-700 bg-slate-900 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/40 hover:shadow-[0_8px_25px_rgba(16,185,129,0.12)]"
    style={{ animationDelay: delay }}
  >
    <div className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-emerald-500/10 blur-2xl transition-all duration-500 group-hover:bg-emerald-400/20" />

    <div className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-emerald-400/[0.04] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

    <div className="relative z-10 mb-3 flex items-center gap-2 text-slate-400">
      <div className="rounded-lg border border-emerald-500/15 bg-emerald-500/10 p-2 transition-all duration-300 group-hover:scale-110 group-hover:border-emerald-400/40 group-hover:bg-emerald-500/20 group-hover:shadow-[0_0_15px_rgba(16,185,129,0.2)]">
        <Icon
          size={18}
          className="text-emerald-400 transition-all duration-300 group-hover:drop-shadow-[0_0_7px_rgba(52,211,153,0.9)]"
        />
      </div>

      <span className="text-sm">{label}</span>
    </div>

    <p className="relative z-10 text-xl font-bold text-white transition-colors duration-300 group-hover:text-emerald-100">
      {value}
    </p>

    <div className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-emerald-400/70 via-cyan-400/40 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
  </div>
);

export default function MiningStats({
  totalPoints = 0,
  sessions = 0,
  totalTime = "0h"
}) {
  return (
    <section className="mining-stats-section space-y-3">
      <style>{`
        @keyframes statsEnter {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes statsHeadingGlow {
          0%, 100% {
            text-shadow: 0 0 5px rgba(52,211,153,0);
          }
          50% {
            text-shadow: 0 0 12px rgba(52,211,153,.25);
          }
        }

        .mining-stat-card {
          animation: statsEnter .55s ease-out both;
        }

        .mining-stats-heading {
          animation: statsHeadingGlow 3s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .mining-stats-section *,
          .mining-stats-section *::before,
          .mining-stats-section *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <h3 className="mining-stats-heading text-lg font-bold text-white">
        Mining Overview
      </h3>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatItem
          icon={Coins}
          label="Total EPT"
          value={Number(totalPoints).toLocaleString()}
          delay="0s"
        />

        <StatItem
          icon={Pickaxe}
          label="Sessions"
          value={sessions}
          delay=".1s"
        />

        <StatItem
          icon={Clock}
          label="Mining Time"
          value={totalTime}
          delay=".2s"
        />
      </div>
    </section>
  );
}
