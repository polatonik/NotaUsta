import React from 'react';
import { soundEngine } from '../../audio/soundEngine';
import { usePreferences } from '../../services/preferencesContext';

interface KeyConfig {
  pitch: string;
  solfege: string;
  letter: string;
  freq: number;
  isBlack?: boolean;
}

const KEYS: KeyConfig[] = [
  { pitch: 'C4', solfege: 'Do', letter: 'C', freq: 261.63 },
  { pitch: 'C#4', solfege: 'Do#', letter: 'C#', freq: 277.18, isBlack: true },
  { pitch: 'D4', solfege: 'Re', letter: 'D', freq: 293.66 },
  { pitch: 'D#4', solfege: 'Re#', letter: 'D#', freq: 311.13, isBlack: true },
  { pitch: 'E4', solfege: 'Mi', letter: 'E', freq: 329.63 },
  { pitch: 'F4', solfege: 'Fa', letter: 'F', freq: 349.23 },
  { pitch: 'F#4', solfege: 'Fa#', letter: 'F#', freq: 369.99, isBlack: true },
  { pitch: 'G4', solfege: 'Sol', letter: 'G', freq: 392.00 },
  { pitch: 'G#4', solfege: 'Sol#', letter: 'G#', freq: 415.30, isBlack: true },
  { pitch: 'A4', solfege: 'La', letter: 'A', freq: 440.00 },
  { pitch: 'A#4', solfege: 'La#', letter: 'A#', freq: 466.16, isBlack: true },
  { pitch: 'B4', solfege: 'Si', letter: 'B', freq: 493.88 },
  { pitch: 'C5', solfege: 'Do', letter: 'C', freq: 523.25 },
];

interface PianoKeyboardProps {
  activePitch?: string;
  onKeyPress?: (key: KeyConfig) => void;
  notationPreference?: 'solfege' | 'letter';
  interactive?: boolean;
  disabled?: boolean;
}

export const PianoKeyboard: React.FC<PianoKeyboardProps> = ({
  activePitch,
  onKeyPress,
  notationPreference = 'solfege',
  disabled = false,
}) => {
  const { lang } = usePreferences();

  const handleKeyClick = (key: KeyConfig) => {
    if (disabled) return;
    soundEngine.playNote(key.freq, 0.6);
    if (onKeyPress) onKeyPress(key);
  };

  const whiteKeys = KEYS.filter((k) => !k.isBlack);

  return (
    <div className="w-full flex flex-col items-center select-none py-1">
      <div className="relative flex justify-center items-start bg-slate-950 p-2.5 rounded-2xl shadow-2xl border border-slate-800 w-full max-w-[360px] h-[135px]">
        {/* White Keys */}
        <div className="flex w-full h-full gap-1">
          {whiteKeys.map((key) => {
            const isActive = activePitch === key.pitch;
            return (
              <button
                key={key.pitch}
                onClick={() => handleKeyClick(key)}
                disabled={disabled}
                type="button"
                className={`flex-1 h-full rounded-b-lg flex flex-col justify-end items-center pb-2 transition-all relative tap-active ${
                  isActive
                    ? 'bg-amber-300 text-slate-900 shadow-lg shadow-amber-500/50'
                    : 'bg-white hover:bg-slate-100 text-slate-700 shadow-sm'
                }`}
              >
                <span className="text-[10px] font-bold tracking-tight">
                  {notationPreference === 'solfege' ? key.solfege : key.letter}
                </span>
              </button>
            );
          })}
        </div>

        {/* Black Keys Layer */}
        <div className="absolute top-2.5 left-2.5 right-2.5 pointer-events-none flex h-[74px]">
          <button
            type="button"
            onClick={() => handleKeyClick(KEYS[1])}
            disabled={disabled}
            className={`pointer-events-auto absolute left-[9.5%] w-[8%] h-full rounded-b-md transition-all tap-active ${
              activePitch === 'C#4' ? 'bg-amber-400' : 'bg-slate-900 hover:bg-slate-800'
            } border-x border-b border-slate-700 shadow-md`}
          />
          <button
            type="button"
            onClick={() => handleKeyClick(KEYS[3])}
            disabled={disabled}
            className={`pointer-events-auto absolute left-[21.5%] w-[8%] h-full rounded-b-md transition-all tap-active ${
              activePitch === 'D#4' ? 'bg-amber-400' : 'bg-slate-900 hover:bg-slate-800'
            } border-x border-b border-slate-700 shadow-md`}
          />
          <button
            type="button"
            onClick={() => handleKeyClick(KEYS[6])}
            disabled={disabled}
            className={`pointer-events-auto absolute left-[46.5%] w-[8%] h-full rounded-b-md transition-all tap-active ${
              activePitch === 'F#4' ? 'bg-amber-400' : 'bg-slate-900 hover:bg-slate-800'
            } border-x border-b border-slate-700 shadow-md`}
          />
          <button
            type="button"
            onClick={() => handleKeyClick(KEYS[8])}
            disabled={disabled}
            className={`pointer-events-auto absolute left-[59%] w-[8%] h-full rounded-b-md transition-all tap-active ${
              activePitch === 'G#4' ? 'bg-amber-400' : 'bg-slate-900 hover:bg-slate-800'
            } border-x border-b border-slate-700 shadow-md`}
          />
          <button
            type="button"
            onClick={() => handleKeyClick(KEYS[10])}
            disabled={disabled}
            className={`pointer-events-auto absolute left-[71.5%] w-[8%] h-full rounded-b-md transition-all tap-active ${
              activePitch === 'A#4' ? 'bg-amber-400' : 'bg-slate-900 hover:bg-slate-800'
            } border-x border-b border-slate-700 shadow-md`}
          />
        </div>
      </div>
      <p className="game-text-muted text-[11px] text-slate-400 mt-1 font-medium">
        {lang === 'en' ? 'Tap or click keys to explore sounds' : 'Dokunarak veya tıklayarak sesleri keşfet'}
      </p>
    </div>
  );
};
