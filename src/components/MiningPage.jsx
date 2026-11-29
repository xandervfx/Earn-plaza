
import React, { useEffect, useState } from "react";
import MiningCard from "./MiningCard";
import MiningStats from "./MiningStats";
import { Pickaxe } from "lucide-react";
import { API_BASE } from "./config";

const formatTime = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  return [h, m, s]
    .map(value => String(value).padStart(2, "0"))
    .join(":");
};

const formatTotalTime = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
};

export default function MiningPage() {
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
        points: data.eptBalance,
        sessionPoints: data.sessionPoints,
        sessions: data.sessions,
        totalTime: data.totalTimeSeconds,
        remainingSeconds: data.remainingSeconds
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

  // Display countdown locally; rewards remain server-controlled.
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
    <div className="min-h-screen bg-[#050B18] px-4 py-6 text-white">
      <div className="mx-auto max-w-4xl space-y-6">

        <header>
          <div className="mb-2 flex items-center gap-2 text-emerald-400">
            <Pickaxe size={22} />
            <span className="text-sm font-semibold uppercase tracking-wider">
              Earn Plaza Mining
            </span>
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            EPT Mining
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage your mining sessions and track your EPT points.
          </p>
        </header>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <MiningCard
          isMining={isMining}
          points={miningData.points}
          timeLeft={timeLeft}
          onStart={handleStartMining}
          buttonDisabled={loading || starting || isCooldown}
          buttonLabel={buttonLabel}
          statusMessage={statusMessage}
        />

        <MiningStats
          totalPoints={miningData.points}
          sessions={miningData.sessions}
          totalTime={formatTotalTime(miningData.totalTime)}
        />

        <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
          <h3 className="font-semibold text-white">
            How Mining Works
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Earn 1 EPT every 20 seconds during a five-hour session.
            Each session can earn up to 900 EPT. After a session,
            your mining energy recharges for three hours.
            Your progress is saved automatically.
          </p>
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-900/70 p-4">
          <h3 className="mb-4 font-semibold text-white">
            Recent Mining Sessions
          </h3>

          {history.length === 0 ? (
            <p className="text-sm text-slate-400">
              No mining sessions yet.
            </p>
          ) : (
            <div className="space-y-3">
              {history.map(session => (
                <div
                  key={session.id}
                  className="flex items-center justify-between gap-3 border-b border-slate-700 pb-3 last:border-0"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Session #{session.id}
                    </p>
                    <p className="text-xs text-slate-400">
                      {new Date(session.started_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold text-emerald-400">
                      +{Number(session.points_earned).toLocaleString()} EPT
                    </p>
                    <p className="text-xs capitalize text-slate-400">
                      {session.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
