
import React from "react";
import { Clock, Zap } from "lucide-react";

const MiningCard = ({
  isMining = false,
  points = 0,
  timeLeft = "Not started",
  onStart,
  buttonDisabled = false,
  buttonLabel,
  statusMessage
}) => {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-slate-900 to-[#071426] p-5 shadow-lg shadow-emerald-950/20">

      <style>{`
        @keyframes hammerStrike {
          0%, 100% { transform: rotate(-35deg) translateY(-8px); }
          45% { transform: rotate(25deg) translateY(12px); }
          55% { transform: rotate(25deg) translateY(12px); }
        }

        @keyframes rockShake {
          0%, 100% { transform: translateX(0); }
          45%, 55% { transform: translateX(4px) rotate(2deg); }
        }

        @keyframes coinBurst {
          0% { opacity: 0; transform: translate(0, 0) scale(.3); }
          20% { opacity: 1; }
          100% { opacity: 0; transform: translate(var(--x), var(--y)) scale(1.1); }
        }

        @keyframes impactFlash {
          0%, 100% { opacity: 0; transform: scale(.4); }
          45%, 55% { opacity: .9; transform: scale(1.3); }
        }

        @keyframes spark {
          0%, 100% { opacity: 0; transform: scale(.3); }
          50% { opacity: 1; transform: scale(1); }
        }

        .hammer-animation {
          animation: hammerStrike .8s ease-in-out infinite;
          transform-origin: 80% 85%;
        }

        .rock-animation {
          animation: rockShake .8s ease-in-out infinite;
        }

        .coin-animation {
          animation: coinBurst 1.1s ease-out infinite;
        }

        .impact-animation {
          animation: impactFlash .8s ease-out infinite;
        }

        .spark-animation {
          animation: spark .8s ease-in-out infinite;
        }

        .mining-scene {
          position: relative;
          height: 190px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .coin-one { --x: -65px; --y: -65px; }
        .coin-two { --x: 65px; --y: -75px; animation-delay: .15s; }
        .coin-three { --x: -85px; --y: -15px; animation-delay: .3s; }
        .coin-four { --x: 85px; --y: -25px; animation-delay: .45s; }
        .coin-five { --x: 0px; --y: -95px; animation-delay: .2s; }
      `}</style>

      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400">
            Your EPT Balance
          </p>
          <div className="mt-1 flex items-center gap-2">
            <Zap size={22} className="text-emerald-400" />
            <span className="text-2xl font-bold text-white">
              {Number(points).toLocaleString()} EPT
            </span>
          </div>
        </div>

        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
          isMining
            ? "bg-emerald-500/15 text-emerald-400"
            : "bg-slate-700 text-slate-300"
        }`}>
          {isMining ? "Mining Active" : "EPT Miner"}
        </span>
      </div>

      <div className="mining-scene">
        {isMining && (
          <>
            <div className="impact-animation absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-yellow-400/30 blur-xl" />

            <span className="coin-animation coin-one absolute left-1/2 top-1/2 text-2xl">🪙</span>
            <span className="coin-animation coin-two absolute left-1/2 top-1/2 text-2xl">🪙</span>
            <span className="coin-animation coin-three absolute left-1/2 top-1/2 text-xl">🪙</span>
            <span className="coin-animation coin-four absolute left-1/2 top-1/2 text-xl">🪙</span>
            <span className="coin-animation coin-five absolute left-1/2 top-1/2 text-2xl">🪙</span>

            <span className="spark-animation absolute left-[30%] top-[35%] text-yellow-300">✦</span>
            <span className="spark-animation absolute right-[30%] top-[30%] text-yellow-300" style={{ animationDelay: ".2s" }}>✦</span>
            <span className="spark-animation absolute right-[35%] bottom-[25%] text-emerald-300" style={{ animationDelay: ".4s" }}>✧</span>
          </>
        )}

        <div className={`rock-animation absolute bottom-5 text-7xl ${isMining ? "" : "opacity-80"}`}>
          🪨
        </div>

        {isMining && (
          <div className="hammer-animation absolute right-[32%] top-5 z-10 text-6xl">
            🔨
          </div>
        )}

        {!isMining && (
          <div className="absolute top-4 text-sm text-slate-400">
            🪨 Ready for mining
          </div>
        )}
      </div>

      <div className="mb-4 rounded-xl border border-slate-700 bg-slate-950/60 p-3">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-sm text-slate-400">
            <Clock size={16} />
            {isMining ? "Session ends in" : "Mining timer"}
          </span>

          <span className="font-bold tabular-nums text-emerald-400">
            {timeLeft}
          </span>
        </div>

        <p className="mt-2 text-xs text-slate-400">
          {statusMessage || (isMining
            ? "Your mining session is active."
            : "Start a session to begin earning EPT points.")}
        </p>
      </div>

      <button
        onClick={onStart}
        disabled={isMining || buttonDisabled}
        className="w-full rounded-xl bg-emerald-500 px-5 py-3 font-bold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {buttonLabel || (isMining ? "Mining in Progress" : "Start Mining")}
      </button>

      <p className="mt-3 text-center text-xs text-slate-500">
        Earn 1 EPT every 20 seconds · Maximum 900 EPT per session
      </p>
    </div>
  );
};

export default MiningCard;
