import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { apiUrl } from '../../platform/apiBase';
import { ref, onValue, off } from 'firebase/database';
import { rtdb, sensorRtdb, ESP32_DEVICE_PATH, SENSOR_RTDB_URL } from '../../lib/firebase';
import {
  ESP32SensorData,
  ConnectionStatus,
  normalizeESP32Data,
  FLATS_SENSOR_CONFIG,
  FlatSensorInfo,
  buildFlatMappedTelemetry,
} from '../../types/sensorReadings';
import { FlatSelector } from './FlatSelector';
import { FlatPanel } from './FlatPanel';
import { audioAlert } from '../../utils/audioAlert';
import { formatTime } from '../../utils/sensorFormat';
import {
  Cpu,
  Wifi,
  WifiOff,
  RefreshCw,
  Volume2,
  VolumeX,
  Siren,
  AlertTriangle,
  Radio,
  Flame,
  Droplets,
  Gauge,
  Zap,
  ExternalLink,
} from 'lucide-react';

interface NexusSensorDashboardProps {
  onBackToOverview?: () => void;
}

export const NexusSensorDashboard: React.FC<NexusSensorDashboardProps> = () => {
  const [sensorData, setSensorData] = useState<ESP32SensorData | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('connecting');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [updateCount, setUpdateCount] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Active flat selection ('all' displays all 4 flats vertically, or individual flat id e.g. 'flat-101')
  const [selectedFlatId, setSelectedFlatId] = useState<string>('all');
  // Display Mode: 'FOUR_FLAT_MAPPING' (exact assigned mapping) vs 'COMBINED_ALL_SENSORS' (full live feed across all cards)
  const [displayMode, setDisplayMode] = useState<'FOUR_FLAT_MAPPING' | 'COMBINED_ALL_SENSORS'>('FOUR_FLAT_MAPPING');

  // Audio system state
  const [isAudioUnlocked, setIsAudioUnlocked] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isTestingSiren, setIsTestingSiren] = useState<boolean>(false);

  // Audio unlock helper
  const unlockAudio = useCallback(() => {
    const unlocked = audioAlert.unlockAudio();
    setIsAudioUnlocked(true);
    return unlocked;
  }, []);

  const handleTestLoudAlarm = useCallback(() => {
    unlockAudio();
    setIsTestingSiren(true);
    audioAlert.playTestSiren(() => {
      setIsTestingSiren(false);
    });
  }, [unlockAudio]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      audioAlert.setMuted(next);
      return next;
    });
  }, []);

  // Global one-time interaction listener to unlock Web Audio context
  useEffect(() => {
    const handleFirstInteraction = () => {
      unlockAudio();
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };

    window.addEventListener('click', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);
    window.addEventListener('touchstart', handleFirstInteraction);

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
      audioAlert.stopFireSiren();
    };
  }, [unlockAudio]);

  // Keep ref to latest fire status
  const fireDetectedRef = useRef<boolean | null>(null);

  // Direct REST fetch helper for zero-latency, cross-platform reliable reading
  const fetchDirectTelemetry = useCallback(async () => {
    try {
      const res = await fetch('https://test123-b1f7d-default-rtdb.firebaseio.com/devices/ESP32-001.json');
      if (res.ok) {
        const raw = await res.json();
        if (raw) {
          const val = normalizeESP32Data(raw);
          if (val) {
            setSensorData(val);
            setLastUpdated(new Date());
            setUpdateCount((prev) => prev + 1);
            setConnectionStatus('connected');
            setErrorMessage(null);
            if (val.fireDetected) {
              audioAlert.startFireSiren();
            } else {
              audioAlert.stopFireSiren();
            }
            return;
          }
        }
      }
    } catch (e) {
      console.warn('Direct RTDB fetch attempt, trying proxy:', e);
    }

    // Secondary fallback via local server proxy
    try {
      const proxyRes = await fetch(apiUrl('/api/sensor/rtdb'));
      if (proxyRes.ok) {
        const body = await proxyRes.json();
        if (body?.success && body?.data) {
          const val = normalizeESP32Data(body.data);
          if (val) {
            setSensorData(val);
            setLastUpdated(new Date());
            setUpdateCount((prev) => prev + 1);
            setConnectionStatus('connected');
            setErrorMessage(null);
          }
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    // 1. Trigger instant fetch on mount
    fetchDirectTelemetry();

    // 2. Poll every 2.5 seconds to guarantee fresh data even if WebSockets are throttled
    const pollInterval = setInterval(fetchDirectTelemetry, 2500);

    const targetDb = sensorRtdb || rtdb;
    let unsubscribeConnected: (() => void) | undefined;
    let unsubscribeRoot: (() => void) | undefined;
    let unsubscribeDevice: (() => void) | undefined;
    let connectedRef: any;
    let rootRef: any;
    let deviceRef: any;

    if (targetDb) {
      try {
        connectedRef = ref(targetDb, '.info/connected');
        unsubscribeConnected = onValue(
          connectedRef,
          (snap) => {
            const isConnected = snap.val() === true;
            if (isConnected) setConnectionStatus('connected');
          },
          (error) => {
            console.warn('Firebase RTDB connection state warning:', error);
          }
        );

        rootRef = ref(targetDb, '/');
        unsubscribeRoot = onValue(
          rootRef,
          (snapshot) => {
            const raw = snapshot.val() as Record<string, unknown> | null;
            if (raw) {
              const val = normalizeESP32Data(raw);
              if (val) {
                setSensorData(val);
                setLastUpdated(new Date());
                setUpdateCount((prev) => prev + 1);
                setConnectionStatus('connected');
                setErrorMessage(null);
                if (val.fireDetected) {
                  audioAlert.startFireSiren();
                } else {
                  audioAlert.stopFireSiren();
                }
              }
            }
          },
          (error) => {
            console.warn('Firebase root onValue warning:', error);
          }
        );

        deviceRef = ref(targetDb, ESP32_DEVICE_PATH);
        unsubscribeDevice = onValue(
          deviceRef,
          (snapshot) => {
            const raw = snapshot.val() as Record<string, unknown> | null;
            if (raw) {
              const val = normalizeESP32Data(raw);
              if (val) {
                setSensorData(val);
                setLastUpdated(new Date());
                setUpdateCount((prev) => prev + 1);
                setConnectionStatus('connected');
                setErrorMessage(null);
                if (val.fireDetected) {
                  audioAlert.startFireSiren();
                } else {
                  audioAlert.stopFireSiren();
                }
              }
            }
          },
          (error) => {
            console.warn('Firebase device onValue warning:', error);
          }
        );
      } catch (err) {
        console.warn('Firebase WebSocket setup error:', err);
      }
    }

    return () => {
      clearInterval(pollInterval);
      if (connectedRef) off(connectedRef);
      if (rootRef) off(rootRef);
      if (deviceRef) off(deviceRef);
      if (unsubscribeConnected) unsubscribeConnected();
      if (unsubscribeRoot) unsubscribeRoot();
      if (unsubscribeDevice) unsubscribeDevice();
      audioAlert.stopFireSiren();
    };
  }, [fetchDirectTelemetry]);

  // Pre-generate mapped telemetry for all 4 flats according to the exact specification
  const getFlatData = useCallback(
    (flat: FlatSensorInfo): ESP32SensorData | null => {
      if (displayMode === 'COMBINED_ALL_SENSORS') {
        // Return full live hardware values on all flats
        return sensorData;
      }
      return buildFlatMappedTelemetry(flat.id, sensorData);
    },
    [sensorData, displayMode]
  );

  const deviceId = sensorData?.deviceId || 'ESP32-001';
  const isLive = connectionStatus === 'connected' && sensorData !== null;

  // Flats to render based on selection
  const displayedFlats = useMemo(() => {
    if (selectedFlatId === 'all') {
      return FLATS_SENSOR_CONFIG;
    }
    return FLATS_SENSOR_CONFIG.filter((flat) => flat.id === selectedFlatId);
  }, [selectedFlatId]);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Device Bar & Controls */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 backdrop-blur shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Left: Branding & Device Info */}
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 shadow-inner">
              <Cpu className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-lg font-bold tracking-tight text-white">
                  Nexus Readings • 4-Flat Sensor Monitor
                </h2>
                <span
                  id="device-id-badge"
                  className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono font-medium bg-slate-800 text-cyan-300 border border-slate-700"
                >
                  {deviceId}
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-semibold uppercase tracking-wider flex items-center gap-1">
                  <Radio className="h-3 w-3 animate-pulse text-emerald-400" />
                  Realtime Database
                </span>
                <a
                  href="https://console.firebase.google.com/u/0/project/test123-b1f7d/database/test123-b1f7d-default-rtdb/data/~2F"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 border border-indigo-500/40 font-medium transition-colors cursor-pointer"
                  title="Open test123-b1f7d Realtime Database console"
                >
                  <ExternalLink className="h-3 w-3 text-indigo-400" />
                  <span>Firebase Console (~2F)</span>
                </a>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Database: <span className="font-mono text-cyan-400">test123-b1f7d-default-rtdb</span> • Node:{' '}
                <span className="font-mono text-slate-300">/devices/{deviceId}</span> (Root <span className="font-mono text-indigo-300">/</span>)
              </p>
            </div>
          </div>

          {/* Right: Real-time status indicators & Audio Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
            {/* Audio Unlock / Test Alert Button */}
            {!isAudioUnlocked ? (
              <button
                id="unlock-audio-btn"
                onClick={unlockAudio}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-medium transition-colors animate-pulse cursor-pointer"
                title="Click to enable audio playback in browser"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Enable Sound</span>
              </button>
            ) : (
              <button
                id="test-loud-alarm-btn"
                onClick={handleTestLoudAlarm}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                  isTestingSiren
                    ? 'bg-rose-600 border-rose-500 text-white animate-pulse'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                }`}
                title="Test loud electronic buzzer output on laptop speakers"
              >
                <Siren className="h-3.5 w-3.5 text-amber-400" />
                <span>{isTestingSiren ? 'TESTING BUZZER...' : 'Test Buzzer'}</span>
              </button>
            )}

            {/* Master Sound Mute/Unmute */}
            <button
              id="toggle-mute-btn"
              onClick={handleToggleMute}
              className={`p-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                isMuted
                  ? 'bg-rose-950/40 border-rose-500/40 text-rose-300'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
              title={isMuted ? 'Audio Muted • Click to unmute' : 'Audio Active • Click to mute all sound'}
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-emerald-400" />}
            </button>

            {/* Live Stream Pulse Badge */}
            <div
              id="live-status-indicator"
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                isLive
                  ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <span className="relative flex h-2 w-2">
                {isLive && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                )}
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    isLive ? 'bg-emerald-400' : 'bg-slate-500'
                  }`}
                ></span>
              </span>
              <span className="font-semibold tracking-wider uppercase text-[11px]">
                {isLive ? 'LIVE' : 'IDLE'}
              </span>
            </div>

            {/* Connection Status Badge */}
            <div
              id="connection-status-badge"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${
                connectionStatus === 'connected'
                  ? 'bg-slate-900/90 border-slate-700 text-slate-200'
                  : connectionStatus === 'connecting'
                  ? 'bg-amber-950/40 border-amber-500/40 text-amber-300'
                  : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
              }`}
            >
              {connectionStatus === 'connected' ? (
                <Wifi className="h-3.5 w-3.5 text-emerald-400" />
              ) : connectionStatus === 'connecting' ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-amber-400" />
              ) : (
                <WifiOff className="h-3.5 w-3.5 text-rose-400" />
              )}
              <span className="capitalize hidden sm:inline">
                {connectionStatus === 'connected'
                  ? 'Connected'
                  : connectionStatus === 'connecting'
                  ? 'Connecting...'
                  : 'Disconnected'}
              </span>
            </div>

            {/* Last Updated Timestamp */}
            <div
              id="last-update-time"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs font-mono text-slate-300"
              title="Last payload timestamp received from Firebase"
            >
              <span className="text-slate-500 text-[11px] font-sans">Updated:</span>
              <span className="font-medium text-slate-200">{formatTime(lastUpdated)}</span>
              {updateCount > 0 && (
                <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">
                  #{updateCount}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Audio Enable Notification Banner if browser blocked autoplay */}
        {!isAudioUnlocked && (
          <div
            id="audio-permission-banner"
            onClick={unlockAudio}
            className="mt-3 cursor-pointer bg-gradient-to-r from-amber-950/80 via-amber-900/60 to-slate-900 border border-amber-500/40 rounded-xl px-4 py-2.5 text-center text-xs text-amber-200 flex items-center justify-center gap-2 hover:bg-amber-900/80 transition-colors"
          >
            <Volume2 className="h-4 w-4 text-amber-400 animate-bounce" />
            <span className="font-medium">
              <strong>Click anywhere or click here to enable Laptop Audio Output.</strong> Emergency buzzer alerts will play loud and clear.
            </span>
            <span className="ml-2 px-2 py-0.5 rounded bg-amber-500/30 text-amber-300 text-[11px] font-semibold border border-amber-400/40">
              Enable Loud Sound
            </span>
          </div>
        )}
      </div>

      {/* Error notification if connection failed */}
      {errorMessage && (
        <div
          id="error-banner"
          className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/50 text-rose-200 flex items-start gap-3"
        >
          <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-rose-100">Firebase Realtime Database Notice</h3>
            <p className="text-xs text-rose-300/90 mt-0.5">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Initial Connecting State before first snapshot */}
      {!sensorData && connectionStatus === 'connecting' && (
        <div
          id="connecting-loader-card"
          className="p-8 rounded-2xl bg-slate-900/50 border border-slate-800 text-center flex flex-col items-center justify-center gap-3 py-16"
        >
          <RefreshCw className="h-8 w-8 text-cyan-400 animate-spin" />
          <h2 className="text-base font-semibold text-slate-200">
            Connecting to Firebase Realtime Database...
          </h2>
          <p className="text-xs text-slate-400 max-w-md font-mono">
            Listening for live updates on {SENSOR_RTDB_URL}/{ESP32_DEVICE_PATH}
          </p>
        </div>
      )}

      {/* Telemetry Display Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 p-2 sm:p-2.5 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-thin">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider pl-2 whitespace-nowrap">
            View Mode:
          </span>
          <button
            id="btn-mode-4-flat-split"
            onClick={() => setDisplayMode('FOUR_FLAT_MAPPING')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              displayMode === 'FOUR_FLAT_MAPPING'
                ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            4-Flat Distributed Mapping (Exact Specification)
          </button>
          <button
            id="btn-mode-combined-sensors"
            onClick={() => setDisplayMode('COMBINED_ALL_SENSORS')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              displayMode === 'COMBINED_ALL_SENSORS'
                ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Combined Live Stream (All Sensors On Node)
          </button>
        </div>

        <div className="flex items-center gap-2 pr-2">
          <button
            id="btn-manual-sync-rtdb"
            onClick={() => fetchDirectTelemetry()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 transition cursor-pointer shrink-0"
            title="Force refresh telemetry from test123-b1f7d-default-rtdb"
          >
            <RefreshCw className="h-3.5 w-3.5 text-cyan-400" />
            <span>Fetch Realtime DB</span>
          </button>
        </div>
      </div>

      {/* Flats Selector & Overview Bar */}
      <FlatSelector
        flats={FLATS_SENSOR_CONFIG}
        selectedFlatId={selectedFlatId}
        onSelectFlat={setSelectedFlatId}
        getFlatData={getFlatData}
      />

      {/* Flats Panels Container */}
      <div className="space-y-8">
        {displayedFlats.map((flat) => {
          const flatData = getFlatData(flat);
          return (
            <FlatPanel
              key={flat.id}
              flat={flat}
              data={flatData}
              databasePath={flat.id === 'flat-101' ? ESP32_DEVICE_PATH : undefined}
              isMuted={isMuted}
              isTestingSiren={isTestingSiren}
              onToggleMute={handleToggleMute}
              onTestLoudAlarm={handleTestLoudAlarm}
            />
          );
        })}
      </div>
    </div>
  );
};
