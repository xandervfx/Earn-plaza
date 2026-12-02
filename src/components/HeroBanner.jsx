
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
    <section className="hero-section space-y-6 mb-8">

      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-2">
            <Sparkles size={15} className="hero-sparkle" />
            Member Dashboard
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'Partner'}!
          </h1>

          <p className="text-sm text-slate-400 mt-2">
            Here's what's happening with your Earn Plaza account today.
          </p>
        </div>

        <div className="hero-status flex items-center gap-2 self-start rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2">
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
      <div className="hero-balance-card relative isolate overflow-hidden rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-[#102d35] via-[#0b1c30] to-[#11152d] p-6 shadow-2xl shadow-emerald-950/20 sm:p-8">

        <div
          className="absolute inset-0 -z-20 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${heroBgImage})` }}
        />

        {/* Animated glow layers */}
        <div className="hero-glow hero-glow-one absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl" />
        <div className="hero-glow hero-glow-two absolute -bottom-28 left-1/3 -z-10 h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl" />

        {/* Moving shine */}
        <div className="hero-shine pointer-events-none absolute inset-0 -z-0" />

        <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">

          <div>
            <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-300">
              <div className="hero-wallet-icon rounded-xl border border-white/10 bg-white/10 p-2">
                <Wallet size={18} className="text-emerald-300" />
              </div>
              Available Wallet Balance
            </div>

            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-3xl font-bold text-emerald-300">$</span>
              <span className="hero-balance-text text-4xl font-black tracking-tight text-white sm:text-5xl">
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
              className="hero-deposit-button flex min-w-0 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-3.5 text-sm font-black text-slate-950 shadow-lg shadow-emerald-500/20 transition-all duration-300 hover:-translate-y-1 hover:bg-emerald-300 hover:shadow-[0_0_28px_rgba(52,211,153,0.45)] active:scale-95"
            >
              <ArrowDownToLine size={18} />
              Deposit
            </button>

            <button
              type="button"
              onClick={onOpenWithdraw}
              className="hero-withdraw-button flex min-w-0 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3.5 text-sm font-bold text-white backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-cyan-300/40 hover:bg-white/20 hover:shadow-[0_0_25px_rgba(34,211,238,0.18)] active:scale-95"
            >
              <ArrowUpFromLine size={18} />
              Withdraw
            </button>
          </div>
        </div>

        <div className="relative z-10 mt-8 border-t border-white/10 pt-5">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-300">
            <div className="flex items-center gap-2">
              <Zap size={15} className="text-amber-400 hero-feature-icon" />
              Earn through simple tasks
            </div>

            <div className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-emerald-400 hero-feature-icon" />
              Secure account activity
            </div>

            <div className="flex items-center gap-2">
              <Sparkles size={15} className="text-cyan-400 hero-feature-icon" />
              Referral rewards
            </div>
          </div>
        </div>
      </div>

      {/* Visual Effects */}
      <style>{`
        @keyframes heroGlow {
          0%, 100% {
            opacity: 0.45;
            transform: scale(0.95);
          }
          50% {
            opacity: 1;
            transform: scale(1.12);
          }
        }

        @keyframes heroShine {
          0% { transform: translateX(-150%) skewX(-20deg); }
          45%, 100% { transform: translateX(150%) skewX(-20deg); }
        }

        @keyframes heroWalletFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }

        @keyframes heroSparkle {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; filter: drop-shadow(0 0 7px currentColor); }
        }

        .hero-balance-card {
          animation: heroCardEntrance 800ms ease-out both;
          transition: border-color 400ms, box-shadow 400ms;
        }

        @keyframes heroCardEntrance {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .hero-balance-card:hover {
          border-color: rgba(52, 211, 153, 0.45);
          box-shadow: 0 15px 55px rgba(16, 185, 129, 0.13);
        }

        .hero-glow {
          animation: heroGlow 6s ease-in-out infinite;
        }

        .hero-glow-two {
          animation-delay: 3s;
        }

        .hero-shine {
          width: 35%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255,255,255,0.055),
            transparent
          );
          animation: heroShine 9s ease-in-out infinite;
        }

        .hero-wallet-icon {
          animation: heroWalletFloat 4s ease-in-out infinite;
          box-shadow: 0 0 15px rgba(52,211,153,0.12);
        }

        .hero-balance-text {
          text-shadow: 0 0 22px rgba(52,211,153,0.13);
        }

        .hero-sparkle,
        .hero-feature-icon {
          animation: heroSparkle 3s ease-in-out infinite;
        }

        .hero-withdraw-button:hover svg,
        .hero-deposit-button:hover svg {
          transform: translateY(-2px);
        }

        .hero-deposit-button svg,
        .hero-withdraw-button svg {
          transition: transform 300ms ease;
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-balance-card,
          .hero-glow,
          .hero-shine,
          .hero-wallet-icon,
          .hero-sparkle,
          .hero-feature-icon {
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
}
