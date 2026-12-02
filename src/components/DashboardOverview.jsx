
import React from 'react';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Pickaxe,
  Users,
  UserRound,
  ClipboardList,
  Activity,
  ChevronRight
} from 'lucide-react';

const QuickAction = ({ icon: Icon, title, description, color, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="dashboard-glow-card group relative flex w-full items-center gap-3 overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1429] p-4 text-left transition-all duration-500 hover:-translate-y-1.5 hover:border-emerald-400/40 hover:bg-[#111e36] hover:shadow-[0_12px_35px_rgba(16,185,129,0.13)]"
  >
    <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-emerald-400/0 blur-3xl transition-all duration-700 group-hover:bg-emerald-400/15" />

    <div className={`relative z-10 rounded-xl p-3 transition-all duration-500 group-hover:scale-110 group-hover:shadow-[0_0_22px_currentColor] ${color}`}>
      <Icon size={21} className="transition-transform duration-500 group-hover:rotate-6" />
    </div>

    <div className="relative z-10 min-w-0 flex-1">
      <p className="text-sm font-bold text-white transition-colors group-hover:text-emerald-300">
        {title}
      </p>
      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>

    <ChevronRight
      size={17}
      className="relative z-10 shrink-0 text-slate-500 transition-all duration-300 group-hover:translate-x-1 group-hover:text-emerald-400"
    />
  </button>
);

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="dashboard-glow-card group relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1429] p-5 transition-all duration-500 hover:-translate-y-1 hover:border-cyan-400/30 hover:shadow-[0_12px_35px_rgba(34,211,238,0.10)]">

    <div className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full bg-cyan-400/0 blur-3xl transition-all duration-700 group-hover:bg-cyan-400/10" />

    <div className="relative z-10 mb-4 flex items-center justify-between">
      <span className="text-xs font-semibold text-slate-400 transition-colors group-hover:text-slate-200">
        {label}
      </span>

      <div className={`rounded-xl p-2.5 transition-all duration-500 group-hover:scale-110 group-hover:shadow-[0_0_22px_currentColor] ${color}`}>
        <Icon size={18} className="transition-transform duration-500 group-hover:rotate-12" />
      </div>
    </div>

    <p className="relative z-10 text-2xl font-black text-white transition-all duration-300 group-hover:translate-x-1">
      {value}
    </p>
  </div>
);

export default function DashboardOverview({
  tasksCount = 0,
  transactionsCount = 0,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenMining,
  onOpenReferrals,
  onOpenProfile
}) {
  return (
    <section className="dashboard-overview relative mt-8 space-y-6">

      {/* Animated background lighting */}
      <div className="pointer-events-none absolute -left-16 top-20 -z-10 h-48 w-48 rounded-full bg-emerald-500/5 blur-[90px] dashboard-light" />

      <div className="pointer-events-none absolute -right-10 bottom-10 -z-10 h-48 w-48 rounded-full bg-cyan-500/5 blur-[90px] dashboard-light" />

      {/* Section heading */}
      <div className="dashboard-enter">
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-400">
          <Activity size={15} className="animate-pulse" />
          Account Overview
        </div>

        <h2 className="text-xl font-black text-white sm:text-2xl">
          Your Dashboard
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          Manage your account and access your favourite features.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="dashboard-enter" style={{ animationDelay: '100ms' }}>
          <StatCard
            icon={ClipboardList}
            label="Available Tasks"
            value={tasksCount}
            color="bg-emerald-500/10 text-emerald-400"
          />
        </div>

        <div className="dashboard-enter" style={{ animationDelay: '200ms' }}>
          <StatCard
            icon={Activity}
            label="Transaction Records"
            value={transactionsCount}
            color="bg-cyan-500/10 text-cyan-400"
          />
        </div>

        <div className="dashboard-enter" style={{ animationDelay: '300ms' }}>
          <StatCard
            icon={Users}
            label="Referral Program"
            value="Invite & Earn"
            color="bg-purple-500/10 text-purple-400"
          />
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            Quick Actions
          </h3>
          <span className="text-xs text-slate-500">
            Account shortcuts
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">

          <div className="dashboard-enter" style={{ animationDelay: '100ms' }}>
            <QuickAction
              icon={ArrowDownToLine}
              title="Deposit Funds"
              description="Add funds to your wallet"
              color="bg-emerald-500/10 text-emerald-400"
              onClick={onOpenDeposit}
            />
          </div>

          <div className="dashboard-enter" style={{ animationDelay: '150ms' }}>
            <QuickAction
              icon={ArrowUpFromLine}
              title="Withdraw Funds"
              description="Request a wallet withdrawal"
              color="bg-rose-500/10 text-rose-400"
              onClick={onOpenWithdraw}
            />
          </div>

          <div className="dashboard-enter" style={{ animationDelay: '200ms' }}>
            <QuickAction
              icon={Pickaxe}
              title="EPT Mining"
              description="Visit your mining dashboard"
              color="bg-cyan-500/10 text-cyan-400"
              onClick={onOpenMining}
            />
          </div>

          <div className="dashboard-enter" style={{ animationDelay: '250ms' }}>
            <QuickAction
              icon={Users}
              title="Invite Friends"
              description="Share your referral link"
              color="bg-purple-500/10 text-purple-400"
              onClick={onOpenReferrals}
            />
          </div>

          <div className="dashboard-enter" style={{ animationDelay: '300ms' }}>
            <QuickAction
              icon={UserRound}
              title="My Profile"
              description="Manage your account details"
              color="bg-amber-500/10 text-amber-400"
              onClick={onOpenProfile}
            />
          </div>

          <div className="dashboard-enter" style={{ animationDelay: '350ms' }}>
            <QuickAction
              icon={ClipboardList}
              title="Explore Tasks"
              description="Find available earning tasks"
              color="bg-blue-500/10 text-blue-400"
              onClick={() => {
                document.getElementById('earn-section')?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start'
                });
              }}
            />
          </div>

        </div>
      </div>

      {/* Animation styles */}
      <style>{`
        @keyframes dashboardEntrance {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes dashboardGlow {
          0%, 100% {
            opacity: 0.45;
          }
          50% {
            opacity: 1;
          }
        }

        .dashboard-enter {
          animation: dashboardEntrance 650ms ease-out both;
        }

        .dashboard-light {
          animation: dashboardGlow 5s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .dashboard-enter,
          .dashboard-light {
            animation: none !important;
          }

          .dashboard-glow-card,
          .dashboard-glow-card * {
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

    </section>
  );
}
