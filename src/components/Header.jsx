
import React, { useState } from 'react';
import {
  Menu, X, Sun, Moon, Wallet, ArrowDownToLine,
  ArrowUpFromLine, UserRound, Bell, Settings,
  CircleHelp, Users, LogOut, Megaphone, Home,
  Zap, Pickaxe, ChevronRight, Gift
} from 'lucide-react';

export default function Header({
  user,
  balance,
  theme = 'dark',
  onToggleTheme,
  onOpenWithdraw,
  onOpenDeposit,
  onOpenAuth,
  onOpenAdvertiser,
  onLogout,
  onOpenProfile,
  onOpenNotifications,
  onOpenSupport,
  onOpenSettings,
  onOpenReferrals,
  onOpenWallet,
  notificationCount = 0
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigateTo = (page) => {
    setMenuOpen(false);
    const hash = page ? `#${page}` : '';

    if (window.location.hash === hash) {
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    } else {
      window.location.hash = hash;
    }
  };

  const scrollToSection = (id) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  };

  const runAction = (action) => {
    setMenuOpen(false);
    if (typeof action === 'function') action();
  };

  const openSupport = () => {
    if (onOpenSupport) runAction(onOpenSupport);
    else navigateTo('support');
  };

  const navItems = [
    { label: 'Dashboard', icon: Home, action: () => navigateTo('') },
    { label: 'Earn Tasks', icon: Zap, action: () => scrollToSection('earn-section') },
    { label: 'EPT Mining', icon: Pickaxe, action: () => navigateTo('mining') },
    {
      label: 'Referrals',
      icon: Users,
      action: () => {
        if (onOpenReferrals) runAction(onOpenReferrals);
        else scrollToSection('referral-section');
      }
    },
    {
      label: 'Wallet',
      icon: Wallet,
      action: () => {
        if (onOpenWallet) runAction(onOpenWallet);
        else scrollToSection('wallet-section');
      }
    },
    {
      label: 'My Profile',
      icon: UserRound,
      action: () => {
        if (onOpenProfile) runAction(onOpenProfile);
        else navigateTo('profile');
      }
    }
  ];

  const utilityItems = [
    {
      label: 'Deposit',
      icon: ArrowDownToLine,
      action: () => onOpenDeposit ? runAction(onOpenDeposit) : navigateTo('deposit')
    },
    {
      label: 'Withdraw',
      icon: ArrowUpFromLine,
      action: () => onOpenWithdraw ? runAction(onOpenWithdraw) : navigateTo('withdraw')
    },
    {
      label: 'Advertiser',
      icon: Megaphone,
      action: () => runAction(onOpenAdvertiser)
    },
    {
      label: 'Support',
      icon: CircleHelp,
      action: openSupport
    }
  ];

  const Item = ({ icon: Icon, label, onClick, mobile = false }) => (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex w-full items-center gap-3 overflow-hidden rounded-xl px-4 py-3 text-left text-sm font-medium transition-all duration-300 hover:translate-x-1 hover:bg-emerald-500/10 hover:text-emerald-300
        ${mobile ? 'text-slate-300' : 'text-slate-400'}`}
    >
      <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-emerald-400/[0.06] to-transparent transition-transform duration-700 group-hover:translate-x-full" />

      <Icon
        size={19}
        className="relative shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:text-emerald-400 group-hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]"
      />

      <span className="relative">{label}</span>

      <ChevronRight
        size={15}
        className="relative ml-auto opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100"
      />
    </button>
  );

  return (
    <>
      <style>{`
        @keyframes headerGlow {
          0%, 100% { opacity: .45; transform: scale(1); }
          50% { opacity: .85; transform: scale(1.12); }
        }

        @keyframes headerFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }

        @keyframes headerShine {
          0% { transform: translateX(-120%); }
          100% { transform: translateX(120%); }
        }

        @keyframes menuEnter {
          from { opacity: 0; transform: translateY(-10px) scale(.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @media (prefers-reduced-motion: reduce) {
          .header-animated,
          .header-animated * {
            animation: none !important;
            transition-duration: .01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      {/* DESKTOP SIDEBAR */}
      <aside className="header-animated fixed inset-y-0 left-0 z-[60] hidden w-64 flex-col overflow-hidden border-r border-slate-800/80 bg-[#080f20] px-5 py-6 shadow-[8px_0_35px_rgba(0,0,0,0.18)] lg:flex">

        <div className="pointer-events-none absolute -left-24 top-20 h-64 w-64 rounded-full bg-emerald-500/[0.06] blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-60 w-60 rounded-full bg-cyan-500/[0.05] blur-[90px]" />

        <button
          type="button"
          onClick={() => navigateTo('')}
          className="group relative mb-10 text-left text-2xl font-black tracking-tight text-white"
        >
          Earn<span className="text-emerald-400 transition-all duration-300 group-hover:drop-shadow-[0_0_12px_rgba(52,211,153,0.8)]">Plaza</span>
          <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.3em] text-slate-500">
            Your earning space
          </span>
        </button>

        <div className="relative mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
          Main Menu
        </div>

        <nav className="relative space-y-1">
          {navItems.map(({ label, icon, action }) => (
            <Item key={label} icon={icon} label={label} onClick={action} />
          ))}
        </nav>

        <div className="relative mb-3 mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
          Quick Actions
        </div>

        <nav className="relative space-y-1">
          {utilityItems.map(({ label, icon, action }) => (
            <Item key={label} icon={icon} label={label} onClick={action} />
          ))}

          {onOpenNotifications && (
            <button
              type="button"
              onClick={() => runAction(onOpenNotifications)}
              className="group relative flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition-all duration-300 hover:translate-x-1 hover:bg-emerald-500/10 hover:text-emerald-300"
            >
              <Bell size={19} className="transition-all duration-300 group-hover:scale-110 group-hover:text-emerald-400 group-hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              Notifications
              {notificationCount > 0 && (
                <span className="ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-[0_0_12px_rgba(244,63,94,0.45)]">
                  {notificationCount > 99 ? '99+' : notificationCount}
                </span>
              )}
            </button>
          )}
        </nav>

        <div className="relative mt-auto space-y-3">
          <div className="group relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/15 to-cyan-500/5 p-4 shadow-[0_0_20px_rgba(16,185,129,0.05)] transition-all duration-500 hover:-translate-y-1 hover:border-emerald-400/50 hover:shadow-[0_0_28px_rgba(16,185,129,0.15)]">
            <div
              className="pointer-events-none absolute -right-5 -top-5 h-24 w-24 rounded-full bg-emerald-400/20 blur-2xl header-animated"
              style={{ animation: 'headerGlow 4s ease-in-out infinite' }}
            />
            <div className="pointer-events-none absolute -bottom-10 -left-10 h-24 w-24 rounded-full bg-cyan-400/10 blur-2xl" />
            <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.06] to-transparent group-hover:animate-[headerShine_1s_ease]" />

            <Gift
              size={23}
              className="relative mb-3 text-emerald-400 transition-all duration-300 group-hover:scale-110 group-hover:drop-shadow-[0_0_10px_rgba(52,211,153,0.8)]"
            />
            <p className="relative text-sm font-bold text-white">Invite & Earn</p>
            <p className="relative mt-1 text-xs leading-5 text-slate-400">
              Share your referral link and earn commissions.
            </p>
            <button
              type="button"
              onClick={() => {
                if (onOpenReferrals) runAction(onOpenReferrals);
                else scrollToSection('referral-section');
              }}
              className="relative mt-3 w-full rounded-lg bg-emerald-500 py-2 text-xs font-bold text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.2)] transition-all duration-300 hover:scale-[1.03] hover:bg-emerald-400 hover:shadow-[0_0_20px_rgba(16,185,129,0.45)] active:scale-95"
            >
              Invite Friends
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition-all duration-300 hover:bg-slate-800 hover:text-white"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          {onOpenSettings && (
            <Item icon={Settings} label="Settings" onClick={() => runAction(onOpenSettings)} />
          )}

          <button
            type="button"
            onClick={() => runAction(onLogout)}
            className="group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-rose-400 transition-all duration-300 hover:bg-rose-500/10 hover:shadow-[0_0_18px_rgba(244,63,94,0.08)]"
          >
            <LogOut size={18} className="transition-transform duration-300 group-hover:-translate-x-1" />
            Logout
          </button>

          <div className="border-t border-slate-800 pt-4">
            <p className="truncate text-sm font-bold text-white">
              {user?.name || user?.username || 'Earn Plaza Member'}
            </p>
            <p className="mt-1 text-xs text-slate-500">Member Account</p>
          </div>
        </div>
      </aside>

      {/* MOBILE TOP BAR */}
      <header className="header-animated sticky top-0 z-[60] flex items-center justify-between border-b border-slate-800/80 bg-[#080f20]/95 px-4 py-3 shadow-[0_5px_25px_rgba(0,0,0,0.15)] backdrop-blur-xl lg:hidden">
        <button
          type="button"
          onClick={() => navigateTo('')}
          className="text-xl font-black text-white"
        >
          Earn<span className="text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.35)]">Plaza</span>
        </button>

        <div className="flex items-center gap-2">
          {user && (
            <button
              type="button"
              onClick={() => runAction(onOpenWallet || onOpenDeposit)}
              className="group relative flex items-center gap-2 overflow-hidden rounded-xl border border-emerald-500/25 bg-emerald-500/[0.07] px-3 py-2 text-sm font-bold text-emerald-400 shadow-[0_0_14px_rgba(16,185,129,0.08)] transition-all duration-300 hover:border-emerald-400/60 hover:shadow-[0_0_20px_rgba(16,185,129,0.2)] active:scale-95"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-emerald-300/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <Wallet size={16} className="relative transition-transform duration-300 group-hover:-rotate-12" />
              <span className="relative">${Number(balance || 0).toFixed(2)}</span>
            </button>
          )}

          {onOpenNotifications && (
            <button
              type="button"
              onClick={() => runAction(onOpenNotifications)}
              className="relative rounded-xl p-2 text-slate-300 transition-all duration-300 hover:bg-slate-800 hover:text-emerald-300"
              aria-label="Notifications"
            >
              <Bell size={20} />
              {notificationCount > 0 && (
                <span className="absolute right-0 top-0 h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white transition-all duration-300 hover:border-emerald-500/50 hover:text-emerald-300 active:scale-95"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      {/* MOBILE MENU */}
      {menuOpen && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-[65] bg-black/70 backdrop-blur-[2px] lg:hidden"
          />

          <div
            className="header-animated fixed right-3 top-[72px] z-[70] max-h-[calc(100dvh-90px)] w-72 max-w-[calc(100vw-24px)] overflow-y-auto rounded-2xl border border-emerald-500/20 bg-[#0b1429] p-4 shadow-[0_15px_50px_rgba(0,0,0,0.55),0_0_25px_rgba(16,185,129,0.08)] lg:hidden"
            style={{ animation: 'menuEnter .22s ease-out both' }}
          >
            <p className="mb-3 px-3 text-xs text-slate-500">
              Welcome, {user?.name || user?.username || 'Member'}
            </p>

            <nav className="space-y-1">
              {navItems.map(({ label, icon, action }) => (
                <Item
                  key={label}
                  icon={icon}
                  label={label}
                  onClick={action}
                  mobile
                />
              ))}

              <div className="my-3 border-t border-slate-800" />

              {utilityItems.map(({ label, icon, action }) => (
                <Item
                  key={label}
                  icon={icon}
                  label={label}
                  onClick={action}
                  mobile
                />
              ))}

              <Item
                icon={theme === 'dark' ? Sun : Moon}
                label={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                onClick={() => runAction(onToggleTheme)}
                mobile
              />

              {onOpenSettings && (
                <Item icon={Settings} label="Settings" onClick={() => runAction(onOpenSettings)} mobile />
              )}

              <button
                type="button"
                onClick={() => runAction(onLogout)}
                className="group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-rose-400 transition-all duration-300 hover:bg-rose-500/10"
              >
                <LogOut size={19} className="transition-transform duration-300 group-hover:-translate-x-1" />
                Logout
              </button>
            </nav>
          </div>
        </>
      )}
    </>
  );
}
