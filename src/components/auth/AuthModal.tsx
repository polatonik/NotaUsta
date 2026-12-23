import React, { useState } from 'react';
import { useAuth } from '../../services/authContext';
import { usePreferences } from '../../services/preferencesContext';
import { Lock, Mail, User, ShieldCheck, X, Volume2, VolumeX, Sun, Moon, Globe } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AVATARS = ['🎵', '🎹', '🎻', '🎺', '🎸', '🥁', '🎼', '🌟'];

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { user, login, register, guestLogin, logout, updateProfile } = useAuth();
  const { theme, setTheme, lang, setLang } = usePreferences();
  const [tab, setTab] = useState<'profile' | 'login' | 'register'>(user ? 'profile' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(user?.avatar || '🎵');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const isEn = lang === 'en';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      if (tab === 'login') {
        await login(email, password);
        onClose();
      } else if (tab === 'register') {
        if (!name.trim()) throw new Error(isEn ? 'Please enter your name.' : 'Lütfen adınızı girin.');
        await register(name, email, password, avatar);
        onClose();
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : isEn ? 'An error occurred.' : 'Bir hata oluştu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGuest = async () => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      await guestLogin();
      onClose();
    } catch {
      setErrorMsg(isEn ? 'Could not start guest session.' : 'Misafir girişi başlatılamadı.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="game-panel rounded-[30px] p-6 max-w-sm w-full max-h-[90vh] overflow-y-auto shadow-2xl relative animate-pop-in">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="game-hud-btn absolute top-4 right-4 p-1.5 rounded-xl bg-[#161238] border border-indigo-400/25 text-indigo-200 hover:text-white"
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div className="text-center mb-5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-2 text-2xl border border-indigo-400/35">
            {user ? user.avatar : '🔐'}
          </div>
          <h2 className="game-text-primary text-lg font-black text-white font-heading">
            {user
              ? isEn
                ? 'Account & Preferences'
                : 'Hesap & Müzik Tercihleri'
              : tab === 'login'
              ? isEn
                ? 'Sign In'
                : 'Giriş Yap'
              : isEn
              ? 'Create Account'
              : 'Yeni Hesap Aç'}
          </h2>
          <div className="game-text-muted text-[11px] text-indigo-200/75 flex items-center justify-center gap-1 mt-0.5">
            <ShieldCheck size={12} className="text-emerald-500" />
            <span>{isEn ? 'JWT-Secured Authentication' : 'JWT Tabanlı Güvenli Kimlik Doğrulama'}</span>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-400 text-xs text-center font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Authenticated User View (Settings & Profile) */}
        {user ? (
          <div className="space-y-3.5">
            <div className="game-surface-inset bg-[#141033] rounded-2xl p-3.5 border border-indigo-400/25 text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="game-text-muted text-indigo-200/75">{isEn ? 'Musician:' : 'Müzisyen Adı:'}</span>
                <span className="game-text-primary font-bold text-white">{user.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="game-text-muted text-indigo-200/75">{isEn ? 'Email:' : 'E-posta:'}</span>
                <span className="game-text-primary text-indigo-100 font-mono text-[11px] truncate max-w-[170px]">{user.email}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="game-text-muted text-indigo-200/75">{isEn ? 'Level & XP:' : 'Seviye & XP:'}</span>
                <span className="font-black text-sky-500 font-mono">Lv {user.level} · {user.xp} XP</span>
              </div>
            </div>

            {/* Appearance Theme Selector */}
            <div>
              <label className="game-text-primary block text-xs font-extrabold text-indigo-100 mb-1.5">
                {isEn ? 'Appearance Theme' : 'Görünüm Teması'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                    theme === 'dark'
                      ? 'game-btn game-btn-sky'
                      : 'game-surface-dark border border-indigo-400/25 text-indigo-300'
                  }`}
                >
                  <Moon size={14} /> {isEn ? 'Dark Mode' : 'Koyu Mod'}
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                    theme === 'light'
                      ? 'game-btn game-btn-gold'
                      : 'game-surface-dark border border-indigo-400/25 text-indigo-300'
                  }`}
                >
                  <Sun size={14} /> {isEn ? 'Light Mode' : 'Açık Mod'}
                </button>
              </div>
            </div>

            {/* Language Selector */}
            <div>
              <label className="game-text-primary block text-xs font-extrabold text-indigo-100 mb-1.5">
                {isEn ? 'Game Language' : 'Oyun Dili'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setLang('tr')}
                  className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                    lang === 'tr'
                      ? 'game-btn game-btn-emerald'
                      : 'game-surface-dark border border-indigo-400/25 text-indigo-300'
                  }`}
                >
                  <Globe size={14} /> Türkçe
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                    lang === 'en'
                      ? 'game-btn game-btn-emerald'
                      : 'game-surface-dark border border-indigo-400/25 text-indigo-300'
                  }`}
                >
                  <Globe size={14} /> English
                </button>
              </div>
            </div>

            {/* Avatar Selector */}
            <div>
              <label className="game-text-primary block text-xs font-extrabold text-indigo-100 mb-1.5">
                {isEn ? 'Choose Your Avatar' : 'Avatarını Seç'}
              </label>
              <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar">
                {AVATARS.map((av) => (
                  <button
                    key={av}
                    onClick={() => updateProfile({ avatar: av })}
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 transition ${
                      user.avatar === av
                        ? 'bg-sky-500 border-2 border-white scale-105 shadow'
                        : 'game-surface-dark bg-[#1b1742] border border-indigo-400/25'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            {/* Notation Preference Toggle */}
            <div>
              <label className="game-text-primary block text-xs font-extrabold text-indigo-100 mb-1.5">
                {isEn ? 'Note Naming System' : 'Nota Adlandırma Sistemi'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => updateProfile({ notationPreference: 'solfege' })}
                  className={`py-2 px-3 rounded-xl text-xs font-extrabold transition ${
                    user.notationPreference === 'solfege'
                      ? 'game-btn game-btn-violet'
                      : 'game-surface-dark border border-indigo-400/25 text-indigo-300'
                  }`}
                >
                  Do · Re · Mi
                </button>
                <button
                  type="button"
                  onClick={() => updateProfile({ notationPreference: 'letter' })}
                  className={`py-2 px-3 rounded-xl text-xs font-extrabold transition ${
                    user.notationPreference === 'letter'
                      ? 'game-btn game-btn-violet'
                      : 'game-surface-dark border border-indigo-400/25 text-indigo-300'
                  }`}
                >
                  A · B · C
                </button>
              </div>
            </div>

            {/* Audio Settings */}
            <div className="game-surface-inset flex items-center justify-between p-3 rounded-xl bg-[#141033] border border-indigo-400/25">
              <div className="game-text-primary flex items-center gap-2 text-xs font-bold text-indigo-100">
                {user.isMuted ? <VolumeX size={16} className="text-rose-500" /> : <Volume2 size={16} className="text-sky-500" />}
                <span>{isEn ? 'Sound Effects' : 'Uygulama Ses Efektleri'}</span>
              </div>
              <button
                onClick={() => updateProfile({ isMuted: !user.isMuted })}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition ${
                  user.isMuted ? 'game-surface-dark text-slate-400' : 'bg-emerald-600 text-white'
                }`}
              >
                {user.isMuted ? (isEn ? 'Off' : 'Kapalı') : isEn ? 'On' : 'Açık'}
              </button>
            </div>

            <button
              onClick={() => {
                logout();
                setTab('login');
              }}
              className="w-full py-2.5 rounded-xl border-2 border-rose-500/45 text-rose-500 hover:bg-rose-500/10 text-xs font-extrabold transition tap-active mt-1"
            >
              {isEn ? 'Sign Out' : 'Çıkış Yap'}
            </button>
          </div>
        ) : (
          <div>
            {/* Tabs */}
            <div className="game-surface-dark flex items-center p-1 bg-[#141033] rounded-xl mb-4 border border-indigo-400/25">
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setErrorMsg(null);
                }}
                className={`flex-1 py-1.5 text-xs font-extrabold rounded-lg transition ${
                  tab === 'login' ? 'bg-sky-600 text-white' : 'game-text-muted text-indigo-300'
                }`}
              >
                {isEn ? 'Sign In' : 'Giriş Yap'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('register');
                  setErrorMsg(null);
                }}
                className={`flex-1 py-1.5 text-xs font-extrabold rounded-lg transition ${
                  tab === 'register' ? 'bg-sky-600 text-white' : 'game-text-muted text-indigo-300'
                }`}
              >
                {isEn ? 'Register' : 'Kayıt Ol'}
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {tab === 'register' && (
                <div>
                  <label className="game-text-muted block text-xs font-semibold text-indigo-200 mb-1">
                    {isEn ? 'Full Name' : 'Ad Soyad'}
                  </label>
                  <div className="relative">
                    <User size={15} className="absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={isEn ? 'e.g. Alex Musician' : 'Örn: Selin Müzisyen'}
                      className="game-surface-inset w-full bg-[#141033] border border-indigo-400/25 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="game-text-muted block text-xs font-semibold text-indigo-200 mb-1">
                  {isEn ? 'Email' : 'E-posta'}
                </label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="demo@notauzta.com"
                    className="game-surface-inset w-full bg-[#141033] border border-indigo-400/25 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="game-text-muted block text-xs font-semibold text-indigo-200 mb-1">
                  {isEn ? 'Password' : 'Şifre'}
                </label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="game-surface-inset w-full bg-[#141033] border border-indigo-400/25 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              {tab === 'login' && (
                <div className="game-surface-inset text-[11px] text-indigo-200/80 bg-[#141033] p-2 rounded-lg border border-indigo-400/20">
                  {isEn ? (
                    <>Demo Account: <strong>demo@notauzta.com</strong> / Pass: <strong>nota123</strong></>
                  ) : (
                    <>Demo Hesabı: <strong>demo@notauzta.com</strong> / Şifre: <strong>nota123</strong></>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-xl game-btn game-btn-sky font-extrabold text-xs mt-2"
              >
                {isSubmitting
                  ? isEn
                    ? 'Verifying...'
                    : 'Doğrulanıyor...'
                  : tab === 'login'
                  ? isEn
                    ? 'Sign In (JWT)'
                    : 'Giriş Yap (JWT)'
                  : isEn
                  ? 'Create Account'
                  : 'Hesap Oluştur'}
              </button>
            </form>

            {/* Quick Guest Start */}
            <div className="mt-3 pt-3 border-t border-indigo-400/20">
              <button
                type="button"
                onClick={handleGuest}
                disabled={isSubmitting}
                className="w-full py-2 rounded-xl game-btn game-btn-indigo text-xs font-bold"
              >
                {isEn ? 'Continue as Guest ⚡' : 'Misafir Olarak Devam Et ⚡'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
