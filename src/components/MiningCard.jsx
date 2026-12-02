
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
    <div className={`mining-card relative overflow-hidden rounded-2xl border ${
      isMining
        ? "border-emerald-400/40 shadow-emerald-500/20"
        : "border-emerald-500/20 shadow-emerald-950/20"
    } bg-gradient-to-br from-slate-900 to-[#071426] p-5 shadow-lg`}>

      <style>{`
        @keyframes miningBorder {
          0%, 100% { opacity: .25; }
          50% { opacity: .8; }
        }

        @keyframes miningGlow {
          0%, 100% { opacity: .25; transform: scale(1); }
          50% { opacity: .65; transform: scale(1.15); }
        }

        @keyframes hammerStrike {
          0%, 100% { transform: rotate(-35deg) translateY(-8px); }
          45%, 55% { transform: rotate(25deg) translateY(12px); }
        }

        @keyframes rockShake {
          0%, 100% { transform: translateX(0); }
          45%, 55% { transform: translateX(4px) rotate(2deg); }
        }

        @keyframes coinBurst {
          0% { opacity: 0; transform: translate(0, 0) scale(.3) rotate(0deg); }
          20% { opacity: 1; }
          100% { opacity: 0; transform: translate(var(--x), var(--y)) scale(1.1) rotate(35deg); }
        }

        @keyframes impactFlash {
          0%, 100% { opacity: 0; transform: scale(.4); }
          45%, 55% { opacity: .9; transform: scale(1.3); }
        }

        @keyframes spark {
          0%, 100% { opacity: 0; transform: scale(.3) rotate(0deg); }
          50% { opacity: 1; transform: scale(1.2) rotate(45deg); }
        }

        @keyframes balancePulse {
          0%, 100% { text-shadow: 0 0 8px rgba(52,211,153,.15); }
          50% { text-shadow: 0 0 20px rgba(52,211,153,.65); }
        }

        @keyframes buttonGlow {
          0%, 100% { box-shadow: 0 0 10px rgba(16,185,129,.15); }
          50% { box-shadow: 0 0 25px rgba(16,185,129,.4); }
        }

        @keyframes sceneFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        @keyframes miningShine {
          0% { transform: translateX(-150%); }
          100% { transform: translateX(250%); }
        }

        .mining-border {
          position: absolute;
          inset: 0;
          pointer-events: none;
          border-radius: inherit;
          background: linear-gradient(120deg, transparent, rgba(52,211,153,.15), transparent);
          animation: miningBorder 3s ease-in-out infinite;
        }

        .mining-ambient {
          position: absolute;
          width: 190px;
          height: 190px;
          border-radius: 999px;
          filter: blur(65px);
          pointer-events: none;
          background: rgba(16,185,129,.16);
          animation: miningGlow 4s ease-in-out infinite;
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
          isolation: isolate;
        }

        .mining-scene-glow {
          animation: sceneFloat 3s ease-in-out infinite;
          filter: drop-shadow(0 0 15px rgba(16,185,129,.2));
        }

        .mining-balance {
          animation: balancePulse 3s ease-in-out infinite;
        }

        .mining-action {
          position: relative;
          overflow: hidden;
          animation: buttonGlow 2.5s ease-in-out infinite;
        }

        .mining-action::after {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 35%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.25), transparent);
          transform: translateX(-150%);
          animation: miningShine 3.5s ease-in-out infinite;
          pointer-events: none;
        }

        .mining-action:disabled {
          animation: none;
        }

        .coin-one { --x: -65px; --y: -65px; }
        .coin-two { --x: 65px; --y: -75px; animation-delay: .15s; }
        .coin-three { --x: -85px; --y: -15px; animation-delay: .3s; }
        .coin-four { --x: 85px; --y: -25px; animation-delay: .45s; }
        .coin-five { --x: 0px; --y: -95px; animation-delay: .2s; }

        .mining-timer {
          transition: border-color .3s ease, box-shadow .3s ease;
        }

        .mining-timer:hover {
          border-color: rgba(52,211,153,.4);
          box-shadow: 0 0 18px rgba(16,185,129,.08);
        }

        @media (prefers-reduced-motion: reduce) {
          .mining-card *,
          .mining-card *::before,
          .mining-card *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      <div className="mining-border" />
      <div className="mining-ambient -right-20 -top-20" />
      <div className="mining-ambient -bottom-24 -left-20" />

      <div className="relative z-10 mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400">
            Your EPT Balance
          </p>
          <div className="mt-1 flex items-center gap-2">
            <Zap
              size={22}
              className="text-emerald-400 drop-shadow-[0_0_9px_rgba(52,211,153,0.8)]"
            />
            <span className="mining-balance text-2xl font-bold text-white">
              {Number(points).toLocaleString()} EPT
            </span>
          </div>
        </div>

        <span className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
          isMining
            ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
            : "border-slate-600/50 bg-slate-700/70 text-slate-300"
        }`}>
          {isMining && (
            <span className="mr-1.5 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          )}
          {isMining ? "Mining Active" : "EPT Miner"}
        </span>
      </div>

      <div className="mining-scene relative z-10">
        {isMining && (
          <>
            <div className="impact-animation absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-yellow-400/30 blur-xl" />

            <span className="coin-animation coin-one absolute left-1/2 top-1/2 text-2xl drop-shadow-[0_0_8px_rgba(250,204,21,0.8)]">🪙</span>
            <span className="coin-animation coin-two absolute left-1/2 top-1/2 text-2xl drop-shadow-[0_0_8px_rgba(250,204,21,0.8)]">🪙</span>
            <span className="coin-animation coin-three absolute left-1/2 top-1/2 text-xl">🪙</span>
            <span className="coin-animation coin-four absolute left-1/2 top-1/2 text-xl">🪙</span>
            <span className="coin-animation coin-five absolute left-1/2 top-1/2 text-2xl">🪙</span>

            <span className="spark-animation absolute left-[30%] top-[35%] text-yellow-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]">✦</span>
            <span className="spark-animation absolute right-[30%] top-[30%] text-yellow-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]" style={{ animationDelay: ".2s" }}>✦</span>
            <span className="spark-animation absolute right-[35%] bottom-[25%] text-emerald-300" style={{ animationDelay: ".4s" }}>✧</span>
          </>
        )}

        <div className={`mining-scene-glow rock-animation absolute bottom-5 text-7xl ${isMining ? "" : "opacity-80"}`}>
          🪨
        </div>

        {isMining && (
          <div className="hammer-animation absolute right-[32%] top-5 z-10 text-6xl drop-shadow-[0_0_12px_rgba(251,191,36,0.35)]">
            🔨
          </div>
        )}

        {!isMining && (
          <div className="absolute top-4 text-sm text-slate-400">
            🪨 Ready for mining
          </div>
        )}
      </div>

      <div className="mining-timer relative z-10 mb-4 rounded-xl border border-slate-700 bg-slate-950/60 p-3">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-sm text-slate-400">
            <Clock size={16} className="text-emerald-400" />
            {isMining ? "Session ends in" : "Mining timer"}
          </span>

          <span className="font-bold tabular-nums text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.4)]">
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
        className="mining-action relative z-10 w-full rounded-xl bg-emerald-500 px-5 py-3 font-bold text-slate-950 transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-400 hover:shadow-[0_0_25px_rgba(16,185,129,0.4)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
      >
        {buttonLabel || (isMining ? "Mining in Progress" : "Start Mining")}
      </button>

      <p className="relative z-10 mt-3 text-center text-xs text-slate-500">
        Earn 1 EPT every 20 seconds · Maximum 900 EPT per session
      </p>
    </div>
  );
};

export default MiningCard;
