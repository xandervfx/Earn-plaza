
import React, { useState, useEffect } from 'react';
import {
  Copy,
  Check,
  Users,
  Gift,
  ArrowUpRight,
  Link2,
  ShieldCheck
} from 'lucide-react';
import { API_BASE } from './config';

export default function ReferralCard({ user }) {
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState({
    referralCode: user?.referral_code || '',
    referralLink: '',
    totalReferrals: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchReferralStats = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/api/user/referrals`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (res.ok) {
          const data = await res.json();

          if (active) {
            setStats((previous) => ({
              ...previous,
              ...data
            }));
          }
        }
      } catch (err) {
        console.error('Failed to load referral stats:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchReferralStats();

    return () => {
      active = false;
    };
  }, [user]);

  const referralCode = stats.referralCode || user?.referral_code || '';

  const referralLink = referralCode
    ? `${window.location.origin}/register?ref=${encodeURIComponent(referralCode)}`
    : '';

  const totalReferrals = Number(stats.totalReferrals) || 0;
  const progress = Math.min((totalReferrals / 3) * 100, 100);
  const remaining = Math.max(3 - totalReferrals, 0);

  const handleCopy = async () => {
    if (!referralLink) return;

    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy referral link:', err);
    }
  };

  return (
    <section className="group/referral relative isolate overflow-hidden rounded-3xl border border-purple-500/20 bg-gradient-to-br from-[#101b32] via-[#0b1429] to-[#11152d] p-5 shadow-xl shadow-purple-950/20 transition-all duration-500 hover:border-purple-400/40 hover:shadow-2xl hover:shadow-purple-900/20 motion-safe:animate-[fadeIn_0.7s_ease-out] sm:p-7">

      {/* Animated background glow */}
      <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-purple-500/15 blur-3xl transition-all duration-700 group-hover/referral:scale-125 group-hover/referral:bg-purple-400/20 motion-safe:animate-pulse" />

      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl transition-all duration-700 group-hover/referral:scale-125 motion-safe:animate-pulse" />

      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-purple-400/60 to-transparent opacity-70" />

      <div className="relative">

        {/* Heading */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-purple-300">
              <Gift size={16} className="motion-safe:animate-bounce" />
              Referral Center
            </div>

            <h2 className="text-xl font-black text-white transition-colors duration-300 group-hover/referral:text-purple-100 sm:text-2xl">
              Invite Friends. Earn More.
            </h2>

            <p className="mt-2 max-w-lg text-sm leading-6 text-slate-400">
              Share your referral link and earn commission when invited
              friends complete eligible tasks.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 shadow-lg shadow-emerald-500/5 transition-all duration-300 hover:border-emerald-400/50 hover:shadow-emerald-500/15">
            <ShieldCheck size={15} className="text-emerald-400 motion-safe:animate-pulse" />
            <span className="text-xs font-semibold text-emerald-300">
              Referral Rewards
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

          {/* Referral progress */}
          <div className="group/stat relative overflow-hidden rounded-2xl border border-purple-400/10 bg-white/[0.04] p-5 transition-all duration-500 hover:-translate-y-1 hover:border-purple-400/40 hover:bg-purple-500/[0.06] hover:shadow-xl hover:shadow-purple-950/30">
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-purple-500/10 blur-2xl transition-transform duration-700 group-hover/stat:scale-150" />

            <div className="relative">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-purple-500/15 p-3 text-purple-300 shadow-lg shadow-purple-500/10 transition-all duration-300 group-hover/stat:scale-110 group-hover/stat:bg-purple-500/25 group-hover/stat:shadow-purple-500/20">
                    <Users size={21} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400">
                      Total Referrals
                    </p>
                    <p className="mt-1 text-2xl font-black text-white transition-colors group-hover/stat:text-purple-200">
                      {loading ? '...' : totalReferrals}
                    </p>
                  </div>
                </div>

                <ArrowUpRight size={19} className="text-slate-500 transition-all duration-300 group-hover/stat:-translate-y-1 group-hover/stat:translate-x-1 group-hover/stat:text-purple-300" />
              </div>

              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  Withdrawal eligibility progress
                </span>
                <span className="font-bold text-emerald-400">
                  {loading ? '...' : `${Math.round(progress)}%`}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-slate-800 shadow-inner">
                <div
                  className="relative h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 shadow-[0_0_12px_rgba(52,211,153,0.45)] transition-all duration-1000 ease-out"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent motion-safe:animate-[shimmer_2.5s_infinite]" />
                </div>
              </div>

              <p className="mt-3 text-xs text-slate-400">
                {loading
                  ? 'Loading referral progress...'
                  : remaining === 0
                    ? 'You have reached the 3-referral requirement.'
                    : `You need ${remaining} more referral${remaining === 1 ? '' : 's'} to meet the withdrawal requirement.`}
              </p>
            </div>
          </div>

          {/* Referral link */}
          <div className="group/link relative overflow-hidden rounded-2xl border border-emerald-400/10 bg-white/[0.04] p-5 transition-all duration-500 hover:-translate-y-1 hover:border-emerald-400/40 hover:bg-emerald-500/[0.05] hover:shadow-xl hover:shadow-emerald-950/30">
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-500/10 blur-2xl transition-transform duration-700 group-hover/link:scale-150" />

            <div className="relative">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-xl bg-emerald-500/15 p-3 text-emerald-300 shadow-lg shadow-emerald-500/10 transition-all duration-300 group-hover/link:scale-110 group-hover/link:bg-emerald-500/25 group-hover/link:shadow-emerald-500/20">
                  <Link2 size={21} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400">
                    Your Referral Code
                  </p>
                  <p className="mt-1 text-xl font-black tracking-wider text-white transition-colors group-hover/link:text-emerald-200">
                    {referralCode || 'Loading...'}
                  </p>
                </div>
              </div>

              <p className="mb-3 text-xs text-slate-400">
                Share your personal link with friends.
              </p>

              <div className="flex min-w-0 items-center gap-2 rounded-xl border border-slate-700 bg-[#070e1d] p-1.5 transition-all duration-300 focus-within:border-emerald-400/60 focus-within:shadow-lg focus-within:shadow-emerald-500/10">
                <input
                  type="text"
                  readOnly
                  value={referralLink}
                  aria-label="Your referral link"
                  className="min-w-0 flex-1 bg-transparent px-2 text-xs text-slate-300 outline-none"
                />

                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!referralLink}
                  className="flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-2.5 text-xs font-black text-slate-950 shadow-lg shadow-emerald-500/10 transition-all duration-300 hover:scale-105 hover:bg-emerald-300 hover:shadow-emerald-400/30 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {copied ? <Check size={14} className="motion-safe:animate-bounce" /> : <Copy size={14} />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="group/footer mt-5 flex flex-col gap-2 rounded-xl border border-amber-500/10 bg-amber-500/[0.05] px-4 py-3 transition-all duration-300 hover:border-amber-400/30 hover:bg-amber-500/[0.08] sm:flex-row sm:items-center">
          <Gift size={16} className="shrink-0 text-amber-400 transition-transform duration-300 group-hover/footer:rotate-12 group-hover/footer:scale-110" />
          <p className="text-xs leading-5 text-slate-300">
            <span className="font-bold text-amber-300">
              Withdrawal requirement:
            </span>{' '}
            At least 3 referrals are required before requesting a cash withdrawal.
          </p>
        </div>

      </div>

      {/* Motion styles */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }

        @media (prefers-reduced-motion: reduce) {
          .group\\/referral *,
          .group\\/referral *::before,
          .group\\/referral *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </section>
  );
}
