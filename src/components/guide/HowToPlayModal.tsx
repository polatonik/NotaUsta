import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Music,
  Clock,
  Activity,
  Headphones,
  Piano,
  Heart,
  Star,
  Trophy,
  HelpCircle,
  Globe,
  User,
} from 'lucide-react';
import { TrebleClefSvg } from '../stave/ClefIcons';
import { usePreferences } from '../../services/preferencesContext';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ isOpen, onClose }) => {
  const { lang } = usePreferences();
  const [activeTab, setActiveTab] = useState<'about' | 'howto'>('about');

  if (!isOpen) return null;

  const isEn = lang === 'en';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="game-panel rounded-[32px] p-5 sm:p-6 max-w-md w-full max-h-[88vh] overflow-y-auto shadow-2xl relative text-left animate-pop-in border-indigo-400/40">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label={isEn ? 'Close' : 'Kapat'}
          className="game-hud-btn absolute top-4 right-4 w-8 h-8 rounded-xl bg-[#161238] border border-indigo-400/30 text-indigo-200 hover:text-white flex items-center justify-center tap-active"
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4 pr-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border-2 border-amber-100 border-b-4 border-b-amber-700 flex items-center justify-center shrink-0 shadow-lg">
            <TrebleClefSvg className="w-7 h-9" color="#1e1b4b" />
          </div>
          <div>
            <div className="text-[10px] font-extrabold text-amber-500 uppercase tracking-wider flex items-center gap-1">
              <Sparkles size={11} /> {isEn ? 'Game Guide' : 'Oyun Rehberi'}
            </div>
            <h2 className="game-text-primary text-lg font-black text-white font-heading leading-tight">
              {isEn ? 'What is NotaUsta & How to Play?' : 'NotaUsta Nedir & Nasıl Oynanır?'}
            </h2>
          </div>
        </div>

        {/* Intro Summary */}
        <div className="game-surface-inset p-3.5 rounded-2xl bg-[#161238] border border-indigo-400/25 text-xs text-indigo-100 leading-relaxed mb-4">
          {isEn ? (
            <>
              <strong className="text-amber-500">NotaUsta</strong> is an interactive music learning game that makes sight-reading notes on the staff, mastering note durations, locking into rhythms with a metronome, and training your ear fun and rewarding.
            </>
          ) : (
            <>
              <strong className="text-amber-500">NotaUsta</strong>; notaları portede hızlıca okumayı, nota sürelerini hesaplamayı, metronomla ritim tutmayı ve piyano seslerini kulaktan ayırt etmeyi oyunlaştırarak öğreten interaktif bir müzik eğitim oyunudur.
            </>
          )}
        </div>

        {/* Section Switcher */}
        <div className="game-surface-dark flex items-center p-1 bg-[#141033] rounded-2xl mb-4 border-2 border-[#2d2666] gap-1">
          <button
            onClick={() => setActiveTab('about')}
            className={`flex-1 py-2 text-xs font-extrabold rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'about'
                ? 'game-btn game-btn-sky'
                : 'game-text-muted text-indigo-200/75'
            }`}
          >
            <Music size={14} /> {isEn ? '5 Worlds & Modes' : '5 Dünya & Modlar'}
          </button>
          <button
            onClick={() => setActiveTab('howto')}
            className={`flex-1 py-2 text-xs font-extrabold rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'howto'
                ? 'game-btn game-btn-gold'
                : 'game-text-muted text-indigo-200/75'
            }`}
          >
            <HelpCircle size={14} /> {isEn ? 'How to Play?' : 'Nasıl Oynanır?'}
          </button>
        </div>

        {/* TAB 1: Worlds & Modes */}
        {activeTab === 'about' && (
          <div className="space-y-2.5 text-xs">
            <div className="game-surface-dark p-3 rounded-2xl bg-[#1a1642] border border-sky-400/25 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/35 flex items-center justify-center text-lg shrink-0">
                🎵
              </div>
              <div>
                <h4 className="game-text-primary font-black text-white">
                  {isEn ? '1. Treble Clef Valley' : '1. Sol Anahtarı Vadisi'}
                </h4>
                <p className="game-text-muted text-indigo-200/85 mt-0.5 leading-snug">
                  {isEn ? (
                    <>Start with the <strong>2nd line G</strong> anchor and conquer treble notes from Middle C up to high ledger lines.</>
                  ) : (
                    <>Portenin <strong>2. çizgisi Sol</strong> referansıyla başla; Orta Do'dan tiz ek çizgilere kadar tüm tiz notaları tanı.</>
                  )}
                </p>
              </div>
            </div>

            <div className="game-surface-dark p-3 rounded-2xl bg-[#1a1642] border border-violet-400/25 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-violet-500/20 border border-violet-400/35 flex items-center justify-center text-lg shrink-0">
                🎻
              </div>
              <div>
                <h4 className="game-text-primary font-black text-white">
                  {isEn ? '2. Bass Clef Canyon' : '2. Fa Anahtarı Kanyonu'}
                </h4>
                <p className="game-text-muted text-indigo-200/85 mt-0.5 leading-snug">
                  {isEn ? (
                    <>Use the <strong>4th line F</strong> anchor to master deep bass notes from G2 all the way up to Middle C.</>
                  ) : (
                    <>Portenin <strong>4. çizgisi Fa</strong> referans alınarak alt baslardan Orta Do'ya kadar derin bas seslerini öğren.</>
                  )}
                </p>
              </div>
            </div>

            <div className="game-surface-dark p-3 rounded-2xl bg-[#1a1642] border border-amber-400/25 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/35 flex items-center justify-center shrink-0 text-amber-500">
                <Clock size={18} />
              </div>
              <div>
                <h4 className="game-text-primary font-black text-white">
                  {isEn ? '3. Note Duration Clock' : '3. Nota Süreleri Saati'}
                </h4>
                <p className="game-text-muted text-indigo-200/85 mt-0.5 leading-snug">
                  {isEn
                    ? 'Hear and solve Whole (4), Half (2), Quarter (1), Eighth (1/2), and Sixteenth (1/4) beats plus measure math.'
                    : 'Birlik (4), İkilik (2), Dörtlük (1), Sekizlik (1/2) ve Onaltılık (1/4) vuruş değerlerini dinle ve ölçü matematiğini çöz.'}
                </p>
              </div>
            </div>

            <div className="game-surface-dark p-3 rounded-2xl bg-[#1a1642] border border-emerald-400/25 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center shrink-0 text-emerald-500">
                <Activity size={18} />
              </div>
              <div>
                <h4 className="game-text-primary font-black text-white">
                  {isEn ? '4. Rhythm Arena' : '4. Ritim Arenası'}
                </h4>
                <p className="game-text-muted text-indigo-200/85 mt-0.5 leading-snug">
                  {isEn ? (
                    <>Lock into 4/4, 2/4 March, 3/4 Waltz, and 16th-note runs. Tap the drum or press <strong>Spacebar</strong> right on the beat!</>
                  ) : (
                    <>4/4, 2/4 Marş, 3/4 Vals ve Onaltılık kalıplarında geri sayımı dinle; tam vuruş anında davula dokun ya da <strong>Boşluk (Space)</strong> tuşuna bas.</>
                  )}
                </p>
              </div>
            </div>

            <div className="game-surface-dark p-3 rounded-2xl bg-[#1a1642] border border-fuchsia-400/25 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/35 flex items-center justify-center shrink-0 text-fuchsia-500">
                <Headphones size={18} />
              </div>
              <div>
                <h4 className="game-text-primary font-black text-white">
                  {isEn ? '5. Ear Training Studio' : '5. Kulak Eğitimi Stüdyosu'}
                </h4>
                <p className="game-text-muted text-indigo-200/85 mt-0.5 leading-snug">
                  {isEn
                    ? 'Identify single notes and musical intervals (2nd, 3rd, 4th, 5th, Octave) purely by ear using Reference C.'
                    : "Porteye bakmadan yalnızca piyano sesini dinleyerek notayı veya iki nota arasındaki müzikal aralığı (2'li, 3'lü, 5'li, Oktav) tahmin et."}
                </p>
              </div>
            </div>

            <div className="game-surface-dark p-3 rounded-2xl bg-[#1a1642] border border-indigo-400/25 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/35 flex items-center justify-center shrink-0 text-sky-500">
                <Piano size={18} />
              </div>
              <div>
                <h4 className="game-text-primary font-black text-white">
                  {isEn ? 'Free Piano Studio' : 'Serbest Piyano Modu'}
                </h4>
                <p className="game-text-muted text-indigo-200/85 mt-0.5 leading-snug">
                  {isEn
                    ? 'Open the Piano button on the map to play keys and watch notes appear live on the Treble or Bass staff.'
                    : 'Ana haritadaki Piyano butonuyla Sol veya Fa anahtarında tuşlara bas, notanın portede nerede durduğunu anında gör ve dinle.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: How to Play Rules */}
        {activeTab === 'howto' && (
          <div className="space-y-3 text-xs">
            <div className="game-surface-dark p-3.5 rounded-2xl bg-[#1a1642] border border-indigo-400/25 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-sky-500/25 text-sky-500 font-black flex items-center justify-center shrink-0">
                  1
                </span>
                <p className="game-text-primary text-indigo-100 leading-snug">
                  {isEn ? (
                    <><strong>Pick Any World:</strong> The first level of all 5 worlds starts unlocked! Tap a stepping stone or hit <em>PLAY NOW</em>.</>
                  ) : (
                    <><strong>Bir Bölüm Seç:</strong> 5 dünyanın ilk bölümleri hemen açıktır. Haritadan dilediğin bölüme veya üstteki <em>HEMEN OYNA</em> butonuna dokun.</>
                  )}
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-amber-500/25 text-amber-500 font-black flex items-center justify-center shrink-0">
                  2
                </span>
                <p className="game-text-primary text-indigo-100 leading-snug">
                  {isEn ? (
                    <><strong>Listen & Answer:</strong> Read the note or listen closely (tap the speaker to replay) and pick the right answer.</>
                  ) : (
                    <><strong>Dinle & Cevapla:</strong> Portedeki notayı veya çalan sesi dinle (hoparlör ikonuyla tekrar çalabilirsin) ve doğru seçeneğe dokun.</>
                  )}
                </p>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-emerald-500/25 text-emerald-500 font-black flex items-center justify-center shrink-0">
                  3
                </span>
                <p className="game-text-primary text-indigo-100 leading-snug">
                  {isEn ? (
                    <><strong>Earn Stars & Unlock Next:</strong> Score 1–3 stars to automatically unlock the next stage in that world!</>
                  ) : (
                    <><strong>Yıldız Topla & Yeni Bölümleri Aç:</strong> Bölümü tamamladığında başarı oranına göre 1–3 yıldız kazanırsın ve aynı dünyadaki sonraki bölüm otomatik açılır.</>
                  )}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <div className="game-surface-inset p-3 rounded-2xl bg-[#161238] border border-rose-400/25 flex items-center gap-3">
                <Heart size={20} className="text-rose-500 fill-rose-500 shrink-0" />
                <div className="game-text-primary text-indigo-100 leading-snug">
                  {isEn ? (
                    <><strong>3 Lives & Combos:</strong> Chain consecutive right answers to multiply your score and impress Mino the musical cat!</>
                  ) : (
                    <><strong>3 Can & Kombo Bonusu:</strong> Arka arkaya doğru cevaplar vererek kombo çarpanını büyüt ve yüksek skor topla.</>
                  )}
                </div>
              </div>

              <div className="game-surface-inset p-3 rounded-2xl bg-[#161238] border border-amber-400/25 flex items-center gap-3">
                <Star size={20} className="text-amber-500 fill-amber-500 shrink-0" />
                <div className="game-text-primary text-indigo-100 leading-snug">
                  {isEn ? (
                    <><strong>Notation, Theme & Language:</strong> Switch Light/Dark mode and TR/EN anytime from the top bar, or toggle Do-Re-Mi / C-D-E in Profile.</>
                  ) : (
                    <><strong>Notasyon, Tema & Dil:</strong> Üst bardan Koyu/Açık mod ve TR/EN dilini anında değiştir, profilden Do-Re-Mi / C-D-E stilini seç.</>
                  )}
                </div>
              </div>

              <div className="game-surface-inset p-3 rounded-2xl bg-[#161238] border border-violet-400/25 flex items-center gap-3">
                <Trophy size={20} className="text-violet-500 shrink-0" />
                <div className="game-text-primary text-indigo-100 leading-snug">
                  {isEn ? (
                    <><strong>Stats, Badges & Leaderboard:</strong> Track your mastery per note, unlock 8 medals, and climb the global ranks.</>
                  ) : (
                    <><strong>İstatistik, Rozet & Liderlik:</strong> Gelişim sekmesinden hangi notalarda güçlü olduğunu takip et, 8 özel madalyayı aç ve liderlik tablosunda yüksel.</>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Developer & Supporter Credits */}
        <div className="mt-4 pt-4 border-t border-indigo-400/20">
          <div className="game-surface-inset rounded-2xl bg-[#141033] border border-indigo-400/25 p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="game-text-muted text-indigo-200/80 flex items-center gap-1.5 font-semibold">
                <User size={14} className="text-amber-500 shrink-0" />
                {isEn ? 'Developer' : 'Geliştirici'}
              </span>
              <span className="game-text-primary font-black text-white">Ömer POLAT</span>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-indigo-400/15">
              <span className="game-text-muted text-indigo-200/80 flex items-center gap-1.5 font-semibold">
                <Globe size={14} className="text-sky-500 shrink-0" />
                {isEn ? 'Supported by' : 'Destekleyen'}
              </span>
              <a
                href="https://www.muzikogretmenleriyiz.biz"
                target="_blank"
                rel="noopener noreferrer"
                className="font-extrabold text-sky-500 hover:text-amber-500 underline decoration-sky-400/50 underline-offset-2 transition"
              >
                www.muzikogretmenleriyiz.biz
              </a>
            </div>
          </div>
        </div>

        {/* Footer Action */}
        <div className="mt-4">
          <button
            onClick={onClose}
            className="w-full py-3 px-5 rounded-2xl game-btn game-btn-gold font-black text-sm"
          >
            {isEn ? 'Got It, Let’s Play!' : 'Anladım, Oyuna Başla!'}
          </button>
        </div>
      </div>
    </div>
  );
};
