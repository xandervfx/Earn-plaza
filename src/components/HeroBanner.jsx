
import React from 'react';
import {
  Sparkles,
  Zap,
  ShieldCheck,
  Wallet,
  ArrowDownToLine,
  ArrowUpFromLine,
  TrendingUp
} from 'lucide-react';

import heroBgImage from '../assets/earnplaza 2nd bckgd image.jpeg';

export default function HeroBanner({
  user,
  balance = 0,
  onOpenDeposit,
  onOpenWithdraw
}) {
  const formattedBalance = Number(balance || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  return (
    <section className="space-y-6 mb-8">

      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-2">
            <Sparkles size={15} />
            Member Dashboard
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'Partner'}!
          </h1>

          <p className="text-sm text-slate-400 mt-2">
            Here's what's happening with your Earn Plaza account today.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span className="text-xs font-semibold text-emerald-300">
            Account Active
          </span>
        </div>
      </div>

      {/* Main Balance Card */}
      <div className="relative isolate overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-[#102d35] via-[#0b1c30] to-[#11152d] p-6 shadow-2xl shadow-emerald-950/20 sm:p-8">

        <div
          className="absolute inset-0 -z-20 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${heroBgImage})` }}
        />

        <div className="absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="absolute -bottom-28 left-1/3 -z-10 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end">

          <div>
            <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-300">
              <div className="rounded-xl border border-white/10 bg-white/10 p-2">
                <Wallet size={18} className="text-emerald-300" />
              </div>
              Available Wallet Balance
            </div>

            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-3xl font-bold text-emerald-300">$</span>
              <span className="text-4xl font-black tracking-tight text-white sm:text-5xl">
                {formattedBalance}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
              <TrendingUp size={15} className="text-emerald-400" />
              <span>Your available Earn Plaza wallet funds</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:flex">
            <button
              type="button"
              onClick={onOpenDeposit}
              className="flex min-w-0 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3.5 text-sm font-black text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-300 active:scale-95"
            >
              <ArrowDownToLine size={18} />
              Deposit
            </button>

            <button
              type="button"
              onClick={onOpenWithdraw}
              className="flex min-w-0 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20 active:scale-95"
            >
              <ArrowUpFromLine size={18} />
              Withdraw
            </button>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-300">
            <div className="flex items-center gap-2">
              <Zap size={15} className="text-amber-400" />
              Earn through simple tasks
            </div>

            <div className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-emerald-400" />
              Secure account activity
            </div>

            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-cyan-400" />
              Referral rewards
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
