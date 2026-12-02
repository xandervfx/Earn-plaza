
import React, { useEffect, useState } from "react";
import MiningCard from "./MiningCard";
import MiningStats from "./MiningStats";
import {
  Pickaxe,
  Calculator,
  Crown,
  ChevronDown,
  Coins,
  ArrowRightLeft,
  Sparkles,
  X
} from "lucide-react";
import { API_BASE } from "./config";

const EPT_CONVERSION_RATE = 0.0001;
const MIN_EPT_CONVERSION = 100;

const formatTime = (seconds) => {
  const safeSeconds = Math.max(0, Number(seconds) || 0);
  const h = Math.floor(safeSeconds / 3600);
  const m = Math.floor((safeSeconds % 3600) / 60);
  const s = safeSeconds % 60;

  return [h, m, s]
    .map(value => String(value).padStart(2, "0"))
    .join(":");
};

const formatTotalTime = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
};

export default function MiningPage({ onConversionSuccess }) {
  const [miningData, setMiningData] = useState({
    status: "loading",
    points: 0,
    sessionPoints: 0,
    sessions: 0,
    totalTime: 0,
    remainingSeconds: 0
  });

  const [history, setHistory] = useState([]);
  const [starting, setStarting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [premiumOpen, setPremiumOpen] = useState(false);
  const [conversionAmount, setConversionAmount] = useState("");
  const [converting, setConverting] = useState(false);
  const [conversionMessage, setConversionMessage] = useState("");

  const token = localStorage.getItem("token");

  const loadStatus = async () => {
    if (!token) {
      setError("Please log in to use EPT Mining.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/mining/status`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load mining status.");
      }

      setMiningData({
        status: data.status,
        points: Number(data.eptBalance) || 0,
        sessionPoints: Number(data.sessionPoints) || 0,
        sessions: Number(data.sessions) || 0,
        totalTime: Number(data.totalTimeSeconds) || 0,
        remainingSeconds: Number(data.remainingSeconds) || 0
      });

      setError("");

      const historyResponse = await fetch(
        `${API_BASE}/api/mining/history`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const historyData = await historyResponse.json();

      if (historyResponse.ok) {
        setHistory(historyData.history || []);
      }
    } catch (err) {
      setError(err.message || "Could not connect to mining server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();

    const refresh = setInterval(loadStatus, 5000);

    return () => clearInterval(refresh);
  }, []);

  // Countdown is visual only. Rewards remain server-controlled.
  useEffect(() => {
    const timer = setInterval(() => {
      setMiningData(previous => ({
        ...previous,
        remainingSeconds: Math.max(0, previous.remainingSeconds - 1)
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleStartMining = async () => {
    if (starting || miningData.status === "active") return;

    setStarting(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/api/mining/start`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to start mining.");
      }

      await loadStatus();
    } catch (err) {
      setError(err.message || "Could not start mining.");
    } finally {
      setStarting(false);
    }
  };

  const numericAmount = Number(conversionAmount);
  const conversionValue = numericAmount * EPT_CONVERSION_RATE;

  const validConversion =
    Number.isSafeInteger(numericAmount) &&
    numericAmount >= MIN_EPT_CONVERSION &&
    numericAmount % MIN_EPT_CONVERSION === 0 &&
    numericAmount <= miningData.points;

  const handleConversion = async () => {
    if (!validConversion || converting) return;

    setConverting(true);
    setConversionMessage("");
    setError("");

    try {
      const response = await fetch(`${API_BASE}/api/mining/convert`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          amount: numericAmount
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to convert EPT.");
      }

      setMiningData(previous => ({
        ...previous,
        points: Number(data.eptBalance) || 0
      }));

      setConversionAmount("");
      setConversionMessage(
        `Successfully converted ${numericAmount.toLocaleString()} EPT into $${Number(data.walletCredit).toFixed(2)} wallet credit.`
      );

      onConversionSuccess?.(data);

      await loadStatus();
    } catch (err) {
      setError(err.message || "EPT conversion failed.");
    } finally {
      setConverting(false);
    }
  };

  const isMining = miningData.status === "active";
  const isCooldown = miningData.status === "cooldown";

  const timeLeft = isMining
    ? formatTime(miningData.remainingSeconds)
    : isCooldown
      ? `Recharge: ${formatTime(miningData.remainingSeconds)}`
      : loading
        ? "Loading..."
        : "Ready to mine";

  const buttonLabel = loading
    ? "Loading..."
    : starting
      ? "Starting..."
      : isMining
        ? "Mining in Progress"
        : isCooldown
          ? "Recharging"
          : "Start Mining";

  const statusMessage = isMining
    ? `Mining is active. ${miningData.sessionPoints} EPT earned this session.`
    : isCooldown
      ? "Your mining energy is recharging. Come back when the countdown ends."
      : "Your next five-hour mining session is ready.";

  return (
    <div className="mining-page relative isolate min-h-screen overflow-hidden bg-[#050816] px-4 py-6 text-white sm:px-6">

      <style>{`
        @keyframes miningAmbient {
          0%, 100% { transform: translate3d(0,0,0) scale(1); opacity: .45; }
          50% { transform: translate3d(15px,-18px,0) scale(1.12); opacity: .8; }
        }

        @keyframes miningEnter {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes miningPulse {
          0%, 100% { box-shadow: 0 0 12px rgba(34,211,238,.08); }
          50% { box-shadow: 0 0 30px rgba(34,211,238,.2); }
        }

        @keyframes miningShine {
          0% { transform: translateX(-150%) skewX(-18deg); }
          100% { transform: translateX(250%) skewX(-18deg); }
        }

        @keyframes miningOrbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .mining-enter {
          animation: miningEnter .65s cubic-bezier(.2,.75,.25,1) both;
        }

        .mining-ambient {
          animation: miningAmbient 8s ease-in-out infinite;
        }

        .mining-panel {
          position: relative;
          isolation: isolate;
          transition: border-color .3s ease, box-shadow .3s ease, transform .3s ease;
        }

        .mining-panel:hover {
          border-color: rgba(103,232,249,.32);
          box-shadow: 0 12px 38px rgba(6,182,212,.09);
        }

        .mining-action {
          position: relative;
          overflow: hidden;
          transition: transform .22s ease, box-shadow .22s ease, border-color .22s ease, filter .22s ease;
        }

        .mining-action:hover:not(:disabled) {
          transform: translateY(-3px);
          filter: brightness(1.1);
        }

        .mining-action:active:not(:disabled) {
          transform: scale(.98);
        }

        .mining-action::after {
          content: "";
          position: absolute;
          top: 0;
          bottom: 0;
          left: -100%;
          width: 45%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.12), transparent);
          transform: skewX(-18deg);
          transition: left .65s ease;
          pointer-events: none;
        }

        .mining-action:hover::after {
          left: 150%;
        }

        .mining-history-row {
          transition: transform .22s ease, border-color .22s ease, background .22s ease, box-shadow .22s ease;
        }

        .mining-history-row:hover {
          transform: translateX(4px);
          border-color: rgba(139,92,246,.35);
          background: rgba(30,41,59,.8);
          box-shadow: 0 6px 22px rgba(139,92,246,.08);
        }

        .mining-field {
          transition: border-color .2s ease, box-shadow .2s ease, background .2s ease;
        }

        .mining-field:focus {
          border-color: rgba(34,211,238,.8);
          background: #0b1830;
          box-shadow: 0 0 0 3px rgba(34,211,238,.1), 0 0 22px rgba(34,211,238,.08);
        }

        .mining-orbit {
          animation: miningOrbit 18s linear infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .mining-enter,
          .mining-ambient,
          .mining-orbit {
            animation: none !important;
          }

          .mining-panel,
          .mining-action,
          .mining-history-row,
          .mining-field {
            transition: none !important;
          }
        }
      `}</style>

      {/* Futuristic background */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-60"
        style={{
          backgroundImage: `
            radial-gradient(circle at 15% 15%, rgba(124,58,237,0.22), transparent 35%),
            radial-gradient(circle at 85% 35%, rgba(6,182,212,0.16), transparent 35%),
            linear-gradient(rgba(34,211,238,0.045) 1px, transparent 1px),
            linear-gradient(90deg, rgba(34,211,238,0.045) 1px, transparent 1px)
          `,
          backgroundSize: "auto, auto, 42px 42px, 42px 42px"
        }}
      />

      <div className="pointer-events-none absolute -left-32 top-40 -z-10 h-72 w-72 rounded-full bg-purple-600/15 blur-3xl mining-ambient" />
      <div className="pointer-events-none absolute -right-32 top-96 -z-10 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl mining-ambient" />
      <div className="pointer-events-none absolute left-1/2 top-[55%] -z-10 h-64 w-64 -translate-x-1/2 rounded-full bg-emerald-500/[0.06] blur-3xl mining-ambient" />

      <div className="mx-auto max-w-5xl space-y-7">

        {/* Header */}
        <header className="mining-enter flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-cyan-300">
              <Pickaxe size={23} className="drop-shadow-[0_0_10px_rgba(34,211,238,0.65)]" />
              <span className="text-xs font-bold uppercase tracking-[0.25em]">
                Earn Plaza Mining
              </span>
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              EPT <span className="text-cyan-300 drop-shadow-[0_0_15px_rgba(34,211,238,0.25)]">Mining</span>
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Mine EPT, track your progress and grow your wallet.
            </p>
          </div>

          {/* Top action buttons */}
          <div className="flex flex-wrap gap-2">

            <button
              onClick={() => {
                setCalculatorOpen(!calculatorOpen);
                setPremiumOpen(false);
              }}
              className="mining-action flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-3 text-sm font-semibold text-cyan-200 shadow-lg shadow-cyan-950/10 hover:border-cyan-300 hover:bg-cyan-400/20 hover:shadow-cyan-500/10"
            >
              <Calculator size={17} />
              Calculator
              <ChevronDown
                size={15}
                className={`transition duration-300 ${calculatorOpen ? "rotate-180" : ""}`}
              />
            </button>

            <button
              onClick={() => {
                setPremiumOpen(!premiumOpen);
                setCalculatorOpen(false);
              }}
              className="mining-action flex items-center gap-2 rounded-xl border border-purple-400/40 bg-gradient-to-r from-purple-600/20 to-indigo-500/20 px-4 py-3 text-sm font-bold text-purple-200 shadow-lg shadow-purple-900/20 hover:border-purple-300 hover:shadow-purple-500/20"
            >
              <Crown size={17} className="drop-shadow-[0_0_8px_rgba(192,132,252,0.6)]" />
              Premium
              <Sparkles size={14} className="animate-pulse" />
            </button>
          </div>
        </header>

        {/* Calculator dropdown */}
        {calculatorOpen && (
          <div className="mining-panel mining-enter rounded-2xl border border-cyan-400/30 bg-[#0b1429]/95 p-5 shadow-xl shadow-cyan-950/20 backdrop-blur-xl">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calculator className="text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" size={21} />
                <h2 className="font-bold text-white">EPT Converter</h2>
              </div>

              <button
                onClick={() => setCalculatorOpen(false)}
                className="rounded-lg p-1 text-slate-400 transition hover:rotate-90 hover:bg-white/10 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="mining-panel rounded-xl border border-slate-700 bg-slate-900/80 p-4">
                <p className="text-xs text-slate-400">Your EPT balance</p>
                <p className="mt-2 text-2xl font-black text-cyan-300 drop-shadow-[0_0_12px_rgba(34,211,238,0.2)]">
                  {Number(miningData.points).toLocaleString()} EPT
                </p>
              </div>

              <div className="mining-panel rounded-xl border border-slate-700 bg-slate-900/80 p-4">
                <p className="text-xs text-slate-400">Conversion rate</p>
                <p className="mt-2 text-2xl font-black text-emerald-300 drop-shadow-[0_0_12px_rgba(52,211,153,0.2)]">
                  $0.0001
                </p>
                <p className="mt-1 text-xs text-slate-500">Per 1 EPT</p>
              </div>
            </div>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Enter EPT amount
              </label>

              <input
                type="number"
                min="100"
                step="100"
                value={conversionAmount}
                onChange={(e) => setConversionAmount(e.target.value)}
                placeholder="Example: 1000"
                className="mining-field w-full rounded-xl border border-slate-700 bg-[#060d1d] px-4 py-3 text-white outline-none placeholder:text-slate-600"
              />

              <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                <span className="text-slate-400">You will receive</span>
                <span className="text-xl font-black text-emerald-300 drop-shadow-[0_0_12px_rgba(52,211,153,0.2)]">
                  ${conversionValue.toFixed(2)}
                </span>
              </div>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                Minimum conversion is 100 EPT. Amounts must be in multiples of 100.
                This is an internal Earn Plaza wallet credit calculation.
              </p>

              {conversionAmount !== "" && !validConversion && (
                <p className="mt-3 rounded-lg border border-amber-400/20 bg-amber-400/5 p-3 text-xs text-amber-300">
                  Enter a valid amount in multiples of 100, at least 100 EPT,
                  and not greater than your available balance.
                </p>
              )}

              <button
                onClick={handleConversion}
                disabled={!validConversion || converting || loading}
                className="mining-action mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 px-4 py-3 font-bold text-white shadow-lg shadow-cyan-900/30 hover:shadow-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowRightLeft size={18} />
                {converting ? "Converting..." : "Convert EPT to Wallet"}
              </button>

              {conversionMessage && (
                <p className="mt-3 rounded-lg border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-emerald-300">
                  {conversionMessage}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Premium placeholder */}
        {premiumOpen && (
          <div className="mining-panel mining-enter relative overflow-hidden rounded-2xl border border-purple-400/30 bg-gradient-to-br from-[#201044] via-[#11152f] to-[#091326] p-6 shadow-xl shadow-purple-950/30">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-purple-500/25 blur-3xl mining-ambient" />
            <div className="pointer-events-none absolute -bottom-16 left-1/3 h-36 w-36 rounded-full bg-indigo-500/15 blur-3xl mining-ambient" />

            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-purple-300">
                  <Crown size={23} className="drop-shadow-[0_0_10px_rgba(192,132,252,0.6)]" />
                  <span className="text-xs font-bold uppercase tracking-[0.2em]">
                    Earn Plaza Premium
                  </span>
                </div>

                <button
                  onClick={() => setPremiumOpen(false)}
                  className="rounded-lg p-1 text-slate-400 transition hover:rotate-90 hover:bg-white/10 hover:text-white"
                >
                  <X size={19} />
                </button>
              </div>

              <h2 className="mt-5 text-2xl font-black">
                Unlock the Premium Experience
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
                Premium mining offers and features will be announced soon.
                Stay tuned for updates.
              </p>

              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-purple-300/30 bg-purple-300/10 px-4 py-2 text-xs font-semibold text-purple-200 shadow-lg shadow-purple-900/10">
                <Sparkles size={14} className="animate-pulse" />
                Coming Soon
              </div>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mining-enter rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300 shadow-lg shadow-red-950/10">
            {error}
          </div>
        )}

        {/* Main mining card */}
        <section className="mining-panel mining-enter rounded-2xl border border-cyan-400/25 bg-gradient-to-br from-[#101d37]/90 to-[#0a1022]/95 p-2 shadow-2xl shadow-cyan-950/20 sm:p-4">
          <MiningCard
            isMining={isMining}
            points={miningData.points}
            timeLeft={timeLeft}
            onStart={handleStartMining}
            buttonDisabled={loading || starting || isCooldown}
            buttonLabel={buttonLabel}
            statusMessage={statusMessage}
          />
        </section>

        {/* Mining stats */}
        <section className="mining-panel mining-enter rounded-2xl border border-purple-400/25 bg-[#0b1429]/80 p-3 shadow-xl shadow-purple-950/10 sm:p-4" style={{ animationDelay: "100ms" }}>
          <div className="mb-4 flex items-center gap-2">
            <Coins size={19} className="text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
            <h2 className="font-bold text-white">Mining Statistics</h2>
          </div>

          <MiningStats
            totalPoints={miningData.points}
            sessions={miningData.sessions}
            totalTime={formatTotalTime(miningData.totalTime)}
          />
        </section>

        {/* How mining works */}
        <section className="mining-panel mining-enter rounded-2xl border border-cyan-400/20 bg-gradient-to-r from-[#101b32]/90 to-[#10102b]/90 p-5" style={{ animationDelay: "180ms" }}>
          <div className="flex items-center gap-2">
            <Pickaxe size={19} className="text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.45)]" />
            <h3 className="font-bold text-white">How Mining Works</h3>
          </div>

          <p className="mt-3 text-sm leading-7 text-slate-400">
            Earn 1 EPT every 20 seconds during a five-hour session.
            Each session can earn up to 900 EPT. After a session,
            your mining energy recharges for three hours.
            Your progress is saved automatically.
          </p>
        </section>

        {/* Mining history */}
        <section className="mining-panel mining-enter rounded-2xl border border-purple-400/25 bg-[#0b1429]/85 p-5 shadow-xl shadow-purple-950/10" style={{ animationDelay: "260ms" }}>
          <div className="mb-5 flex items-center gap-2">
            <Coins size={19} className="text-purple-300 drop-shadow-[0_0_8px_rgba(192,132,252,0.45)]" />
            <h3 className="font-bold text-white">Recent Mining Sessions</h3>
          </div>

          {history.length === 0 ? (
            <p className="text-sm text-slate-400">
              No mining sessions yet.
            </p>
          ) : (
            <div className="space-y-3">
              {history.map(session => (
                <div
                  key={session.id}
                  className="mining-history-row flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Session #{session.id}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {new Date(session.started_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-emerald-300">
                      +{Number(session.points_earned).toLocaleString()} EPT
                    </p>
                    <p className="mt-1 text-xs capitalize text-slate-400">
                      {session.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
