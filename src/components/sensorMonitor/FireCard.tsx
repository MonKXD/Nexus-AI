import React, { useState } from 'react';
import { Flame, ShieldCheck, AlertOctagon, Volume2, VolumeX, Siren } from 'lucide-react';
import { audioAlert } from '../../utils/audioAlert';

interface FireCardProps {
  fireDetected: boolean | null | undefined;
  isMuted?: boolean;
  isTestingSiren?: boolean;
  onToggleMute?: () => void;
  onTestLoudAlarm?: () => void;
  isAssignedCategory?: boolean;
}

export const FireCard: React.FC<FireCardProps> = ({
  fireDetected,
  isMuted = false,
  isTestingSiren = false,
  onToggleMute,
  onTestLoudAlarm,
  isAssignedCategory = true,
}) => {
  const isAlarm = fireDetected === true;
  const isSafe = fireDetected === false;
  const isUnknown = fireDetected === null || fireDetected === undefined;

  const [volumeLevel, setVolumeLevel] = useState<number>(audioAlert.getVolume());

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setVolumeLevel(vol);
    audioAlert.setVolume(vol);
  };

  return (
    <section
      id="fire-status-card"
      aria-labelledby="fire-card-title"
      className={`relative overflow-hidden rounded-2xl border transition-all duration-300 ${
        isAlarm
          ? 'bg-rose-950/70 border-rose-500 shadow-xl shadow-rose-950/70 ring-4 ring-rose-500/50'
          : isSafe
          ? 'bg-slate-900/60 border-slate-800'
          : 'bg-slate-900/40 border-slate-800'
      }`}
    >
      {/* Alert top bar when alarm is active */}
      {isAlarm && (
        <div className="bg-rose-600 text-white text-xs font-black uppercase tracking-widest text-center py-2 px-3 flex items-center justify-center gap-2 animate-pulse shadow-md">
          <Flame className="h-4 w-4" />
          <span>CRITICAL HAZARD WARNING: LOUD BUZZER SOUNDING</span>
          <Flame className="h-4 w-4" />
        </div>
      )}

      <div className="p-5 sm:p-6 space-y-5">
        {/* Card Header */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`p-2 rounded-xl ${
                isAlarm
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse'
                  : 'bg-slate-800 text-amber-400 border border-slate-700'
              }`}
            >
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 id="fire-card-title" className="text-sm font-semibold tracking-wide uppercase text-slate-300">
                  Fire Safety Monitoring
                </h2>
                {isAssignedCategory ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 uppercase tracking-wider">
                    Real Sensor
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 uppercase tracking-wider">
                    Zeroed (Safe)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">Flame detection sensor status & emergency buzzer alert</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Loud Buzzer Test Button inside card */}
            {onTestLoudAlarm && (
              <button
                id="fire-card-test-sound-btn"
                onClick={onTestLoudAlarm}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  isTestingSiren
                    ? 'bg-rose-600 border-rose-500 text-white animate-pulse'
                    : 'bg-slate-800/90 hover:bg-slate-700 border-slate-700 text-amber-300'
                }`}
                title="Play loud emergency buzzer test"
              >
                <Siren className="h-3.5 w-3.5" />
                <span>{isTestingSiren ? 'Playing Buzzer...' : 'Test Buzzer'}</span>
              </button>
            )}

            <span
              id="fire-status-pill"
              className={`px-3 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase inline-flex items-center gap-1.5 ${
                isAlarm
                  ? 'bg-rose-500 text-white animate-bounce shadow-lg shadow-rose-500/50'
                  : isSafe
                  ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {isAlarm ? (
                <>
                  <AlertOctagon className="h-3.5 w-3.5" />
                  FIRE DETECTED
                </>
              ) : isSafe ? (
                <>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  SAFE
                </>
              ) : (
                '--'
              )}
            </span>
          </div>
        </div>

        {/* Big visual reading display */}
        <div
          id="fire-status-banner"
          className={`p-5 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-4 transition-all ${
            isAlarm
              ? 'bg-rose-900/40 border-rose-500/80 text-rose-100 shadow-inner'
              : isSafe
              ? 'bg-slate-950/50 border-slate-800/80 text-slate-100'
              : 'bg-slate-950/30 border-slate-800 text-slate-400'
          }`}
        >
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div
              className={`h-14 w-14 rounded-2xl flex items-center justify-center shrink-0 ${
                isAlarm
                  ? 'bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-500/50'
                  : isSafe
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {isAlarm ? (
                <Flame className="h-8 w-8 animate-bounce" />
              ) : (
                <ShieldCheck className="h-8 w-8" />
              )}
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400 font-medium">Status Verdict</p>
              <p
                id="fire-detected-reading"
                className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                  isAlarm ? 'text-rose-400 animate-pulse' : isSafe ? 'text-emerald-400' : 'text-slate-400'
                }`}
              >
                {isAlarm ? 'FIRE DETECTED' : isSafe ? 'SAFE' : '--'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-2 text-xs font-mono text-slate-400 sm:border-l sm:border-slate-800 sm:pl-4">
            <div className="flex items-center gap-2">
              <span className="text-slate-500 text-[11px] font-sans">Raw Sensor Output:</span>
              <strong className="text-slate-300 font-mono">
                fireDetected: {isUnknown ? '--' : String(fireDetected)}
              </strong>
            </div>

            {/* Siren State Display */}
            {isAlarm && (
              <div className="flex items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-rose-500/30 text-rose-200 border border-rose-500/50">
                  <Volume2 className="h-3 w-3 animate-pulse text-rose-400" />
                  BUZZER ACTIVE
                </span>
                {onToggleMute && (
                  <button
                    onClick={onToggleMute}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors font-sans cursor-pointer"
                  >
                    {isMuted ? <Volume2 className="h-3 w-3 text-emerald-400" /> : <VolumeX className="h-3 w-3 text-rose-400" />}
                    <span>{isMuted ? 'Unmute' : 'Silence'}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Audio Buzzer Status & Volume Boost Controls */}
        <div className="bg-slate-950/60 rounded-xl p-4 border border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Volume2 className="h-4 w-4 text-amber-400" />
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wide">
                Emergency Alert Sound:
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-amber-300 font-mono font-semibold">
                Custom Electronic Buzzer
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Loud industrial alarm buzzer sounds automatically at high volume when fire is detected.
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            {/* Volume Boost Control */}
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs">
              <Volume2 className="h-3.5 w-3.5 text-slate-400" />
              <span className="text-[11px] text-slate-400">Volume:</span>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={volumeLevel}
                onChange={handleVolumeChange}
                className="w-20 h-1.5 accent-amber-400 bg-slate-700 rounded cursor-pointer"
                title={`Volume: ${Math.round(volumeLevel * 100)}%`}
              />
              <span className="text-[11px] font-mono font-bold text-amber-300 min-w-[36px]">
                {Math.round(volumeLevel * 100)}%
              </span>
            </div>

            {/* Test Buzzer Button */}
            {onTestLoudAlarm && (
              <button
                onClick={onTestLoudAlarm}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer shrink-0"
                title="Test loud electronic buzzer"
              >
                <Siren className="h-3.5 w-3.5 text-amber-400" />
                <span>{isTestingSiren ? 'Testing...' : 'Test Buzzer'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
