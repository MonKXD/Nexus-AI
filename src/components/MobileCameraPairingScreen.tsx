import React, { useState } from 'react';
import { Camera, Radio, ShieldCheck, Smartphone, CheckCircle, ArrowRight, Sparkles, AlertTriangle, KeyRound } from 'lucide-react';
import { verifyCameraPairPin } from '../services/api';
import { RemoteCameraBroadcaster } from './RemoteCameraBroadcaster';
import { getPublicAppOrigin } from '../utils/urlUtils';

const AVAILABLE_CAMERAS = [
  {
    id: 'cam-tower-a-gate',
    name: 'Tower A • Main Gate Lane 1',
    location: 'Tower A Master Entry Boom Barrier',
    tower: 'TOWER_A',
    pin: '101492',
    description: 'Main ingress boom barrier & ANPR recognition zone',
  },
  {
    id: 'cam-tower-b',
    name: 'Tower B • Ground Lobby',
    location: 'Tower B Main Lobby Entrance',
    tower: 'TOWER_B',
    pin: '202834',
    description: 'Ground lobby turnstiles & resident facial authentication',
  },
  {
    id: 'cam-tower-c',
    name: 'Tower C • Fire Escape Ramp',
    location: 'Tower C Emergency Exit Corridor',
    tower: 'TOWER_C',
    pin: '303715',
    description: 'Emergency corridor and rear perimeter zone',
  },
  {
    id: 'cam-clubhouse-lobby',
    name: 'Clubhouse • Grand Atrium',
    location: 'Central Clubhouse Level 1',
    tower: 'CLUBHOUSE',
    pin: '404629',
    description: 'Clubhouse reception, gym access & poolside',
  },
  {
    id: 'cam-basement-parking',
    name: 'Basement B1 • EV Grid',
    location: 'Underground Level -1 Sector B',
    tower: 'GATE',
    pin: '505183',
    description: 'EV charging points & guest parking bays',
  },
  {
    id: 'cam-perimeter-fence',
    name: 'North Perimeter Fence',
    location: 'North Boundary Wall Zone 3',
    tower: 'TOWER_A',
    pin: '606947',
    description: 'Perimeter optical tripwire & thermal boundary',
  },
];

interface MobileCameraPairingScreenProps {
  initialCamId?: string | null;
  initialCamName?: string | null;
  initialLocation?: string | null;
  initialTower?: string | null;
  onExit?: () => void;
}

export const MobileCameraPairingScreen: React.FC<MobileCameraPairingScreenProps> = ({
  initialCamId,
  initialCamName,
  initialLocation,
  initialTower,
  onExit,
}) => {
  const [selectedCam, setSelectedCam] = useState<{
    id: string;
    name: string;
    location: string;
    tower: string;
  } | null>(() => {
    if (initialCamId) {
      return {
        id: initialCamId,
        name: initialCamName || 'Remote Camera',
        location: initialLocation || 'Remote Node',
        tower: initialTower || 'TOWER_B',
      };
    }
    return null;
  });

  const [pinInput, setPinInput] = useState('');
  const [isVerifyingPin, setIsVerifyingPin] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  const handleVerifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim()) return;

    setIsVerifyingPin(true);
    setPinError(null);

    try {
      const clean = pinInput.replace(/\D/g, '');
      const localMatch = AVAILABLE_CAMERAS.find((c) => c.pin === clean);

      if (localMatch) {
        setSelectedCam({
          id: localMatch.id,
          name: localMatch.name,
          location: localMatch.location,
          tower: localMatch.tower,
        });
        setIsVerifyingPin(false);
        return;
      }

      // Try server verify
      const res = await verifyCameraPairPin(clean);
      if (res?.success && res.camera) {
        setSelectedCam({
          id: res.camera.id,
          name: res.camera.name,
          location: res.camera.location,
          tower: res.camera.assignedTower,
        });
      } else {
        setPinError(res?.error || 'Invalid 6-digit PIN. Please verify the code displayed on the main screen.');
      }
    } catch (err: any) {
      setPinError('Failed to verify PIN. Please try choosing a camera location below.');
    } finally {
      setIsVerifyingPin(false);
    }
  };

  if (selectedCam) {
    return (
      <div className="min-h-screen w-full bg-[#060a12] flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full">
          <RemoteCameraBroadcaster
            cameraId={selectedCam.id}
            cameraName={selectedCam.name}
            location={selectedCam.location}
            assignedTower={selectedCam.tower}
            onClose={() => setSelectedCam(null)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#060a12] text-slate-100 flex flex-col items-center justify-start p-4 sm:p-6 overflow-y-auto">
      <div className="max-w-md w-full space-y-6 my-auto py-4">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 mb-1">
            <Radio className="w-8 h-8 animate-pulse" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">AI Security Camera Device Pairing</h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Pair this mobile device or laptop camera to stream directly to Nexus Smart Community Security Operations.
          </p>
        </div>

        {/* Option 1: 6-Digit PIN Form */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center space-x-2">
            <KeyRound className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white">Enter 6-Digit Pairing PIN</h2>
          </div>

          <form onSubmit={handleVerifyPin} className="space-y-3">
            <div>
              <input
                type="text"
                pattern="[0-9]*"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 202834"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-center text-xl font-mono tracking-widest text-cyan-300 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
              />
              <p className="text-[10px] text-slate-500 text-center mt-1.5">
                The 6-digit PIN is displayed inside the &ldquo;Pair Device&rdquo; modal on the main dashboard.
              </p>
            </div>

            {pinError && (
              <div className="p-2.5 bg-red-950/60 border border-red-800 text-red-300 text-xs rounded-xl flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{pinError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={pinInput.length < 4 || isVerifyingPin}
              className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 transition shadow-lg shadow-cyan-950"
            >
              <span>{isVerifyingPin ? 'Verifying PIN...' : 'Pair & Start Camera'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Option 2: Direct 1-Tap Camera Selection */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Or Select Camera Node</span>
            <span className="text-[10px] text-cyan-400 font-mono">1-TAP CONNECT</span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {AVAILABLE_CAMERAS.map((cam) => (
              <button
                key={cam.id}
                onClick={() =>
                  setSelectedCam({
                    id: cam.id,
                    name: cam.name,
                    location: cam.location,
                    tower: cam.tower,
                  })
                }
                className="w-full p-3.5 rounded-xl bg-slate-900/70 hover:bg-slate-800/90 border border-slate-800 hover:border-cyan-500/50 text-left transition flex items-center justify-between group"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-white group-hover:text-cyan-300 transition">
                      {cam.name}
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                      PIN: {cam.pin}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{cam.location}</p>
                </div>

                <div className="p-2 rounded-lg bg-slate-800 group-hover:bg-cyan-500/20 text-slate-400 group-hover:text-cyan-300 transition">
                  <Camera className="w-4 h-4" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-2 text-center">
          <button
            onClick={() => {
              if (onExit) {
                onExit();
              } else {
                window.location.href = getPublicAppOrigin() + window.location.pathname;
              }
            }}
            className="text-xs text-slate-400 hover:text-white underline transition"
          >
            ← Return to Society Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
