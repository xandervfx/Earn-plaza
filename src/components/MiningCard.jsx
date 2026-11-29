
import React from "react";
import { Clock, Zap } from "lucide-react";

export default function MiningCard({
  isMining = false,
  points = 0,
  timeLeft = "Not started",
  onStart
}) {
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-lg">

      <style>{`
        @keyframes hammerStrike {
          0%, 15% { transform: rotate(-45deg) translateY(-15px); }
          35%, 45% { transform: rotate(25deg) translateY(8px); }
          60%, 100% { transform: rotate(-45deg) translateY(-15px); }
        }

        @keyframes rockShake {
          0%, 30%, 100% { transform: translateX(0) rotate(0); }
          35% { transform: translateX(-5px) rotate(-5deg); }
          40% { transform: translateX(5px) rotate(5deg); }
          45% { transform: translateX(-3px); }
          50% { transform: translateX(0); }
        }

        @keyframes coinBurst {
          0% {
            opacity: 0;
            transform: translate(0, 0) scale(.3) rotate(0);
          }
          15% { opacity: 1; }
          100% {
            opacity: 0;
            transform: translate(var(--x), var(--y)) scale(1.1) rotate(360deg);
          }
        }

        @keyframes impactFlash {
          0%, 30%, 100% { opacity: 0; transform: scale(.3); }
          35% { opacity: 1; transform: scale(1.5); }
          50% { opacity: 0; transform: scale(2); }
        }

        @keyframes spark {
          0%, 30%, 100% { opacity: 0; transform: scale(0); }
          35% { opacity: 1; transform: scale(1.5); }
          55% { opacity: 0; transform: scale(0); }
        }

        .hammer-animation {
          animation: hammerStrike .9s ease-in-out infinite;
          transform-origin: 85% 85%;
        }

        .rock-animation {
          animation: rockShake .9s ease-in-out infinite;
        }

        .coin {
          position: absolute;
          left: 50%;
          top: 65%;
          opacity: 0;
          font-size: 23px;
          animation: coinBurst 1s ease-out infinite;
        }

        .impact-flash {
          animation: impactFlash .9s ease-out infinite;
        }

        .mining-spark {
          animation: spark .9s ease-out infinite;
        }
      `}</style>

      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-emerald-500/10 p-3">
          <Zap className="h-6 w-6 text-emerald-400" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-white">EPT Mining</h2>
          <p className="text-sm text-slate-400">
            Earn Plaza Token
          </p>
        </div>
      </div>

      {/* Mining Animation */}
      {isMining && (
        <div className="relative my-5 h-64 overflow-hidden rounded-xl border border-slate-700 bg-gradient-to-b from-slate-800 to-[#050B18]">

          <div className="absolute left-0 right-0 top-4 text-center">
            <span className="text-xs font-semibold uppercase tracking-[3px] text-emerald-400">
              EPT Mining Active
            </span>
          </div>

          {/* Hammer */}
          <div className="hammer-animation absolute left-[42%] top-[24%] z-20">
            <div className="relative flex flex-col items-center">

              {/* Hammer head */}
              <div className="relative flex h-12 w-24 items-center justify-center rounded-lg border-2 border-slate-400 bg-gradient-to-b from-slate-300 via-slate-500 to-slate-800 shadow-xl">
                <span className="font-black tracking-widest text-emerald-300 drop-shadow-lg">
                  EPT
                </span>
              </div>

              {/* Hammer handle */}
              <div className="-mt-1 h-24 w-5 rounded-b-lg border border-amber-950 bg-gradient-to-r from-amber-950 via-amber-500 to-amber-900 shadow-lg" />
            </div>
          </div>

          {/* Rock */}
          <div className="rock-animation absolute bottom-7 left-1/2 z-10 -translate-x-1/2 text-6xl">
            🪨
          </div>

          {/* Impact flash */}
          <div className="impact-flash absolute bottom-[65px] left-1/2 z-20 h-8 w-8 -translate-x-1/2 rounded-full bg-yellow-300 blur-md" />

          {/* Sparks */}
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="mining-spark absolute bottom-24 z-20 h-2 w-2 rounded-full bg-yellow-300"
              style={{
                left: `${38 + i * 8}%`,
                animationDelay: `${i * 0.08}s`
              }}
            />
          ))}

          {/* Flying coins */}
          {[
            { x: "-65px", y: "-95px" },
            { x: "65px", y: "-110px" },
            { x: "-100px", y: "-35px" },
            { x: "100px", y: "-45px" },
            { x: "-35px", y: "-125px" },
            { x: "35px", y: "-85px" }
          ].map((coin, i) => (
            <span
              key={i}
              className="coin"
              style={{
                "--x": coin.x,
                "--y": coin.y,
                animationDelay: `${i * 0.12}s`
              }}
            >
              🪙
            </span>
          ))}

          <div className="absolute bottom-2 left-0 right-0 text-center">
            <span className="text-xs font-semibold text-emerald-300">
              Mining EPT...
            </span>
          </div>
        </div>
      )}

      <div className="my-6 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-slate-800 p-4">
          <p className="text-xs text-slate-400">Total Points</p>
          <p className="mt-1 text-2xl font-bold text-emerald-400">
            {Number(points).toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl bg-slate-800 p-4">
          <p className="text-xs text-slate-400">Time Remaining</p>
          <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-white">
            <Clock size={16} />
            {timeLeft}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onStart}
        disabled={isMining}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Zap size={18} />
        {isMining ? "Mining in Progress" : "Start Mining"}
      </button>

      <p className="mt-3 text-center text-xs text-slate-500">
        {isMining
          ? "Your mining session is active."
          : "Start a session to begin earning EPT points."}
      </p>
    </div>
  );
}
