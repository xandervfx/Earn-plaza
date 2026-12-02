
import React, { useState, useEffect } from 'react';
import {
  X,
  AlertCircle,
  Wallet,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Building2,
  CreditCard,
  Bitcoin,
  Gift,
  CheckCircle2,
  Clock,
  Users,
  Sparkles
} from 'lucide-react';
import { API_BASE } from './config';

const NIGERIAN_BANKS = [
  'Access Bank',
  'Citibank Nigeria',
  'Ecobank Nigeria',
  'Fidelity Bank',
  'First Bank of Nigeria',
  'First City Monument Bank (FCMB)',
  'Globus Bank',
  'Guaranty Trust Bank (GTB)',
  'Heritage Bank',
  'Jaiz Bank',
  'Keystone Bank',
  'Kuda Bank',
  'Moniepoint MFB',
  'OPay Digital Services',
  'Palmpay',
  'Polaris Bank',
  'Providus Bank',
  'Stanbic IBTC Bank',
  'Standard Chartered Bank',
  'Sterling Bank',
  'Suntrust Bank',
  'Union Bank of Nigeria',
  'United Bank for Africa (UBA)',
  'Unity Bank',
  'Wema Bank',
  'Zenith Bank'
];

const PAYOUT_METHODS = [
  { id: 'Bank Transfer', label: 'Bank Transfer', icon: Building2, detail: 'Nigerian bank account' },
  { id: 'PayPal', label: 'PayPal', icon: CreditCard, detail: 'PayPal email address' },
  { id: 'USDT (Crypto)', label: 'USDT', icon: Bitcoin, detail: 'TRC20 / ERC20 wallet' },
  { id: 'Gift Card', label: 'Gift Card', icon: Gift, detail: 'Amazon / Google Play' }
];

const MIN_WITHDRAWAL = 10;
const REQUIRED_REFERRALS = 3;

