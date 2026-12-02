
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
    <section className="mt-8 rounded-3xl border border-slate-800 bg-[#0b1429] p-5 shadow-xl sm:p-6">

      {/* Heading */}
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
            <TrendingUp size={15} />
            Earnings Analytics
          </div>

          <h2 className="text-xl font-black text-white">
            Earnings Overview
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Your completed earnings and withdrawals over the last 7 days.
          </p>
        </div>

        <span className="w-fit rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-300">
          Last 7 Days
        </span>
      </div>

      {/* Summary */}
      <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
          <div className="mb-2 flex items-center gap-2 text-xs text-emerald-400">
            <TrendingUp size={16} />
            Total Earnings
          </div>

          <p className="text-2xl font-black text-white">
            ${totalEarnings.toFixed(2)}
          </p>
        </div>

        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4">
          <div className="mb-2 flex items-center gap-2 text-xs text-rose-400">
            <ArrowDownRight size={16} />
            Total Withdrawals
          </div>

          <p className="text-2xl font-black text-white">
            ${totalWithdrawals.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Chart */}
      <div className="rounded-2xl border border-slate-800 bg-[#080f20] p-4 sm:p-5">

        <div className="mb-5 flex flex-wrap items-center gap-5 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            Earnings
          </div>

          <div className="flex items-center gap-2 text-slate-300">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            Withdrawals
          </div>
        </div>

        <div className="flex h-48 items-end justify-between gap-2 border-b border-slate-700 pb-2 sm:gap-4">
          {chartData.map((day) => {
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
                    className="w-3 max-w-[35%] rounded-t-md bg-emerald-400 transition-all duration-500 sm:w-5"
                    style={{
                      height: `${Math.max(earningsHeight, day.earnings > 0 ? 3 : 0)}%`
                    }}
                  />

                  <div
                    title={`Withdrawals: $${day.withdrawals.toFixed(2)}`}
                    className="w-3 max-w-[35%] rounded-t-md bg-rose-400 transition-all duration-500 sm:w-5"
                    style={{
                      height: `${Math.max(withdrawalsHeight, day.withdrawals > 0 ? 3 : 0)}%`
                    }}
                  />
                </div>

                <span className="mt-3 text-[10px] font-semibold text-slate-400 sm:text-xs">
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

      <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-500">
        <Wallet size={14} />
        Figures are calculated from your completed transaction records.
      </div>

    </section>
  );
}
