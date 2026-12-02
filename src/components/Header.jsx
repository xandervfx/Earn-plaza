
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
    { label: 'Referrals', icon: Users, action: () => {
      if (onOpenReferrals) runAction(onOpenReferrals);
      else scrollToSection('referral-section');
    }},
    { label: 'Wallet', icon: Wallet, action: () => {
      if (onOpenWallet) runAction(onOpenWallet);
      else scrollToSection('wallet-section');
    }},
    { label: 'My Profile', icon: UserRound, action: () => {
      if (onOpenProfile) runAction(onOpenProfile);
      else navigateTo('profile');
    }}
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
      className={`group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition-all
        ${mobile
          ? 'text-slate-300 hover:bg-emerald-500/10 hover:text-emerald-300'
          : 'text-slate-400 hover:bg-emerald-500/10 hover:text-emerald-300'
        }`}
    >
      <Icon size={19} className="shrink-0 transition-colors group-hover:text-emerald-400" />
      <span>{label}</span>
      <ChevronRight size={15} className="ml-auto opacity-0 transition group-hover:opacity-100" />
    </button>
  );

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 z-[60] hidden w-64 flex-col border-r border-slate-800 bg-[#080f20] px-5 py-6 lg:flex">

        <button
          type="button"
          onClick={() => navigateTo('')}
          className="mb-10 text-left text-2xl font-black tracking-tight text-white"
        >
          Earn<span className="text-emerald-400">Plaza</span>
          <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.3em] text-slate-500">
            Your earning space
          </span>
        </button>

        <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
          Main Menu
        </div>

        <nav className="space-y-1">
          {navItems.map(({ label, icon, action }) => (
            <Item
              key={label}
              icon={icon}
              label={label}
              onClick={action}
            />
          ))}
        </nav>

        <div className="mb-3 mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
          Quick Actions
        </div>

        <nav className="space-y-1">
          {utilityItems.map(({ label, icon, action }) => (
            <Item
              key={label}
              icon={icon}
              label={label}
              onClick={action}
            />
          ))}

          {onOpenNotifications && (
            <button
              type="button"
              onClick={() => runAction(onOpenNotifications)}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-emerald-500/10 hover:text-emerald-300"
            >
              <Bell size={19} />
              Notifications
              {notificationCount > 0 && (
                <span className="ml-auto rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  {notificationCount > 99 ? '99+' : notificationCount}
                </span>
              )}
            </button>
          )}
        </nav>

        <div className="mt-auto space-y-3">
          <div className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/15 to-cyan-500/5 p-4">
            <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-emerald-400/10 blur-2xl" />
            <Gift size={23} className="mb-3 text-emerald-400" />
            <p className="text-sm font-bold text-white">Invite & Earn</p>
            <p className="mt-1 text-xs leading-5 text-slate-400">
              Share your referral link and earn commissions.
            </p>
            <button
              type="button"
              onClick={() => {
                if (onOpenReferrals) runAction(onOpenReferrals);
                else scrollToSection('referral-section');
              }}
              className="mt-3 w-full rounded-lg bg-emerald-500 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              Invite Friends
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>

          {onOpenSettings && (
            <Item icon={Settings} label="Settings" onClick={() => runAction(onOpenSettings)} />
          )}

          <button
            type="button"
            onClick={() => runAction(onLogout)}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-rose-400 transition hover:bg-rose-500/10"
          >
            <LogOut size={18} />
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
      <header className="sticky top-0 z-[60] flex items-center justify-between border-b border-slate-800 bg-[#080f20]/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        <button
          type="button"
          onClick={() => navigateTo('')}
          className="text-xl font-black text-white"
        >
          Earn<span className="text-emerald-400">Plaza</span>
        </button>

        <div className="flex items-center gap-2">
          {user && (
            <button
              type="button"
              onClick={() => runAction(onOpenWallet || onOpenDeposit)}
              className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-bold text-emerald-400"
            >
              <Wallet size={16} />
              ${Number(balance || 0).toFixed(2)}
            </button>
          )}

          {onOpenNotifications && (
            <button
              type="button"
              onClick={() => runAction(onOpenNotifications)}
              className="relative rounded-xl p-2 text-slate-300 hover:bg-slate-800"
              aria-label="Notifications"
            >
              <Bell size={20} />
              {notificationCount > 0 && (
                <span className="absolute right-0 top-0 h-2 w-2 rounded-full bg-rose-500" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white"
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
            className="fixed inset-0 z-[65] bg-black/70 lg:hidden"
          />

          <div className="fixed right-3 top-[72px] z-[70] max-h-[calc(100dvh-90px)] w-72 max-w-[calc(100vw-24px)] overflow-y-auto rounded-2xl border border-slate-700 bg-[#0b1429] p-4 shadow-2xl lg:hidden">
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
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-rose-400 hover:bg-rose-500/10"
              >
                <LogOut size={19} />
                Logout
              </button>
            </nav>
          </div>
        </>
      )}
    </>
  );
}
