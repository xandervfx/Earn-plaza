
import React, { useEffect, useState } from 'react';
import {
  X,
  UserRound,
  LockKeyhole,
  Save,
  LoaderCircle,
  ShieldCheck,
  ArrowLeft,
  Eye,
  EyeOff,
  Mail,
  Sparkles,
  User,
  KeyRound,
  ChevronRight,
  CheckCircle2
} from 'lucide-react';
import { API_BASE } from './config';

export default function ProfileModal({
  isOpen = true,
  onClose = () => {},
  user,
  onProfileUpdated,
  standalone = false
}) {
  const [profile, setProfile] = useState(user || {});
  const [name, setName] = useState(user?.name || '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  const pageIsActive = standalone || isOpen;

  const token = () => localStorage.getItem('token');

  const showMessage = (text, type = 'success') => {
    setMessage(text);
    setMessageType(type);
  };

  useEffect(() => {
    if (!pageIsActive) return;

    let cancelled = false;

    setProfile(user || {});
    setName(user?.name || '');
    setMessage('');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');

    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);

    const authToken = token();

    if (!authToken) {
      showMessage(
        'Your session has expired. Please log in again.',
        'error'
      );
      return;
    }

    async function loadProfile() {
      setLoadingProfile(true);

      try {
        const response = await fetch(
          `${API_BASE}/api/user/profile`,
          {
            headers: {
              Authorization: `Bearer ${authToken}`
            }
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.error ||
            data.message ||
            'Could not load your profile.'
          );
        }

        const profileData = data.profile || data.user || data;

        if (
          !cancelled &&
          profileData &&
          typeof profileData === 'object'
        ) {
          setProfile(previous => ({
            ...previous,
            ...profileData
          }));

          if (profileData.name) {
            setName(profileData.name);
          }
        }
      } catch (error) {
        if (!cancelled) {
          showMessage(
            error.message || 'Could not load your profile.',
            'error'
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingProfile(false);
        }
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [pageIsActive, user?.id]);

  useEffect(() => {
    if (standalone || !isOpen) return;

    const handleKeyDown = event => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [standalone, isOpen, onClose]);

  if (!standalone && !isOpen) return null;

  const handleSaveProfile = async event => {
    event.preventDefault();
    setMessage('');

    const cleanName = name.trim();

    if (!cleanName) {
      showMessage('Please enter your name.', 'error');
      return;
    }

    if (cleanName.length > 100) {
      showMessage(
        'Your name must be 100 characters or fewer.',
        'error'
      );
      return;
    }

    const authToken = token();

    if (!authToken) {
      showMessage(
        'Please log in again before updating your profile.',
        'error'
      );
      return;
    }

    setSavingProfile(true);

    try {
      const response = await fetch(
        `${API_BASE}/api/user/profile`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`
          },
          body: JSON.stringify({
            name: cleanName
          })
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error ||
          data.message ||
          'Could not update your profile.'
        );
      }

      const updatedProfile = {
        ...profile,
        ...(data.profile || data.user || {}),
        name: cleanName
      };

      setProfile(updatedProfile);
      setName(cleanName);
      onProfileUpdated?.(updatedProfile);

      showMessage('Your profile was updated successfully.');
    } catch (error) {
      showMessage(
        error.message || 'Could not update your profile.',
        'error'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async event => {
    event.preventDefault();
    setMessage('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      showMessage(
        'Please complete all password fields.',
        'error'
      );
      return;
    }

    if (newPassword.length < 8) {
      showMessage(
        'Your new password must be at least 8 characters long.',
        'error'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      showMessage(
        'The new passwords do not match.',
        'error'
      );
      return;
    }

    if (currentPassword === newPassword) {
      showMessage(
        'Choose a different password from your current one.',
        'error'
      );
      return;
    }

    const authToken = token();

    if (!authToken) {
      showMessage(
        'Please log in again before changing your password.',
        'error'
      );
      return;
    }

    setChangingPassword(true);

    try {
      const response = await fetch(
        `${API_BASE}/api/user/change-password`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`
          },
          body: JSON.stringify({
            currentPassword,
            newPassword
          })
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error ||
          data.message ||
          'Could not change your password.'
        );
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

      showMessage(
        data.message || 'Your password was changed successfully.'
      );
    } catch (error) {
      showMessage(
        error.message || 'Could not change your password.',
        'error'
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const inputClass =
    'w-full min-w-0 rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition-all duration-300 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 focus:shadow-[0_0_18px_rgba(16,185,129,0.12)]';

  const labelClass =
    'mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400';

  const displayName =
    profile.name || user?.name || 'Earn Plaza Member';

  const displayEmail =
    profile.email || user?.email || 'Email unavailable';

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase();

  const renderPasswordField = ({
    id,
    label,
    value,
    onChange,
    visible,
    setVisible,
    placeholder,
    autoComplete
  }) => (
    <div className="group">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className={`${inputClass} pr-14`}
          required
        />

        <button
          type="button"
          onMouseDown={event => event.preventDefault()}
          onClick={() => setVisible(previous => !previous)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-all duration-300 hover:scale-110 hover:bg-emerald-500/10 hover:text-emerald-400"
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </div>
  );

  const content = (
    <section
      role={standalone ? 'region' : 'dialog'}
      aria-modal={standalone ? undefined : true}
      aria-labelledby="profile-page-title"
      className="profile-animated relative mx-auto w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-700/70 bg-slate-900 shadow-2xl shadow-black/40 transition-all duration-500"
    >
      {/* Profile hero */}
      <div className="group/hero relative overflow-hidden border-b border-emerald-500/10 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl profile-glow" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-teal-500/10 blur-3xl profile-glow profile-glow-delay" />
        <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.035] to-transparent transition-transform duration-1000 group-hover/hero:translate-x-full" />

        <div className="relative flex items-start justify-between gap-4">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.08)]">
              <Sparkles size={13} className="animate-pulse" />
              Account Centre
            </div>

            <h2
              id="profile-page-title"
              className="text-2xl font-black tracking-tight text-white sm:text-3xl"
            >
              My Profile
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-400">
              Manage your personal information and keep your account secure.
            </p>
          </div>

          {!standalone && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile"
              className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-slate-400 transition-all duration-300 hover:rotate-90 hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-white"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* User identity card */}
        <div className="group relative mt-7 flex flex-wrap items-center gap-4 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/40 p-4 backdrop-blur-sm transition-all duration-500 hover:border-emerald-400/30 hover:bg-slate-950/60 hover:shadow-[0_0_25px_rgba(16,185,129,0.08)] sm:p-5">
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-400/10 blur-3xl transition-opacity duration-500 group-hover:bg-emerald-400/20" />

          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-400 to-teal-700 text-xl font-black text-slate-950 shadow-lg shadow-emerald-500/20 transition-all duration-500 group-hover:scale-105 group-hover:rotate-2 group-hover:shadow-[0_0_28px_rgba(16,185,129,0.35)]">
            {initials || <UserRound size={27} />}
            <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-slate-900 bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.6)]">
              <CheckCircle2 size={12} className="text-slate-950" />
            </span>
          </div>

          <div className="relative min-w-0 flex-1">
            <p className="break-words text-lg font-black text-white">
              {displayName}
            </p>

            <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
              <Mail size={13} className="shrink-0 text-emerald-400" />
              <span className="break-all">{displayEmail}</span>
            </div>
          </div>

          <div className="relative rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-emerald-400 transition-all duration-300 group-hover:border-emerald-400/40 group-hover:shadow-[0_0_15px_rgba(16,185,129,0.12)]">
            Member
          </div>
        </div>

        <div className="relative mt-4 flex items-center gap-2 text-xs text-emerald-300/80">
          <ShieldCheck size={15} className="drop-shadow-[0_0_5px_rgba(52,211,153,0.5)]" />
          Keep your account details up to date.
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-7">
        {/* Notification */}
        {message && (
          <div
            role="status"
            className={`flex animate-[profileEnter_.3s_ease-out] items-start gap-3 rounded-xl border p-4 text-sm ${
              messageType === 'error'
                ? 'border-rose-500/30 bg-rose-500/10 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.06)]'
                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.06)]'
            }`}
          >
            {messageType === 'error' ? (
              <ShieldCheck size={18} className="mt-0.5 shrink-0" />
            ) : (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            )}
            <span>{message}</span>
          </div>
        )}

        {loadingProfile && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/10 bg-slate-800/50 p-3 text-xs text-slate-400">
            <LoaderCircle size={16} className="animate-spin text-emerald-400" />
            Loading account details...
          </div>
        )}

        {/* Account details */}
        <form
          onSubmit={handleSaveProfile}
          className="group/card overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-800/30 transition-all duration-500 hover:border-emerald-500/30 hover:shadow-[0_0_25px_rgba(16,185,129,0.06)]"
        >
          <div className="flex items-center justify-between border-b border-slate-700/70 px-5 py-4 transition-colors duration-300 group-hover/card:border-emerald-500/20">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400 transition-all duration-300 group-hover/card:scale-110 group-hover/card:shadow-[0_0_15px_rgba(16,185,129,0.15)]">
                <User size={19} />
              </div>

              <div>
                <h3 className="font-black text-white">
                  Account Details
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Your personal information
                </p>
              </div>
            </div>

            <ChevronRight size={18} className="text-slate-600 transition-all duration-300 group-hover/card:translate-x-1 group-hover/card:text-emerald-400" />
          </div>

          <div className="space-y-5 p-5">
            <div>
              <label htmlFor="profile-name" className={labelClass}>
                Full Name
              </label>

              <input
                id="profile-name"
                type="text"
                autoComplete="name"
                maxLength={100}
                value={name}
                onChange={event => setName(event.target.value)}
                className={inputClass}
                placeholder="Enter your name"
                required
              />
            </div>

            <div>
              <label htmlFor="profile-email" className={labelClass}>
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  id="profile-email"
                  type="email"
                  value={profile.email || user?.email || ''}
                  className={`${inputClass} cursor-not-allowed pl-11 opacity-70`}
                  readOnly
                  aria-readonly="true"
                />
              </div>

              <p className="mt-2 text-[11px] text-slate-500">
                Your email address cannot be changed here.
              </p>
            </div>

            <button
              type="submit"
              disabled={savingProfile || loadingProfile}
              className="group/button relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 px-5 py-3.5 text-sm font-black text-slate-950 shadow-lg shadow-emerald-500/10 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_0_25px_rgba(16,185,129,0.3)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover/button:translate-x-full" />

              {savingProfile ? (
                <LoaderCircle size={17} className="relative animate-spin" />
              ) : (
                <Save size={17} className="relative transition-transform duration-300 group-hover/button:scale-110" />
              )}

              <span className="relative">
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </span>
            </button>
          </div>
        </form>

        {/* Password section */}
        <form
          onSubmit={handleChangePassword}
          className="group/card overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-800/30 transition-all duration-500 hover:border-emerald-500/30 hover:shadow-[0_0_25px_rgba(16,185,129,0.06)]"
        >
          <div className="flex items-center gap-3 border-b border-slate-700/70 px-5 py-4 transition-colors duration-300 group-hover/card:border-emerald-500/20">
            <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400 transition-all duration-300 group-hover/card:scale-110 group-hover/card:shadow-[0_0_15px_rgba(16,185,129,0.15)]">
              <LockKeyhole size={19} />
            </div>

            <div>
              <h3 className="font-black text-white">
                Security Settings
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Keep your password protected
              </p>
            </div>
          </div>

          <div className="space-y-5 p-5">
            {renderPasswordField({
              id: 'current-password',
              label: 'Current Password',
              value: currentPassword,
              onChange: event => setCurrentPassword(event.target.value),
              visible: showCurrentPassword,
              setVisible: setShowCurrentPassword,
              placeholder: 'Enter current password',
              autoComplete: 'current-password'
            })}

            <div className="grid gap-5 sm:grid-cols-2">
              {renderPasswordField({
                id: 'new-password',
                label: 'New Password',
                value: newPassword,
                onChange: event => setNewPassword(event.target.value),
                visible: showNewPassword,
                setVisible: setShowNewPassword,
                placeholder: 'At least 8 characters',
                autoComplete: 'new-password'
              })}

              {renderPasswordField({
                id: 'confirm-password',
                label: 'Confirm New Password',
                value: confirmPassword,
                onChange: event => setConfirmPassword(event.target.value),
                visible: showConfirmPassword,
                setVisible: setShowConfirmPassword,
                placeholder: 'Re-enter new password',
                autoComplete: 'new-password'
              })}
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-slate-700/60 bg-slate-950/50 p-3 text-xs leading-relaxed text-slate-400 transition-all duration-300 hover:border-emerald-500/20 hover:bg-slate-950/80">
              <KeyRound size={16} className="mt-0.5 shrink-0 text-emerald-400" />
              Your new password must contain at least 8 characters.
            </div>

            <button
              type="submit"
              disabled={changingPassword}
              className="group/button relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3.5 text-sm font-black text-emerald-400 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-500/20 hover:shadow-[0_0_22px_rgba(16,185,129,0.12)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {changingPassword ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <LockKeyhole size={17} className="transition-transform duration-300 group-hover/button:rotate-[-8deg]" />
              )}

              {changingPassword
                ? 'Updating Password...'
                : 'Update Password'}
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-center gap-2 pb-1 text-center text-[11px] text-slate-500 transition-colors duration-300 hover:text-emerald-400">
          <ShieldCheck size={14} className="text-emerald-500 drop-shadow-[0_0_5px_rgba(52,211,153,0.5)]" />
          Earn Plaza Account Security
        </div>
      </div>
    </section>
  );

  if (standalone) {
    return (
      <main className="profile-animated relative min-h-screen overflow-hidden bg-slate-950 px-4 py-6 text-white sm:px-6 sm:py-10">
        <div className="pointer-events-none fixed -right-32 top-20 h-80 w-80 rounded-full bg-emerald-500/5 blur-3xl profile-glow" />
        <div className="pointer-events-none fixed -bottom-32 -left-32 h-80 w-80 rounded-full bg-cyan-500/5 blur-3xl profile-glow profile-glow-delay" />

        <div className="relative mx-auto max-w-5xl">
          <button
            type="button"
            onClick={() => {
              window.location.hash = '';
            }}
            className="group mb-7 inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-2.5 text-sm font-bold text-slate-400 transition-all duration-300 hover:-translate-x-1 hover:border-emerald-500/30 hover:text-emerald-400 hover:shadow-[0_0_15px_rgba(16,185,129,0.08)]"
          >
            <ArrowLeft size={17} className="transition-transform duration-300 group-hover:-translate-x-1" />
            Back to Dashboard
          </button>

          <div className="mb-7">
            <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-emerald-400">
              <Sparkles size={14} className="animate-pulse" />
              Account Settings
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Profile &amp; Security
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-400">
              Manage your Earn Plaza account information and security settings.
            </p>
          </div>

          {content}
        </div>
      </main>
    );
  }

  return (
    <div
      className="profile-animated fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-5"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full overflow-y-auto rounded-3xl">
        {content}
      </div>
    </div>
  );
}
