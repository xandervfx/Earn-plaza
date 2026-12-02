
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
    className="group flex w-full items-center gap-3 rounded-2xl border border-slate-800 bg-[#0b1429] p-4 text-left transition hover:-translate-y-1 hover:border-slate-600 hover:bg-[#111e36]"
  >
    <div className={`rounded-xl p-3 ${color}`}>
      <Icon size={21} />
    </div>

    <div className="min-w-0 flex-1">
      <p className="text-sm font-bold text-white">{title}</p>
      <p className="mt-1 text-xs text-slate-400">{description}</p>
    </div>

    <ChevronRight
      size={17}
      className="shrink-0 text-slate-500 transition group-hover:translate-x-1 group-hover:text-white"
    />
  </button>
);

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="rounded-2xl border border-slate-800 bg-[#0b1429] p-5">
    <div className="mb-4 flex items-center justify-between">
      <span className="text-xs font-semibold text-slate-400">{label}</span>
      <div className={`rounded-xl p-2.5 ${color}`}>
        <Icon size={18} />
      </div>
    </div>

    <p className="text-2xl font-black text-white">{value}</p>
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
    <section className="mt-8 space-y-6">

      {/* Section heading */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-400">
          <Activity size={15} />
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
        <StatCard
          icon={ClipboardList}
          label="Available Tasks"
          value={tasksCount}
          color="bg-emerald-500/10 text-emerald-400"
        />

        <StatCard
          icon={Activity}
          label="Transaction Records"
          value={transactionsCount}
          color="bg-cyan-500/10 text-cyan-400"
        />

        <StatCard
          icon={Users}
          label="Referral Program"
          value="Invite & Earn"
          color="bg-purple-500/10 text-purple-400"
        />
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
          <QuickAction
            icon={ArrowDownToLine}
            title="Deposit Funds"
            description="Add funds to your wallet"
            color="bg-emerald-500/10 text-emerald-400"
            onClick={onOpenDeposit}
          />

          <QuickAction
            icon={ArrowUpFromLine}
            title="Withdraw Funds"
            description="Request a wallet withdrawal"
            color="bg-rose-500/10 text-rose-400"
            onClick={onOpenWithdraw}
          />

          <QuickAction
            icon={Pickaxe}
            title="EPT Mining"
            description="Visit your mining dashboard"
            color="bg-cyan-500/10 text-cyan-400"
            onClick={onOpenMining}
          />

          <QuickAction
            icon={Users}
            title="Invite Friends"
            description="Share your referral link"
            color="bg-purple-500/10 text-purple-400"
            onClick={onOpenReferrals}
          />

          <QuickAction
            icon={UserRound}
            title="My Profile"
            description="Manage your account details"
            color="bg-amber-500/10 text-amber-400"
            onClick={onOpenProfile}
          />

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

    </section>
  );
}
