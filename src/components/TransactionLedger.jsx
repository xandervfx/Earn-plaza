
import React from 'react';
import {
  ArrowDownLeft,
  Gift,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  History,
  Receipt
} from 'lucide-react';

export default function TransactionLedger({ transactions = [] }) {
  const safeList = Array.isArray(transactions) ? transactions : [];

  const formatDate = (tx) => {
    const rawDate = tx.created_at || tx.date;

    if (!rawDate) return 'Recently';

    const date = new Date(
      typeof rawDate === 'string'
        ? rawDate.replace(' ', 'T')
        : rawDate
    );

    if (isNaN(date.getTime())) return 'Recently';

    return date.toLocaleString('en-NG', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <section className="mt-8 overflow-hidden rounded-3xl border border-slate-800 bg-[#0b1429] text-white shadow-xl">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800 p-5 sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-400">
            <History size={15} />
            Wallet Records
          </div>

          <h2 className="text-xl font-black text-white">
            Recent Activity
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            Your earnings, referral rewards and withdrawal history.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-300">
          <Receipt size={15} className="text-cyan-400" />
          {safeList.length} Records
        </div>
      </div>

      {/* Empty state */}
      {safeList.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
          <div className="mb-4 rounded-2xl border border-slate-700 bg-slate-900 p-4">
            <History size={30} className="text-slate-500" />
          </div>

          <h3 className="font-bold text-white">
            No activity yet
          </h3>

          <p className="mt-2 max-w-xs text-xs leading-6 text-slate-400">
            Your completed earnings and wallet transactions will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/40 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Transaction</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800/70">
                {safeList.map((tx, index) => {
                  const txType = tx.type || 'task_completion';
                  const txStatus = tx.status || 'completed';
                  const amount = Number(tx.amount) || 0;
                  const isWithdrawal = txType === 'withdrawal';
                  const isReferral = txType === 'referral_bonus';

                  return (
                    <tr
                      key={tx._uniqueKey || `tx-${tx.id || 'item'}-${index}`}
                      className="transition hover:bg-slate-800/30"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <TransactionIcon
                            isWithdrawal={isWithdrawal}
                            isReferral={isReferral}
                          />

                          <div>
                            <p className="font-bold text-slate-200">
                              {tx.description || 'Task Activity'}
                            </p>
                            <p className="mt-1 text-[10px] capitalize text-slate-500">
                              {txType.replace(/_/g, ' ')}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-400">
                        {formatDate(tx)}
                      </td>

                      <td className="px-6 py-4">
                        <StatusBadge status={txStatus} />
                      </td>

                      <td className={`px-6 py-4 text-right font-black ${
                        isWithdrawal ? 'text-rose-400' : 'text-emerald-400'
                      }`}>
                        {isWithdrawal ? '-' : '+'}${amount.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile transaction cards */}
          <div className="divide-y divide-slate-800/70 md:hidden">
            {safeList.map((tx, index) => {
              const txType = tx.type || 'task_completion';
              const txStatus = tx.status || 'completed';
              const amount = Number(tx.amount) || 0;
              const isWithdrawal = txType === 'withdrawal';
              const isReferral = txType === 'referral_bonus';

              return (
                <div
                  key={tx._uniqueKey || `mobile-tx-${tx.id || 'item'}-${index}`}
                  className="flex items-center justify-between gap-3 p-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <TransactionIcon
                      isWithdrawal={isWithdrawal}
                      isReferral={isReferral}
                    />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-200">
                        {tx.description || 'Task Activity'}
                      </p>

                      <p className="mt-1 text-[10px] capitalize text-slate-500">
                        {txType.replace(/_/g, ' ')}
                      </p>

                      <p className="mt-1 text-[10px] text-slate-500">
                        {formatDate(tx)}
                      </p>

                      <div className="mt-2">
                        <StatusBadge status={txStatus} />
                      </div>
                    </div>
                  </div>

                  <p className={`shrink-0 text-sm font-black ${
                    isWithdrawal ? 'text-rose-400' : 'text-emerald-400'
                  }`}>
                    {isWithdrawal ? '-' : '+'}${amount.toFixed(2)}
                  </p>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

function TransactionIcon({ isWithdrawal, isReferral }) {
  const style = isWithdrawal
    ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
    : isReferral
    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';

  return (
    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${style}`}>
      {isReferral ? (
        <Gift size={18} />
      ) : isWithdrawal ? (
        <ArrowUpRight size={18} />
      ) : (
        <ArrowDownLeft size={18} />
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const completed = status === 'completed';

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold ${
      completed
        ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
        : 'border-amber-500/20 bg-amber-500/10 text-amber-400'
    }`}>
      {completed ? <CheckCircle2 size={12} /> : <Clock size={12} />}
      <span className="capitalize">{status}</span>
    </span>
  );
}
