
import React, { useState, useEffect } from 'react';
import {
  Wallet,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
  Copy,
  Clock,
  Sparkles,
  CreditCard,
  Coins,
  ArrowDownToLine,
  CircleDollarSign,
  ExternalLink
} from 'lucide-react';
import { API_BASE } from './config';

const CRYPTO_WALLET = '0x826D0987B2536fB7e4DAf457c8e8b2d8fdAcb5Aa';

export default function DepositModal({
  isOpen = true,
  onClose = () => {},
  onSuccess,
  standalone = false
}) {
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [referenceId, setReferenceId] = useState('');
  const [proofUrl, setProofUrl] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [paymentRequest, setPaymentRequest] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [isCreatingPayment, setIsCreatingPayment] = useState(false);

  const isCrypto = paymentMethod === 'Crypto (USDT BEP20)';
  const isExpired = isCrypto && paymentRequest && remainingSeconds <= 0;

  useEffect(() => {
    if (!paymentRequest || remainingSeconds <= 0) return;

    const timer = setInterval(() => {
      setRemainingSeconds(previous => Math.max(0, previous - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [paymentRequest, remainingSeconds]);

  if (!standalone && !isOpen) return null;

  const getToken = () => localStorage.getItem('token');

  const validateAmount = () => {
    const numericAmount = Number(amount);

    if (!amount || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Enter a valid deposit amount greater than zero.');
      return null;
    }

    return numericAmount;
  };

  const handlePayNow = async () => {
    if (isCreatingPayment) return;

    const numericAmount = validateAmount();
    if (numericAmount === null) return;

    const token = getToken();

    if (!token) {
      setError('Your session has expired. Please log in again.');
      return;
    }

    setError('');
    setSuccess('');
    setIsCreatingPayment(true);

    try {
      const response = await fetch(`${API_BASE}/api/user/deposit/pay-now`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ amount: numericAmount })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Could not create payment request.');
      }

      setPaymentRequest({
        paymentReference: data.paymentReference || data.reference,
        walletAddress: data.walletAddress || data.wallet_address || CRYPTO_WALLET,
        network: data.network || 'BNB Smart Chain (BEP20)',
        currency: data.currency || 'USDT',
        amount: numericAmount
      });

      setRemainingSeconds(15 * 60);
      setReferenceId('');
      setSuccess('Payment request created. Complete your payment before the timer expires.');
    } catch (err) {
      setError(err.message || 'Could not create payment request.');
    } finally {
      setIsCreatingPayment(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    const numericAmount = validateAmount();
    if (numericAmount === null) return;

    if (isCrypto) {
      if (!paymentRequest) {
        setError('Please click Pay Now to generate your payment details first.');
        return;
      }

      if (remainingSeconds <= 0) {
        setError('Your payment window has expired. Please create a new payment request.');
        return;
      }

      if (!referenceId.trim()) {
        setError('Please enter your USDT transaction hash.');
        return;
      }
    } else if (!referenceId.trim()) {
      setError('Please enter your transaction reference ID.');
      return;
    }

    if (proofUrl.trim()) {
      try {
        const parsedUrl = new URL(proofUrl);
        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
          throw new Error('Invalid URL');
        }
      } catch {
        setError('Enter a valid proof URL, or leave it empty.');
        return;
      }
    }

    const token = getToken();

    if (!token) {
      setError('Your session has expired. Please log in again.');
      return;
    }

    setError('');
    setSuccess('');
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE}/api/user/deposit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(
          isCrypto
            ? {
                amount: numericAmount,
                paymentMethod: 'Crypto (USDT BEP20)',
                paymentReference: paymentRequest.paymentReference,
                transactionHash: referenceId.trim(),
                proofUrl: proofUrl.trim()
              }
            : {
                amount: numericAmount,
                paymentMethod,
                reference: referenceId.trim(),
                proofUrl: proofUrl.trim()
              }
        )
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Deposit request failed.');
      }

      const message = data.message ||
        'Deposit request submitted successfully. Awaiting admin verification.';

      setSuccess(message);
      setAmount('');
      setReferenceId('');
      setProofUrl('');
      setPaymentRequest(null);
      setRemainingSeconds(0);

      if (onSuccess) onSuccess(message);
      if (!standalone) onClose();

    } catch (err) {
      setError(err.message || 'Could not submit your deposit request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyText = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      setSuccess('Copied successfully.');
    } catch {
      setError('Copy failed. Please select and copy the text manually.');
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
  };

  const inputClass =
    'w-full min-w-0 rounded-2xl border border-slate-700/70 bg-[#050816] px-4 py-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10';

  const labelClass =
    'mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400';

  const changeMethod = (value) => {
    setPaymentMethod(value);
    setError('');
    setSuccess('');
    setReferenceId('');
    setPaymentRequest(null);
    setRemainingSeconds(0);
  };

  return (
    <div
      className={
        standalone
          ? 'relative isolate min-h-screen w-full overflow-hidden bg-[#050816] px-4 py-6 text-white sm:px-6 sm:py-10'
          : 'fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/85 p-4 backdrop-blur-md'
      }
    >
      {standalone && (
        <>
          <div className="pointer-events-none absolute -right-32 top-10 h-80 w-80 rounded-full bg-purple-600/10 blur-[100px]" />
          <div className="pointer-events-none absolute -left-32 bottom-10 h-80 w-80 rounded-full bg-cyan-500/10 blur-[100px]" />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(34,211,238,0.7) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.7) 1px, transparent 1px)',
              backgroundSize: '45px 45px'
            }}
          />
        </>
      )}

      <section className="relative mx-auto w-full max-w-2xl space-y-5">

        {standalone && (
          <button
            type="button"
            onClick={() => {
              window.location.hash = '';
            }}
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 transition hover:text-cyan-300"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>
        )}

        {/* HEADER */}
        <div className="relative overflow-hidden rounded-[28px] border border-cyan-400/15 bg-gradient-to-br from-[#101d37] via-[#0b1429] to-[#10102b] p-5 shadow-2xl shadow-black/30 sm:p-7">
          <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-purple-600/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl" />

          <div className="relative flex items-start justify-between gap-4">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-cyan-300">
                <Sparkles size={13} />
                Wallet Funding
              </div>

              <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                Deposit Funds
              </h1>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                Add funds to your Earn Plaza wallet and keep your account moving.
              </p>
            </div>

            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 shadow-lg shadow-cyan-950/20">
              <Wallet size={27} className="text-cyan-300" />
            </div>
          </div>

          <div className="relative mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-purple-400/15 bg-[#050816]/50 p-3">
              <div className="mb-1 flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck size={14} className="text-emerald-400" />
                Secure process
              </div>
              <p className="text-sm font-bold text-white">Manual verification</p>
            </div>

            <div className="rounded-2xl border border-cyan-400/15 bg-[#050816]/50 p-3">
              <div className="mb-1 flex items-center gap-2 text-xs text-slate-400">
                <Clock size={14} className="text-cyan-400" />
                Payment status
              </div>
              <p className="text-sm font-bold text-white">Pending approval</p>
            </div>
          </div>
        </div>

        {/* MAIN FORM */}
        <div className="rounded-[28px] border border-slate-800/80 bg-[#0b1429]/95 p-5 shadow-xl shadow-black/20 sm:p-7">

          {!standalone && (
            <div className="mb-5 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-700 bg-[#050816] px-3 py-1.5 text-xs font-bold text-slate-400 transition hover:border-cyan-400/40 hover:text-white"
              >
                Close
              </button>
            </div>
          )}

          {error && (
            <div role="alert" className="mb-5 flex items-start gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-300">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div role="status" className="mb-5 flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* AMOUNT */}
            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <label htmlFor="deposit-amount" className={labelClass}>
                  Deposit Amount
                </label>
                <span className="text-xs font-bold text-cyan-300">
                  {isCrypto ? 'USDT' : 'USD'}
                </span>
              </div>

              <div className="relative">
                <CircleDollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400" size={20} />

                <input
                  id="deposit-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setError('');
                    setPaymentRequest(null);
                    setRemainingSeconds(0);
                  }}
                  placeholder="Enter amount"
                  className={`${inputClass} pl-12 text-lg font-bold`}
                  required
                />
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Enter the amount you intend to deposit.
              </p>
            </div>

            {/* PAYMENT METHOD */}
            <div>
              <label htmlFor="deposit-method" className={labelClass}>
                Choose Payment Method
              </label>

              <div className="relative">
                <CreditCard className="absolute left-4 top-1/2 z-10 -translate-y-1/2 text-cyan-400" size={19} />

                <select
                  id="deposit-method"
                  value={paymentMethod}
                  onChange={(e) => changeMethod(e.target.value)}
                  className={`${inputClass} cursor-pointer appearance-none pl-12`}
                >
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Crypto (USDT BEP20)">Crypto (USDT BEP20)</option>
                  <option value="PayPal">PayPal</option>
                </select>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2">
                {[
                  { name: 'Bank', icon: CreditCard, value: 'Bank Transfer' },
                  { name: 'USDT', icon: Coins, value: 'Crypto (USDT BEP20)' },
                  { name: 'PayPal', icon: Wallet, value: 'PayPal' }
                ].map((method) => {
                  const Icon = method.icon;
                  const active = paymentMethod === method.value;

                  return (
                    <button
                      key={method.value}
                      type="button"
                      onClick={() => changeMethod(method.value)}
                      className={`flex flex-col items-center gap-2 rounded-2xl border p-3 text-xs font-bold transition ${
                        active
                          ? 'border-cyan-400/40 bg-cyan-400/10 text-cyan-300 shadow-lg shadow-cyan-950/10'
                          : 'border-slate-800 bg-[#050816]/70 text-slate-400 hover:border-purple-400/30 hover:text-white'
                      }`}
                    >
                      <Icon size={19} />
                      {method.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CRYPTO PAYMENT */}
            {isCrypto && (
              <div className="overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-[#101d37] via-[#0b1429] to-[#10102b]">

                <div className="flex items-center justify-between gap-3 border-b border-cyan-400/10 p-4">
                  <div>
                    <div className="flex items-center gap-2 font-black text-white">
                      <Coins size={18} className="text-cyan-400" />
                      USDT Payment
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      BNB Smart Chain (BEP20)
                    </p>
                  </div>

                  <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[10px] font-black text-cyan-300">
                    BEP20
                  </span>
                </div>

                <div className="space-y-4 p-4">

                  {!paymentRequest ? (
                    <>
                      <div className="rounded-xl border border-purple-400/15 bg-[#050816]/70 p-4">
                        <p className="text-sm font-bold text-white">
                          Generate your payment details
                        </p>
                        <p className="mt-1 text-xs leading-5 text-slate-400">
                          Enter your deposit amount above, then create a payment request to reveal the receiving wallet and payment reference.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handlePayNow}
                        disabled={isCreatingPayment || !amount}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 py-3.5 font-black text-slate-950 shadow-lg shadow-cyan-950/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isCreatingPayment ? (
                          <>
                            <LoaderCircle size={18} className="animate-spin" />
                            Creating Payment...
                          </>
                        ) : (
                          <>
                            <ArrowDownToLine size={18} />
                            Pay Now
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Payment Amount
                        </p>
                        <p className="mt-1 text-2xl font-black text-emerald-300">
                          {Number(paymentRequest.amount).toFixed(2)} USDT
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-800 bg-[#050816]/80 p-4">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-400">
                            Receiving Wallet Address
                          </span>
                          <button
                            type="button"
                            onClick={() => copyText(paymentRequest.walletAddress)}
                            className="flex items-center gap-1 text-xs font-bold text-cyan-400 hover:text-cyan-300"
                          >
                            <Copy size={13} /> Copy
                          </button>
                        </div>
                        <p className="break-all text-xs leading-5 text-white sm:text-sm">
                          {paymentRequest.walletAddress}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-800 bg-[#050816]/80 p-4">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-400">
                            Payment Reference
                          </span>
                          <button
                            type="button"
                            onClick={() => copyText(paymentRequest.paymentReference)}
                            className="flex items-center gap-1 text-xs font-bold text-cyan-400 hover:text-cyan-300"
                          >
                            <Copy size={13} /> Copy
                          </button>
                        </div>
                        <p className="break-all text-sm font-bold text-white">
                          {paymentRequest.paymentReference}
                        </p>
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-purple-400/15 bg-[#050816]/80 p-4">
                        <div>
                          <p className="flex items-center gap-2 text-xs font-bold text-slate-400">
                            <Clock size={15} />
                            Payment window
                          </p>
                          <p className="mt-1 text-[10px] text-slate-500">
                            Complete within 15 minutes
                          </p>
                        </div>

                        <span className={`text-2xl font-black tabular-nums ${
                          isExpired ? 'text-rose-400' : 'text-cyan-300'
                        }`}>
                          {formatTime(remainingSeconds)}
                        </span>
                      </div>

                      {isExpired ? (
                        <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-300">
                          This payment request has expired. Create a new request to continue.
                        </div>
                      ) : (
                        <div className="rounded-xl border border-amber-400/10 bg-amber-400/5 p-3 text-xs leading-5 text-amber-200">
                          Only send USDT through BNB Smart Chain (BEP20). Check the wallet address and network carefully before sending. Crypto transfers may not be reversible.
                        </div>
                      )}

                      {isExpired && (
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentRequest(null);
                            setReferenceId('');
                            setRemainingSeconds(0);
                            setError('');
                          }}
                          className="w-full rounded-xl bg-cyan-400 py-3 font-black text-slate-950 transition hover:bg-cyan-300"
                        >
                          Create New Payment Request
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}

            {/* TRANSACTION REFERENCE */}
            <div>
              <label htmlFor="deposit-reference" className={labelClass}>
                {isCrypto ? 'USDT Transaction Hash' : 'Transaction Reference / ID'}
              </label>

              <input
                id="deposit-reference"
                type="text"
                maxLength={255}
                value={referenceId}
                onChange={(e) => {
                  setReferenceId(e.target.value);
                  setError('');
                }}
                placeholder={
                  isCrypto
                    ? 'Paste your transaction hash'
                    : 'Enter your transaction reference'
                }
                className={inputClass}
                required
                disabled={isCrypto && (!paymentRequest || isExpired)}
              />
            </div>

            {/* PROOF */}
            <div>
              <label htmlFor="deposit-proof" className={labelClass}>
                Payment Proof URL <span className="normal-case font-normal">(Optional)</span>
              </label>

              <div className="relative">
                <ExternalLink className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={17} />
                <input
                  id="deposit-proof"
                  type="url"
                  value={proofUrl}
                  onChange={(e) => {
                    setProofUrl(e.target.value);
                    setError('');
                  }}
                  placeholder="https://example.com/receipt"
                  className={`${inputClass} pl-11`}
                />
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Add a link to your payment receipt if available.
              </p>
            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={
                isSubmitting ||
                (isCrypto && (!paymentRequest || isExpired))
              }
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-green-500 px-4 py-4 font-black text-slate-950 shadow-lg shadow-emerald-950/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Submitting Request...
                </>
              ) : (
                <>
                  <CheckCircle2 size={18} />
                  Submit Deposit Request
                </>
              )}
            </button>
          </form>

          {/* FOOTER NOTICE */}
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-slate-800 bg-[#050816]/80 p-4">
            <ShieldCheck size={19} className="mt-0.5 shrink-0 text-emerald-400" />
            <div>
              <p className="text-xs font-bold text-white">
                Deposit verification
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Your deposit will remain pending until an administrator verifies the payment. Submitting a request does not automatically add funds to your wallet.
              </p>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
}
