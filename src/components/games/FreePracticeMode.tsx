import React, { useState, useEffect } from 'react';
import { Clef, NoteDefinition } from '../../types';
import { TREBLE_NOTES, BASS_NOTES } from '../../game/noteData';
import { MusicStave } from '../stave/MusicStave';
import { PianoKeyboard } from '../stave/PianoKeyboard';
import { CatGuideCompanion } from '../companion/CatGuideCompanion';
import { soundEngine } from '../../audio/soundEngine';
import { useAuth } from '../../services/authContext';
import { usePreferences } from '../../services/preferencesContext';
import { getNoteDescription } from '../../i18n/translations';
import { Play, Pause, ArrowLeft } from 'lucide-react';

interface FreePracticeModeProps {
  onBack: () => void;
}

export const FreePracticeMode: React.FC<FreePracticeModeProps> = ({ onBack }) => {
  const { user } = useAuth();
  const { lang, theme } = usePreferences();
  const isEn = lang === 'en';
  const isLight = theme === 'light';

  const [clef, setClef] = useState<Clef>('treble');
  const [selectedNote, setSelectedNote] = useState<NoteDefinition>(TREBLE_NOTES[0]);
  const [isMetronomeActive, setIsMetronomeActive] = useState(false);
  const [bpm, setBpm] = useState(80);
  const [metronomeBeat, setMetronomeBeat] = useState(0);
  const [metronomeIntervalId, setMetronomeIntervalId] = useState<number | null>(null);

  const notesList = clef === 'treble' ? TREBLE_NOTES : BASS_NOTES;
  const notationPreference = user?.notationPreference || (isEn ? 'letter' : 'solfege');

  useEffect(() => {
    return () => {
      if (metronomeIntervalId) clearInterval(metronomeIntervalId);
    };
  }, [metronomeIntervalId]);

  const handleSelectNote = (note: NoteDefinition) => {
    setSelectedNote(note);
    soundEngine.playNote(note.frequency, 0.8);
  };

  const handlePianoKeyPress = (key: { pitch: string; freq: number }) => {
    const found = notesList.find((n) => n.pitch === key.pitch);
    if (found) {
      setSelectedNote(found);
    }
  };

  const stopMetronome = () => {
    if (metronomeIntervalId) clearInterval(metronomeIntervalId);
    setIsMetronomeActive(false);
    setMetronomeIntervalId(null);
    setMetronomeBeat(0);
  };

  const startMetronome = (targetBpm: number) => {
    if (metronomeIntervalId) clearInterval(metronomeIntervalId);
    setIsMetronomeActive(true);
    let beat = 1;
    setMetronomeBeat(1);
    soundEngine.playMetronomeClick(true);
    const intervalMs = (60 / targetBpm) * 1000;
    const id = window.setInterval(() => {
      beat = (beat % 4) + 1;
      setMetronomeBeat(beat);
      soundEngine.playMetronomeClick(beat === 1);
    }, intervalMs);
    setMetronomeIntervalId(id);
  };

  const toggleMetronome = () => {
    if (isMetronomeActive) {
      stopMetronome();
    } else {
      startMetronome(bpm);
    }
  };

  const selectedNoteDisplay = notationPreference === 'solfege' ? selectedNote.name : selectedNote.letter;
  const selectedNoteDesc = getNoteDescription(selectedNote, lang);

  return (
    <div className="flex flex-col h-full max-w-md mx-auto w-full p-4 justify-between gap-3 pb-8">
      <div>
        <div className="flex items-center justify-between mb-3 gap-2">
          <button
            onClick={() => {
              stopMetronome();
              onBack();
            }}
            className="px-3 py-1.5 rounded-xl game-btn game-btn-indigo text-xs font-extrabold flex items-center gap-1"
          >
            <ArrowLeft size={14} /> {isEn ? 'Map' : 'Harita'}
          </button>

          {/* Clef Switcher */}
          <div className="flex items-center gap-1 game-surface-dark p-1 rounded-2xl">
            <button
              onClick={() => {
                setClef('treble');
                setSelectedNote(TREBLE_NOTES[0]);
              }}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-xl transition-all ${
                clef === 'treble' ? 'game-btn game-btn-sky' : 'game-text-muted'
              }`}
            >
              {isEn ? 'Treble Clef' : 'Sol Anahtarı'}
            </button>
            <button
              onClick={() => {
                setClef('bass');
                setSelectedNote(BASS_NOTES[0]);
              }}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-xl transition-all ${
                clef === 'bass' ? 'game-btn game-btn-violet' : 'game-text-muted'
              }`}
            >
              {isEn ? 'Bass Clef' : 'Fa Anahtarı'}
            </button>
          </div>
        </div>

        {/* Stave Preview */}
        <div className="mb-3">
          <MusicStave
            clef={clef}
            note={selectedNote}
            duration="quarter"
            showNoteName={true}
            notationPreference={notationPreference}
            helperText={`${selectedNoteDisplay} (${selectedNote.pitch}) · ${selectedNoteDesc}`}
          />
        </div>

        {/* Note Selection Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto py-1.5 no-scrollbar">
          {notesList.map((n) => {
            const isSelected = selectedNote.id === n.id;
            return (
              <button
                key={n.id}
                onClick={() => handleSelectNote(n)}
                className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold shrink-0 transition-all ${
                  isSelected
                    ? 'game-btn game-btn-gold'
                    : isLight
                    ? 'bg-white text-indigo-900 border-2 border-indigo-200 border-b-4 border-b-indigo-300 tap-active'
                    : 'bg-[#221d4d] text-indigo-100 border-2 border-[#362e75] border-b-4 border-b-[#120e33] tap-active'
                }`}
              >
                <span>{notationPreference === 'solfege' ? n.name : n.letter}</span>
                <span className="text-[10px] ml-1 opacity-75">{n.octave}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Piano */}
      <div className="my-1">
        <PianoKeyboard
          activePitch={selectedNote.pitch}
          onKeyPress={handlePianoKeyPress}
          notationPreference={notationPreference}
        />
      </div>

      {/* Metronome Tool with Live LED Beat Indicators */}
      <div className="game-panel rounded-2xl p-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleMetronome}
            className={`w-11 h-11 rounded-2xl game-btn flex items-center justify-center ${
              isMetronomeActive ? 'game-btn-gold' : 'game-btn-emerald'
            }`}
          >
            {isMetronomeActive ? <Pause size={18} /> : <Play size={18} fill="currentColor" />}
          </button>
          <div>
            <div className="text-xs font-extrabold game-text-primary flex items-center gap-2">
              <span>{isEn ? 'Metronome' : 'Metronom'}</span>
              <span className="flex items-center gap-1">
                {[1, 2, 3, 4].map((b) => (
                  <span
                    key={b}
                    className={`w-2 h-2 rounded-full transition-transform ${
                      metronomeBeat === b
                        ? b === 1
                          ? 'bg-amber-400 scale-125'
                          : 'bg-sky-400 scale-125'
                        : isLight
                        ? 'bg-indigo-200'
                        : 'bg-indigo-900'
                    }`}
                  />
                ))}
              </span>
            </div>
            <div className="text-[11px] game-text-muted font-mono font-bold">{bpm} BPM · 4/4</div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {[60, 80, 100, 120].map((b) => (
            <button
              key={b}
              onClick={() => {
                setBpm(b);
                if (isMetronomeActive) {
                  startMetronome(b);
                }
              }}
              className={`px-2 py-1.5 rounded-xl text-[11px] font-mono font-extrabold transition ${
                bpm === b
                  ? 'game-btn game-btn-sky'
                  : isLight
                  ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'
                  : 'bg-[#171336] text-indigo-300 hover:text-white'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* Cute Interactive Cat Guide */}
      <CatGuideCompanion
        compact
        mood={isMetronomeActive ? 'excited' : 'happy'}
        message={
          isEn
            ? isMetronomeActive
              ? `Metronome is running at ${bpm} BPM! Play piano keys right in sync with the clicks!`
              : `Currently playing ${selectedNoteDisplay} (${selectedNote.pitch}): ${selectedNoteDesc}.`
            : isMetronomeActive
            ? `Metronom ${bpm} BPM ile çalıyor! Tıklara uyarak tuşlara basıp pratik yapabilirsin!`
            : `Şu an ${selectedNoteDisplay} (${selectedNote.pitch}) notasındasın: ${selectedNoteDesc}.`
        }
        extraTips={
          isEn
            ? [
                'Switch between Treble Clef and Bass Clef above to compare where notes live!',
                'Watch the note glide up and down the staff as you play the piano keys!',
                'Tap me anytime and I will meow to cheer you on!',
              ]
            : [
                'Üstten Sol Anahtarı ve Fa Anahtarı arasında geçiş yapıp notaların yerini kıyasla!',
                'Tuşlara basarken portede notanın nasıl hareket ettiğini izle!',
                'Bana her dokunduğunda sana moral vermek için miyavlarım!',
              ]
        }
      />
    </div>
  );
};
