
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
    <div className="relative isolate min-h-screen overflow-hidden bg-[#050816] px-4 py-6 text-white sm:px-6">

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

      <div className="pointer-events-none absolute -left-32 top-40 -z-10 h-72 w-72 rounded-full bg-purple-600/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 top-96 -z-10 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

      <div className="mx-auto max-w-5xl space-y-7">

        {/* Header */}
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-cyan-300">
              <Pickaxe size={23} />
              <span className="text-xs font-bold uppercase tracking-[0.25em]">
                Earn Plaza Mining
              </span>
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              EPT <span className="text-cyan-300">Mining</span>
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
              className="flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-3 text-sm font-semibold text-cyan-200 transition hover:border-cyan-300 hover:bg-cyan-400/20"
            >
              <Calculator size={17} />
              Calculator
              <ChevronDown
                size={15}
                className={`transition ${calculatorOpen ? "rotate-180" : ""}`}
              />
            </button>

            <button
              onClick={() => {
                setPremiumOpen(!premiumOpen);
                setCalculatorOpen(false);
              }}
              className="flex items-center gap-2 rounded-xl border border-purple-400/40 bg-gradient-to-r from-purple-600/20 to-indigo-500/20 px-4 py-3 text-sm font-bold text-purple-200 shadow-lg shadow-purple-900/20 transition hover:border-purple-300"
            >
              <Crown size={17} />
              Premium
              <Sparkles size={14} />
            </button>
          </div>
        </header>

        {/* Calculator dropdown */}
        {calculatorOpen && (
          <div className="rounded-2xl border border-cyan-400/30 bg-[#0b1429]/95 p-5 shadow-xl shadow-cyan-950/20 backdrop-blur-xl">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calculator className="text-cyan-300" size={21} />
                <h2 className="font-bold text-white">EPT Converter</h2>
              </div>

              <button
                onClick={() => setCalculatorOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-4">
                <p className="text-xs text-slate-400">Your EPT balance</p>
                <p className="mt-2 text-2xl font-black text-cyan-300">
                  {Number(miningData.points).toLocaleString()} EPT
                </p>
              </div>

              <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-4">
                <p className="text-xs text-slate-400">Conversion rate</p>
                <p className="mt-2 text-2xl font-black text-emerald-300">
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
                className="w-full rounded-xl border border-slate-700 bg-[#060d1d] px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10"
              />

              <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                <span className="text-slate-400">You will receive</span>
                <span className="text-xl font-black text-emerald-300">
                  ${conversionValue.toFixed(2)}
                </span>
              </div>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                Minimum conversion is 100 EPT. Amounts must be in multiples of 100.
                This is an internal Earn Plaza wallet credit calculation.
              </p>

              {conversionAmount !== "" && !validConversion && (
                <p className="mt-3 text-xs text-amber-300">
                  Enter a valid amount in multiples of 100, at least 100 EPT,
                  and not greater than your available balance.
                </p>
              )}

              <button
                onClick={handleConversion}
                disabled={!validConversion || converting || loading}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 px-4 py-3 font-bold text-white shadow-lg shadow-cyan-900/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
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
          <div className="relative overflow-hidden rounded-2xl border border-purple-400/30 bg-gradient-to-br from-[#201044] via-[#11152f] to-[#091326] p-6 shadow-xl shadow-purple-950/30">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-purple-500/20 blur-3xl" />

            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-purple-300">
                  <Crown size={23} />
                  <span className="text-xs font-bold uppercase tracking-[0.2em]">
                    Earn Plaza Premium
                  </span>
                </div>

                <button
                  onClick={() => setPremiumOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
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

              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-purple-300/30 bg-purple-300/10 px-4 py-2 text-xs font-semibold text-purple-200">
                <Sparkles size={14} />
                Coming Soon
              </div>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Main mining card */}
        <section className="rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-[#101d37]/90 to-[#0a1022]/95 p-2 shadow-2xl shadow-cyan-950/20 sm:p-4">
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
        <section className="rounded-2xl border border-purple-400/20 bg-[#0b1429]/80 p-3 shadow-xl shadow-purple-950/10 sm:p-4">
          <div className="mb-4 flex items-center gap-2">
            <Coins size={19} className="text-cyan-300" />
            <h2 className="font-bold text-white">Mining Statistics</h2>
          </div>

          <MiningStats
            totalPoints={miningData.points}
            sessions={miningData.sessions}
            totalTime={formatTotalTime(miningData.totalTime)}
          />
        </section>

        {/* How mining works */}
        <section className="rounded-2xl border border-cyan-400/20 bg-gradient-to-r from-[#101b32]/90 to-[#10102b]/90 p-5">
          <div className="flex items-center gap-2">
            <Pickaxe size={19} className="text-cyan-300" />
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
        <section className="rounded-2xl border border-purple-400/20 bg-[#0b1429]/85 p-5 shadow-xl shadow-purple-950/10">
          <div className="mb-5 flex items-center gap-2">
            <Coins size={19} className="text-purple-300" />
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
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3"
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