const WithdrawalModal = ({
  isOpen = true,
  onClose = () => {},
  user,
  balance = 0,
  onWithdrawSuccess,
  standalone = false
}) => {
  const [payoutMethod, setPayoutMethod] = useState('Bank Transfer');
  const [accountName, setAccountName] = useState('');
  const [accountNo, setAccountNo] = useState('');
  const [bankName, setBankName] = useState('');
  const [destinationDetail, setDestinationDetail] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [userReferrals, setUserReferrals] = useState(0);
  const [isLoadingReferrals, setIsLoadingReferrals] = useState(true);

  const pageIsActive = standalone || isOpen;

  useEffect(() => {
    if (!pageIsActive) return;

    let cancelled = false;

    const fetchReferrals = async () => {
      setIsLoadingReferrals(true);

      try {
        const response = await fetch(`${API_BASE}/api/user/referrals`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });

        const data = await response.json();

        if (!cancelled && response.ok) {
          setUserReferrals(Number(data.totalReferrals) || 0);
        }
      } catch (err) {
        console.error('Failed to fetch referrals:', err);
      } finally {
        if (!cancelled) setIsLoadingReferrals(false);
      }
    };

    fetchReferrals();

    return () => {
      cancelled = true;
    };
  }, [pageIsActive, user?.id]);

  useEffect(() => {
    if (!isOpen || standalone) return;

    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, standalone, onClose]);

  if (!standalone && !isOpen) return null;

  const numAmount = Number(amount) || 0;
  const fee = numAmount * 0.25;
  const netAmount = Math.max(0, numAmount - fee);

  const referralProgress = Math.min(
    100,
    (userReferrals / REQUIRED_REFERRALS) * 100
  );

  const referralsRemaining = Math.max(0, REQUIRED_REFERRALS - userReferrals);

  const handleWithdraw = async (event) => {
    event.preventDefault();

    if (isProcessing) return;

    setError('');

    if (isLoadingReferrals) {
      setError('Please wait while we check your referral count.');
      return;
    }

    if (userReferrals < REQUIRED_REFERRALS) {
      setError(
        `You need at least ${REQUIRED_REFERRALS} referrals to withdraw. Current referrals: ${userReferrals}.`
      );
      return;
    }

    if (!Number.isFinite(numAmount) || numAmount < MIN_WITHDRAWAL) {
      setError(`Minimum withdrawal amount is $${MIN_WITHDRAWAL}.`);
      return;
    }

    if (numAmount > Number(balance)) {
      setError('Insufficient wallet balance.');
      return;
    }

    if (!user) {
      setError('Please log in to continue.');
      return;
    }

    let fullAccountDetails = '';

    if (payoutMethod === 'Bank Transfer') {
      if (!accountName.trim() || !/^\d{10}$/.test(accountNo)) {
        setError('Please enter a valid account name and 10-digit account number.');
        return;
      }

      fullAccountDetails =
        `Bank: ${bankName} | Acc No: ${accountNo} | Name: ${accountName.trim()}`;
    } else {
      if (!destinationDetail.trim()) {
        setError('Please enter your payout details.');
        return;
      }

      fullAccountDetails = `${payoutMethod}: ${destinationDetail.trim()}`;
    }

    if (!onWithdrawSuccess) {
      setError('Withdrawal service is currently unavailable.');
      return;
    }

    setIsProcessing(true);

    try {
      await onWithdrawSuccess({
        amount: numAmount,
        netAmount,
        method: payoutMethod,
        accountDetails: fullAccountDetails
      });

      setAmount('');
      setAccountName('');
      setAccountNo('');
      setDestinationDetail('');

      if (standalone) {
        window.location.hash = '';
      } else {
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Withdrawal request failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const content = (
    <div className="withdrawal-shell relative w-full max-w-xl overflow-hidden rounded-3xl border border-cyan-400/20 bg-[#050816] text-white shadow-2xl shadow-cyan-950/40">

      <style>{`
        @keyframes withdrawalEnter {
          from { opacity: 0; transform: translateY(18px) scale(.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes withdrawalGlow {
          0%, 100% { opacity: .45; transform: scale(1); }
          50% { opacity: .85; transform: scale(1.12); }
        }

        @keyframes withdrawalFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        @keyframes withdrawalShine {
          0% { transform: translateX(-150%) skewX(-18deg); }
          100% { transform: translateX(250%) skewX(-18deg); }
        }

        @keyframes withdrawalProgress {
          from { background-position: 0 0; }
          to { background-position: 40px 0; }
        }

        .withdrawal-shell {
          animation: withdrawalEnter .55s cubic-bezier(.2,.75,.25,1) both;
          isolation: isolate;
        }

        .withdrawal-glow {
          animation: withdrawalGlow 5s ease-in-out infinite;
        }

        .withdrawal-float {
          animation: withdrawalFloat 4s ease-in-out infinite;
        }

        .withdrawal-shine {
          position: absolute;
          inset: 0 auto 0 0;
          width: 35%;
          pointer-events: none;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.09), transparent);
          animation: withdrawalShine 7s ease-in-out infinite;
        }

        .withdrawal-card {
          transition: border-color .25s ease, box-shadow .25s ease, transform .25s ease, background .25s ease;
        }

        .withdrawal-card:hover {
          border-color: rgba(103,232,249,.3);
          box-shadow: 0 8px 28px rgba(6,182,212,.08);
        }

        .withdrawal-input {
          transition: border-color .2s ease, box-shadow .2s ease, background .2s ease;
        }

        .withdrawal-input:focus {
          border-color: rgba(34,211,238,.7);
          background: #122440;
          box-shadow: 0 0 0 3px rgba(34,211,238,.09), 0 0 20px rgba(34,211,238,.07);
        }

        .withdrawal-method {
          transition: all .25s ease;
        }

        .withdrawal-method:hover {
          transform: translateY(-2px);
        }

        .withdrawal-button {
          position: relative;
          overflow: hidden;
          transition: transform .2s ease, box-shadow .2s ease, filter .2s ease;
        }

        .withdrawal-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 28px rgba(16,185,129,.25);
          filter: brightness(1.08);
        }

        .withdrawal-button:active:not(:disabled) {
          transform: scale(.99);
        }

        .withdrawal-progress {
          background-size: 40px 40px;
          animation: withdrawalProgress 2s linear infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .withdrawal-shell,
          .withdrawal-glow,
          .withdrawal-float,
          .withdrawal-shine,
          .withdrawal-progress {
            animation: none !important;
          }

          .withdrawal-card,
          .withdrawal-method,
          .withdrawal-button {
            transition: none !important;
          }
        }
      `}</style>

      {/* Background effects */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl withdrawal-glow" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl withdrawal-glow" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-48 w-48 -translate-x-1/2 rounded-full bg-emerald-400/[0.035] blur-3xl" />

      {/* Header */}
      <div className="relative border-b border-white/10 px-5 pb-6 pt-5 sm:px-7">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {standalone && (
              <button
                type="button"
                onClick={() => window.history.back()}
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 transition duration-300 hover:-translate-x-0.5 hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-200"
              >
                <ArrowLeft size={18} />
              </button>
            )}

            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300 shadow-lg shadow-cyan-500/10 transition duration-300 hover:scale-105 hover:shadow-cyan-500/25">
              <Wallet size={22} className="withdrawal-float" />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight">Withdraw Funds</h2>
              <p className="text-xs text-slate-400">Move your earnings to your account</p>
            </div>
          </div>

          {!standalone && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 transition duration-300 hover:rotate-90 hover:border-red-400/30 hover:bg-red-500/10 hover:text-red-300"
            >
              <X size={19} />
            </button>
          )}
        </div>

        {/* Balance card */}
        <div className="withdrawal-card relative overflow-hidden rounded-2xl border border-cyan-400/25 bg-gradient-to-br from-[#10243d] via-[#0b1830] to-[#171333] p-5 shadow-lg shadow-cyan-950/20">
          <div className="absolute -right-5 -top-8 h-32 w-32 rounded-full bg-cyan-400/15 blur-2xl withdrawal-glow" />
          <div className="absolute -bottom-12 left-1/3 h-28 w-28 rounded-full bg-purple-400/10 blur-2xl withdrawal-glow" />
          <div className="withdrawal-shine" />

          <div className="relative flex items-center justify-between">
            <div>
              <p className="mb-2 text-sm text-slate-400">Available wallet balance</p>
              <h3 className="text-3xl font-black tracking-tight text-white drop-shadow-[0_0_14px_rgba(103,232,249,0.15)] sm:text-4xl">
                ${Number(balance || 0).toFixed(2)}
              </h3>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-cyan-300">
                <Sparkles size={13} className="animate-pulse" />
                Your available earnings
              </p>
            </div>

            <div className="withdrawal-float flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-300/30 bg-cyan-300/10 text-cyan-300 shadow-lg shadow-cyan-500/10">
              <Wallet size={27} />
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleWithdraw} className="relative space-y-5 px-5 py-6 sm:px-7">

        {/* Referral eligibility */}
        <div className="withdrawal-card rounded-2xl border border-white/10 bg-[#0b1429] p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-purple-400/10 p-2 text-purple-300 shadow-lg shadow-purple-500/5">
                <Users size={17} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Referral requirement</p>
                <p className="text-xs text-slate-400">Minimum 3 referrals to withdraw</p>
              </div>
            </div>

            <span className={`text-sm font-bold ${
              userReferrals >= REQUIRED_REFERRALS
                ? 'text-emerald-400'
                : 'text-cyan-300'
            }`}>
              {isLoadingReferrals ? 'Checking...' : `${userReferrals}/3`}
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="withdrawal-progress h-full rounded-full bg-gradient-to-r from-cyan-400 via-purple-400 to-cyan-400 transition-all duration-700"
              style={{
                width: `${referralProgress}%`,
                backgroundSize: '40px 40px'
              }}
            />
          </div>

          <div className="mt-3 flex items-center gap-2 text-xs">
            {isLoadingReferrals ? (
              <Clock size={14} className="animate-pulse text-slate-400" />
            ) : userReferrals >= REQUIRED_REFERRALS ? (
              <CheckCircle2 size={14} className="text-emerald-400" />
            ) : (
              <AlertCircle size={14} className="text-amber-400" />
            )}

            <span className="text-slate-400">
              {isLoadingReferrals
                ? 'Checking your referral eligibility...'
                : userReferrals >= REQUIRED_REFERRALS
                  ? 'You have met the referral requirement.'
                  : `${referralsRemaining} more referral${referralsRemaining === 1 ? '' : 's'} needed before withdrawing.`}
            </span>
          </div>
        </div>

        {/* Withdrawal amount */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-200">
            Withdrawal amount (USD)
          </label>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-cyan-300">
              $
            </span>
            <input
              type="number"
              min={MIN_WITHDRAWAL}
              step="0.01"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError('');
              }}
              placeholder="Enter amount"
              className="withdrawal-input w-full rounded-xl border border-white/10 bg-[#101d37] py-4 pl-10 pr-4 text-lg font-semibold text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <div className="mt-2 flex justify-between text-xs text-slate-500">
            <span>Minimum: $10.00</span>
            <button
              type="button"
              onClick={() => setAmount(String(Number(balance || 0).toFixed(2)))}
              className="font-semibold text-cyan-300 transition-colors hover:text-cyan-100 hover:drop-shadow-[0_0_8px_rgba(103,232,249,0.5)]"
            >
              Use available balance
            </button>
          </div>
        </div>

        {/* Payout method */}
        <div>
          <label className="mb-3 block text-sm font-semibold text-slate-200">
            Select payout method
          </label>

          <div className="grid grid-cols-2 gap-3">
            {PAYOUT_METHODS.map((method) => {
              const Icon = method.icon;
              const selected = payoutMethod === method.id;

              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => {
                    setPayoutMethod(method.id);
                    setError('');
                  }}
                  className={`withdrawal-method flex items-center gap-3 rounded-xl border p-3 text-left ${
                    selected
                      ? 'border-cyan-400/60 bg-cyan-400/10 shadow-lg shadow-cyan-950/30 ring-1 ring-cyan-400/10'
                      : 'border-white/10 bg-[#0b1429] hover:border-white/20 hover:bg-[#101d37]'
                  }`}
                >
                  <div className={`rounded-lg p-2 transition duration-300 ${
                    selected
                      ? 'bg-cyan-400/15 text-cyan-300 shadow-md shadow-cyan-500/10'
                      : 'bg-white/5 text-slate-400'
                  }`}>
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className={`text-sm font-semibold ${
                      selected ? 'text-cyan-200' : 'text-slate-200'
                    }`}>
                      {method.label}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500">
                      {method.detail}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bank details */}
        {payoutMethod === 'Bank Transfer' ? (
          <div className="withdrawal-card space-y-3 rounded-2xl border border-white/10 bg-[#0b1429] p-4">
            <div className="mb-1 flex items-center gap-2">
              <Building2 size={17} className="text-cyan-300" />
              <h3 className="text-sm font-semibold text-white">Bank account details</h3>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-slate-400">Select bank</label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="withdrawal-input w-full rounded-xl border border-white/10 bg-[#101d37] px-3 py-3 text-sm text-white outline-none"
              >
                <option value="">Choose your bank</option>
                {NIGERIAN_BANKS.map((bank) => (
                  <option key={bank} value={bank} className="bg-[#101d37]">
                    {bank}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-slate-400">Account number</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={accountNo}
                onChange={(e) => setAccountNo(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit account number"
                className="withdrawal-input w-full rounded-xl border border-white/10 bg-[#101d37] px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-slate-400">Account name</label>
              <input
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="Name on your bank account"
                className="withdrawal-input w-full rounded-xl border border-white/10 bg-[#101d37] px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500"
              />
            </div>
          </div>
        ) : (
          <div className="withdrawal-card rounded-2xl border border-white/10 bg-[#0b1429] p-4">
            <div className="mb-3 flex items-center gap-2">
              <Wallet size={17} className="text-cyan-300" />
              <h3 className="text-sm font-semibold text-white">
                {payoutMethod} details
              </h3>
            </div>

            <label className="mb-1.5 block text-xs text-slate-400">
              {payoutMethod === 'PayPal'
                ? 'PayPal email address'
                : payoutMethod === 'USDT (Crypto)'
                  ? 'USDT wallet address and network'
                  : 'Gift card details'}
            </label>

            <textarea
              value={destinationDetail}
              onChange={(e) => setDestinationDetail(e.target.value)}
              rows={3}
              placeholder={
                payoutMethod === 'PayPal'
                  ? 'Enter your PayPal email'
                  : payoutMethod === 'USDT (Crypto)'
                    ? 'Enter wallet address and specify TRC20 or ERC20'
                    : 'Enter your gift card preference and details'
              }
              className="withdrawal-input w-full resize-none rounded-xl border border-white/10 bg-[#101d37] px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500"
            />
          </div>
        )}

        {/* Payout estimate */}
        <div className="withdrawal-card rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-emerald-400/10 to-[#0b1429] p-4 shadow-lg shadow-emerald-950/10">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck size={17} className="text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">Payout estimate</h3>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-400">
              <span>Requested amount</span>
              <span className="text-white">${numAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Service fee (25%)</span>
              <span className="text-rose-300">-${fee.toFixed(2)}</span>
            </div>
            <div className="my-2 border-t border-white/10" />
            <div className="flex justify-between font-bold">
              <span className="text-slate-200">Estimated payout</span>
              <span className="text-lg text-emerald-300 drop-shadow-[0_0_10px_rgba(110,231,183,0.2)]">
                ${netAmount.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Rules */}
        <div className="withdrawal-card rounded-xl border border-white/10 bg-[#0b1429]/80 p-3 text-xs leading-relaxed text-slate-400">
          <p className="mb-1 font-semibold text-slate-300">Before you submit</p>
          <p>• Minimum withdrawal: $10.</p>
          <p>• A 25% service fee is deducted from the requested amount.</p>
          <p>• At least 3 referrals are required.</p>
          <p>• Withdrawal requests are subject to verification and approval.</p>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300 shadow-lg shadow-red-950/10">
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isProcessing || isLoadingReferrals}
          className="withdrawal-button group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 py-4 font-bold text-[#04130d] shadow-lg shadow-emerald-950/30 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

          {isProcessing ? (
            <>
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-950/30 border-t-emerald-950" />
              Processing request...
            </>
          ) : (
            <>
              Submit withdrawal request
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>

        <p className="text-center text-[11px] text-slate-500">
          <ShieldCheck size={12} className="mr-1 inline text-emerald-400" />
          Your payout details are submitted securely for processing.
        </p>
      </form>
    </div>
  );

  if (standalone) {
    return (
      <div className="min-h-screen bg-[#050816] px-3 py-8 sm:px-6">
        <div className="mx-auto flex min-h-[80vh] max-w-3xl items-start justify-center">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="my-auto w-full max-w-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {content}
      </div>
    </div>
  );
};

export default WithdrawalModal;
