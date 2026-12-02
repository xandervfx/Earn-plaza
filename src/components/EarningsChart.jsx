
import React, { useMemo } from 'react';
import { TrendingUp, ArrowDownRight, Wallet } from 'lucide-react';

export default function EarningsChart({ transactions = [] }) {
  const chartData = useMemo(() => {
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);

      days.push({
        key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        earnings: 0,
        withdrawals: 0
      });
    }

    const safeTransactions = Array.isArray(transactions)
      ? transactions
      : [];

    safeTransactions.forEach((tx) => {
      if ((tx.status || 'completed').toLowerCase() !== 'completed') return;

      const rawDate = tx.created_at || tx.date;
      if (!rawDate) return;

      const date = new Date(
        typeof rawDate === 'string'
          ? rawDate.replace(' ', 'T')
          : rawDate
      );

      if (isNaN(date.getTime())) return;

      const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      const day = days.find(item => item.key === key);

      if (!day) return;

      const amount = Math.abs(Number(tx.amount) || 0);

      if ((tx.type || '').toLowerCase() === 'withdrawal') {
        day.withdrawals += amount;
      } else {
        day.earnings += amount;
      }
    });

    return days;
  }, [transactions]);

  const totalEarnings = chartData.reduce(
    (sum, day) => sum + day.earnings,
    0
  );

  const totalWithdrawals = chartData.reduce(
    (sum, day) => sum + day.withdrawals,
    0
  );

  const highestValue = Math.max(
    ...chartData.map(day => Math.max(day.earnings, day.withdrawals)),
    1
  );

  return (
    <section className="group/chart relative mt-8 isolate overflow-hidden rounded-3xl border border-slate-800 bg-[#0b1429] p-5 shadow-xl shadow-black/20 transition-all duration-500 hover:border-emerald-500/20 hover:shadow-2xl hover:shadow-emerald-950/20 motion-safe:animate-[chartFadeIn_0.7s_ease-out] sm:p-6">

      {/* Background glow */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl transition-transform duration-700 group-hover/chart:scale-125" />

      <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-cyan-500/[0.07] blur-3xl transition-transform duration-700 group-hover/chart:scale-125" />

      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />

      <div className="relative">

        {/* Heading */}
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
              <TrendingUp size={15} className="motion-safe:animate-pulse" />
              Earnings Analytics
            </div>

            <h2 className="text-xl font-black text-white transition-colors duration-300 group-hover/chart:text-emerald-50">
              Earnings Overview
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Your completed earnings and withdrawals over the last 7 days.
            </p>
          </div>

          <span className="w-fit rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-300 shadow-lg transition-all duration-300 hover:border-emerald-500/30 hover:text-emerald-300">
            Last 7 Days
          </span>
        </div>

        {/* Summary */}
        <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2">

          <div className="group/earning relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 transition-all duration-500 hover:-translate-y-1 hover:border-emerald-400/50 hover:bg-emerald-500/[0.09] hover:shadow-xl hover:shadow-emerald-950/30">
            <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald-400/10 blur-2xl transition-transform duration-700 group-hover/earning:scale-150" />

            <div className="relative">
              <div className="mb-2 flex items-center gap-2 text-xs text-emerald-400">
                <TrendingUp size={16} className="transition-transform duration-300 group-hover/earning:-translate-y-1 group-hover/earning:scale-110" />
                Total Earnings
              </div>

              <p className="text-2xl font-black text-white transition-colors duration-300 group-hover/earning:text-emerald-200">
                ${totalEarnings.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="group/withdrawal relative overflow-hidden rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 transition-all duration-500 hover:-translate-y-1 hover:border-rose-400/50 hover:bg-rose-500/[0.09] hover:shadow-xl hover:shadow-rose-950/30">
            <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-rose-400/10 blur-2xl transition-transform duration-700 group-hover/withdrawal:scale-150" />

            <div className="relative">
              <div className="mb-2 flex items-center gap-2 text-xs text-rose-400">
                <ArrowDownRight size={16} className="transition-transform duration-300 group-hover/withdrawal:translate-y-1 group-hover/withdrawal:scale-110" />
                Total Withdrawals
              </div>

              <p className="text-2xl font-black text-white transition-colors duration-300 group-hover/withdrawal:text-rose-200">
                ${totalWithdrawals.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="group/graph relative overflow-hidden rounded-2xl border border-slate-800 bg-[#080f20] p-4 transition-all duration-500 hover:border-slate-700 hover:shadow-xl hover:shadow-black/20 sm:p-5">

          <div className="pointer-events-none absolute -right-16 top-0 h-40 w-40 rounded-full bg-cyan-500/[0.04] blur-3xl" />

          <div className="relative">
            <div className="mb-5 flex flex-wrap items-center gap-5 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_9px_rgba(52,211,153,0.8)] motion-safe:animate-pulse" />
                Earnings
              </div>

              <div className="flex items-center gap-2 text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400 shadow-[0_0_9px_rgba(251,113,133,0.8)] motion-safe:animate-pulse" />
                Withdrawals
              </div>
            </div>

            <div className="flex h-48 items-end justify-between gap-2 border-b border-slate-700 pb-2 sm:gap-4">
              {chartData.map((day, index) => {
                const earningsHeight = (day.earnings / highestValue) * 100;
                const withdrawalsHeight = (day.withdrawals / highestValue) * 100;

                return (
                  <div
                    key={day.key}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                  >
                    <div className="flex h-full w-full items-end justify-center gap-1">

                      <div
                        title={`Earnings: $${day.earnings.toFixed(2)}`}
                        className="group/bar relative w-3 max-w-[35%] rounded-t-md bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.25)] transition-all duration-500 ease-out hover:bg-emerald-300 hover:shadow-[0_0_18px_rgba(52,211,153,0.7)] motion-safe:animate-[barRise_0.8s_ease-out_both] sm:w-5"
                        style={{
                          height: `${Math.max(earningsHeight, day.earnings > 0 ? 3 : 0)}%`,
                          animationDelay: `${index * 80}ms`
                        }}
                      />

                      <div
                        title={`Withdrawals: $${day.withdrawals.toFixed(2)}`}
                        className="group/bar relative w-3 max-w-[35%] rounded-t-md bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.2)] transition-all duration-500 ease-out hover:bg-rose-300 hover:shadow-[0_0_18px_rgba(251,113,133,0.7)] motion-safe:animate-[barRise_0.8s_ease-out_both] sm:w-5"
                        style={{
                          height: `${Math.max(withdrawalsHeight, day.withdrawals > 0 ? 3 : 0)}%`,
                          animationDelay: `${index * 80 + 100}ms`
                        }}
                      />

                    </div>

                    <span className="mt-3 text-[10px] font-semibold text-slate-400 transition-colors duration-300 hover:text-white sm:text-xs">
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {totalEarnings === 0 && totalWithdrawals === 0 && (
              <p className="mt-4 text-center text-xs text-slate-500">
                Your chart will display activity when completed transactions are recorded.
              </p>
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-500 transition-colors duration-300 hover:text-slate-300">
          <Wallet size={14} className="text-emerald-500/70" />
          Figures are calculated from your completed transaction records.
        </div>

      </div>

      <style>{`
        @keyframes chartFadeIn {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes barRise {
          from {
            transform: scaleY(0.15);
            opacity: 0.3;
            transform-origin: bottom;
          }
          to {
            transform: scaleY(1);
            opacity: 1;
            transform-origin: bottom;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .group\\/chart *,
          .group\\/chart *::before,
          .group\\/chart *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </section>
  );
}
