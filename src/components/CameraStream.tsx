import React, { useState, useEffect, useRef } from 'react';
import { RemoteCameraStream, IPCameraConfig } from '../types';
import {
  Camera,
  Radio,
  Maximize2,
  Minimize2,
  RefreshCw,
  Sliders,
  ShieldCheck,
  AlertTriangle,
  Activity,
  Wifi,
  WifiOff,
  QrCode,
  ExternalLink,
  Layers,
  Sparkles
} from 'lucide-react';

interface CameraStreamProps {
  streamConfig: RemoteCameraStream;
  localVideoRef?: React.RefObject<HTMLVideoElement | null>;
  isLocalFeed?: boolean;
  isLocalActive?: boolean;
  onActivateLocal?: () => void;
  onOpenPairModal?: () => void;
  onUpdateConfig?: (updated: Partial<RemoteCameraStream>) => void;
  onSelectFullscreen?: (cam: RemoteCameraStream) => void;
  onSaveSnapshot?: (imageSrc: string, cameraName: string, tower: string) => void;
  isFullscreen?: boolean;
}

export const CameraStream: React.FC<CameraStreamProps> = ({
  streamConfig,
  localVideoRef,
  isLocalFeed = false,
  isLocalActive = false,
  onActivateLocal,
  onOpenPairModal,
  onUpdateConfig,
  onSelectFullscreen,
  onSaveSnapshot,
  isFullscreen = false,
}) => {
  const [streamError, setStreamError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCapturingSnapshot, setIsCapturingSnapshot] = useState(false);
  const [snapshotSavedNotice, setSnapshotSavedNotice] = useState(false);
  const [motionDetected, setMotionDetected] = useState(false);
  const [simulatedFps, setSimulatedFps] = useState(streamConfig.fps || 25);
  const [showConfigDrawer, setShowConfigDrawer] = useState(false);
  const [endpointInput, setEndpointInput] = useState(streamConfig.ipEndpoint || streamConfig.streamUrl || '');
  const [protocolInput, setProtocolInput] = useState(streamConfig.protocol || 'HTTP_MJPEG');

  // Simulated AI Motion Detection / LPR Box Generator
  const [aiBoundingBoxes, setAiBoundingBoxes] = useState<Array<{
    id: string;
    label: string;
    score: number;
    top: number;
    left: number;
    width: number;
    height: number;
    color: string;
  }>>([]);

  // Periodic simulated visual AI telemetry on active streams
  useEffect(() => {
    const isFeedRunning = isLocalFeed ? isLocalActive : (streamConfig.status === 'ONLINE' || Boolean(streamConfig.streamUrl));
    if (!isFeedRunning) {
      setAiBoundingBoxes([]);
      return;
    }

    const interval = setInterval(() => {
      // Randomly simulate bounding box detections for cars, persons, and license plates
      const hasDetection = Math.random() > 0.45;
      if (hasDetection) {
        setMotionDetected(true);
        const types = [
          { label: 'RESIDENT_VEHICLE', color: '#10b981' },
          { label: 'PEDESTRIAN_VERIFIED', color: '#06b6d4' },
          { label: 'LPR_DETECTED: MH-12-NB-4421', color: '#f59e0b' },
          { label: 'FACE_ID_MATCH', color: '#38bdf8' },
        ];
        const selected = types[Math.floor(Math.random() * types.length)];
        setAiBoundingBoxes([
          {
            id: Date.now().toString(),
            label: selected.label,
            score: Math.round(88 + Math.random() * 11),
            top: 25 + Math.floor(Math.random() * 35),
            left: 20 + Math.floor(Math.random() * 45),
            width: 35,
            height: 40,
            color: selected.color,
          },
        ]);
        setTimeout(() => setMotionDetected(false), 2000);
      } else {
        setAiBoundingBoxes([]);
      }
    }, 4500);

    return () => clearInterval(interval);
  }, [isLocalFeed, isLocalActive, streamConfig.status, streamConfig.streamUrl]);

  const handleRefreshStream = () => {
    setIsRefreshing(true);
    setStreamError(false);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  };

  const handleCaptureSnapshot = () => {
    if (!onSaveSnapshot) return;
    setIsCapturingSnapshot(true);

    try {
      if (isLocalFeed && localVideoRef?.current) {
        const video = localVideoRef.current;
        const canvas = document.createElement('canvas');
        const targetWidth = Math.min(video.videoWidth || 640, 640);
        const targetHeight = Math.min(video.videoHeight || 360, 360);
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          onSaveSnapshot(dataUrl, streamConfig.name, streamConfig.assignedTower);
          setSnapshotSavedNotice(true);
          setTimeout(() => setSnapshotSavedNotice(false), 2500);
        }
      } else if (streamConfig.latestFrame) {
        onSaveSnapshot(streamConfig.latestFrame, streamConfig.name, streamConfig.assignedTower);
        setSnapshotSavedNotice(true);
        setTimeout(() => setSnapshotSavedNotice(false), 2500);
      } else if (streamConfig.streamUrl) {
        // Create an image snapshot capture
        const img = document.createElement('img');
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = Math.min(img.naturalWidth || 640, 640);
          canvas.height = Math.min(img.naturalHeight || 360, 360);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
            onSaveSnapshot(dataUrl, streamConfig.name, streamConfig.assignedTower);
            setSnapshotSavedNotice(true);
            setTimeout(() => setSnapshotSavedNotice(false), 2500);
          }
        };
        img.onerror = () => {
          // Fallback to storing stream endpoint reference
          onSaveSnapshot(streamConfig.streamUrl!, streamConfig.name, streamConfig.assignedTower);
          setSnapshotSavedNotice(true);
          setTimeout(() => setSnapshotSavedNotice(false), 2500);
        };
        img.src = streamConfig.streamUrl;
      }
    } catch (err) {
      console.warn('Snapshot capture notice:', err);
    } finally {
      setIsCapturingSnapshot(false);
    }
  };

  const handleSaveEndpoint = (e: React.FormEvent) => {
    e.preventDefault();
    if (onUpdateConfig) {
      onUpdateConfig({
        ipEndpoint: endpointInput,
        streamUrl: endpointInput,
        protocol: protocolInput,
        status: 'ONLINE',
      });
    }
    setShowConfigDrawer(false);
  };

  const isOnline = isLocalFeed
    ? isLocalActive
    : streamConfig.status === 'ONLINE' && (Boolean(streamConfig.latestFrame) || (Boolean(streamConfig.streamUrl) && !streamError));

  // Tower Badge Styling
  const towerBadgeColors: Record<string, string> = {
    TOWER_A: 'bg-emerald-950/90 text-emerald-400 border-emerald-800',
    TOWER_B: 'bg-cyan-950/90 text-cyan-400 border-cyan-800',
    TOWER_C: 'bg-amber-950/90 text-amber-400 border-amber-800',
    CLUBHOUSE: 'bg-purple-950/90 text-purple-400 border-purple-800',
    GATE: 'bg-blue-950/90 text-blue-400 border-blue-800',
    PARKING: 'bg-rose-950/90 text-rose-400 border-rose-800',
    PERIMETER: 'bg-orange-950/90 text-orange-400 border-orange-800',
  };

  return (
    <div
      className={`group bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 shadow-xl ${
        motionDetected ? 'ring-2 ring-amber-500/60' : 'hover:border-slate-700'
      } ${isFullscreen ? 'h-full w-full' : ''}`}
    >
      {/* Stream Video Canvas Box */}
      <div className="relative aspect-video bg-[#040810] overflow-hidden flex items-center justify-center border-b border-slate-800/80">
        
        {/* Top Badges Overlay */}
        <div className="absolute top-2.5 left-2.5 z-20 flex items-center space-x-1.5">
          <div
            className={`px-2 py-0.5 rounded-lg font-mono text-[10px] font-bold flex items-center space-x-1 backdrop-blur-md ${
              isOnline
                ? 'bg-red-950/80 text-red-400 border border-red-800/80 animate-pulse'
                : 'bg-slate-900/80 text-slate-400 border border-slate-700'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-red-500' : 'bg-slate-500'}`} />
            <span>{isOnline ? 'LIVE FEED' : 'OFFLINE'}</span>
          </div>

          <div
            className={`px-2 py-0.5 rounded-lg font-mono text-[10px] font-bold border backdrop-blur-md ${
              towerBadgeColors[streamConfig.assignedTower] || 'bg-slate-800 text-slate-300 border-slate-700'
            }`}
          >
            {String(streamConfig.assignedTower || 'TOWER').replace(/_/g, ' ')}
          </div>

          {motionDetected && (
            <div className="px-2 py-0.5 rounded-lg font-mono text-[10px] font-bold bg-amber-500 text-slate-950 animate-bounce flex items-center space-x-1">
              <Activity className="w-3 h-3" />
              <span>MOTION AI</span>
            </div>
          )}
        </div>

        {/* Top Right Actions */}
        <div className="absolute top-2.5 right-2.5 z-20 flex items-center space-x-1.5 opacity-90 group-hover:opacity-100 transition">
          {onSaveSnapshot && (
            <button
              onClick={handleCaptureSnapshot}
              disabled={isCapturingSnapshot || !isOnline}
              title="Capture and Save Snapshot to Security Gallery"
              className={`p-1.5 rounded-lg text-slate-300 hover:text-white border backdrop-blur-md transition ${
                snapshotSavedNotice
                  ? 'bg-emerald-600 text-white border-emerald-400 animate-pulse'
                  : 'bg-slate-900/80 hover:bg-slate-800 border-slate-700'
              }`}
            >
              <Camera className={`w-3.5 h-3.5 ${isCapturingSnapshot ? 'animate-spin text-cyan-400' : ''}`} />
            </button>
          )}

          <button
            onClick={handleRefreshStream}
            title="Refresh Stream Connection"
            className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 backdrop-blur-md transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-cyan-400' : ''}`} />
          </button>

          <button
            onClick={() => setShowConfigDrawer(!showConfigDrawer)}
            title="Configure IP Camera Endpoint"
            className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 backdrop-blur-md transition"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>

          {onSelectFullscreen && (
            <button
              onClick={() => onSelectFullscreen(streamConfig)}
              title={isFullscreen ? 'Exit Fullscreen' : 'Expand Stream Fullscreen'}
              className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 backdrop-blur-md transition"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {/* Snapshot Saved Toast on Video Feed */}
        {snapshotSavedNotice && (
          <div className="absolute top-12 right-2.5 z-30 px-2.5 py-1 rounded-lg bg-emerald-950/95 text-emerald-300 border border-emerald-500 font-mono text-[10px] flex items-center space-x-1.5 shadow-xl animate-in fade-in slide-in-from-top-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span>Saved to Gallery!</span>
          </div>
        )}

        {/* Video Surface Rendering based on Stream Type */}
        {isLocalFeed ? (
          // 1. Current Device Local WebRTC/MediaStream
          isLocalActive && localVideoRef ? (
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center space-y-2 p-4 text-center z-10">
              <Camera className="w-8 h-8 text-slate-700" />
              <p className="text-[11px] text-slate-400">Current Device Video Feed</p>
              {onActivateLocal && (
                <button
                  onClick={onActivateLocal}
                  className="px-3 py-1.5 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold hover:bg-emerald-600/40 transition flex items-center space-x-1.5 shadow-md"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Start Camera</span>
                </button>
              )}
            </div>
          )
        ) : streamConfig.status === 'ONLINE' && streamConfig.latestFrame ? (
          // 2. Real-Time Remote Device / Mobile Cloud Stream (Active)
          <img
            src={streamConfig.latestFrame}
            alt={streamConfig.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : streamConfig.status === 'ONLINE' && streamConfig.streamUrl && !streamError ? (
          // 3. Direct IP Camera Endpoint (MJPEG / Live Stream / HLS)
          <img
            src={streamConfig.streamUrl}
            alt={streamConfig.name}
            onError={() => setStreamError(true)}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          // 4. Standby / Disconnected / Pair Screen
          <div className="flex flex-col items-center space-y-2.5 p-4 text-center z-10 max-w-xs">
            <Radio className="w-8 h-8 text-cyan-500/70 animate-pulse" />
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-white">{streamConfig.name}</p>
              <p className="text-[10px] text-slate-400">
                {streamConfig.status === 'OFFLINE'
                  ? 'Camera disconnected • Ready for pairing'
                  : streamConfig.ipEndpoint || 'No live remote stream attached'}
              </p>
            </div>

            <div className="flex items-center space-x-2 pt-1">
              {onOpenPairModal && (
                <button
                  onClick={onOpenPairModal}
                  className="px-3 py-1.5 bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-bold hover:bg-cyan-600/40 transition flex items-center space-x-1"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Pair Phone</span>
                </button>
              )}

              <button
                onClick={() => setShowConfigDrawer(true)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-medium transition"
              >
                IP Endpoint
              </button>
            </div>
          </div>
        )}

        {/* AI Vector Bounding Boxes & LPR Overlay */}
        {isOnline && aiBoundingBoxes.map((box, idx) => (
          <div
            key={box.id ? `bbox-${box.id}-${idx}` : `bbox-idx-${idx}`}
            style={{
              top: `${box.top}%`,
              left: `${box.left}%`,
              width: `${box.width}%`,
              height: `${box.height}%`,
              borderColor: box.color,
            }}
            className="absolute border-2 rounded-lg pointer-events-none z-10 animate-in fade-in zoom-in-95"
          >
            <div
              style={{ backgroundColor: box.color }}
              className="absolute -top-5 left-0 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold text-slate-950 truncate max-w-full shadow"
            >
              {box.label} ({box.score}%)
            </div>
          </div>
        ))}

        {/* Bottom Status Bar on Feed */}
        <div className="absolute bottom-2 left-2 right-2 z-20 flex items-center justify-between pointer-events-none">
          <div className="text-[10px] font-mono text-slate-300 bg-slate-950/70 backdrop-blur-md px-2 py-0.5 rounded-lg border border-slate-800/80">
            {streamConfig.resolution || '1080p'} • {simulatedFps} FPS • {streamConfig.protocol || 'HTTP/WS'}
          </div>

          <div className="text-[10px] font-mono text-emerald-400 bg-slate-950/70 backdrop-blur-md px-2 py-0.5 rounded-lg border border-slate-800/80 flex items-center space-x-1">
            <Sparkles className="w-3 h-3 text-emerald-400" />
            <span>AI Node Active</span>
          </div>
        </div>

        {/* Quick IP Endpoint Configuration Drawer */}
        {showConfigDrawer && (
          <form
            onSubmit={handleSaveEndpoint}
            className="absolute inset-0 z-30 bg-[#090f1d]/95 p-4 flex flex-col justify-between text-xs space-y-3 animate-in fade-in"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-white flex items-center space-x-1.5">
                  <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Configure IP Camera Stream</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowConfigDrawer(false)}
                  className="text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-mono text-slate-400 block">IP Stream URL / MJPEG Endpoint</label>
                <input
                  type="text"
                  placeholder="http://192.168.1.120:8080/video or https://..."
                  value={endpointInput}
                  onChange={(e) => setEndpointInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] uppercase font-mono text-slate-400 block">Protocol</label>
                  <select
                    value={protocolInput}
                    onChange={(e: any) => setProtocolInput(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-1.5 text-xs text-slate-200 focus:outline-none font-mono"
                  >
                    <option value="HTTP_MJPEG">HTTP MJPEG</option>
                    <option value="RTSP_OVER_WS">RTSP over WS</option>
                    <option value="HLS">HLS (.m3u8)</option>
                    <option value="SNAPSHOT_POLL">Snapshot Polling</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono text-slate-400 block">FPS Limit</label>
                  <select
                    value={simulatedFps}
                    onChange={(e) => setSimulatedFps(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2 py-1.5 text-xs text-slate-200 focus:outline-none font-mono"
                  >
                    <option value={15}>15 FPS (Eco)</option>
                    <option value={25}>25 FPS (Standard)</option>
                    <option value={30}>30 FPS (Smooth)</option>
                    <option value={60}>60 FPS (Ultra)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setShowConfigDrawer(false)}
                className="px-3 py-1.5 bg-slate-800 text-slate-300 rounded-xl text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold rounded-xl text-xs"
              >
                Save & Connect
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Stream Info Footer */}
      <div className="p-3 bg-slate-900/90 flex items-center justify-between text-xs">
        <div className="space-y-0.5">
          <div className="font-bold text-white truncate max-w-[200px]" title={streamConfig.name}>
            {streamConfig.name}
          </div>
          <div className="text-[11px] text-slate-400 truncate max-w-[200px]" title={streamConfig.location}>
            {streamConfig.location}
          </div>
        </div>

        <div className="flex items-center space-x-2 text-right">
          {streamConfig.streamType === 'SNAPSHOT_FEED' && onOpenPairModal && (
            <button
              onClick={onOpenPairModal}
              className="text-[11px] text-cyan-400 hover:text-cyan-300 font-mono underline"
            >
              Pair Phone
            </button>
          )}

          <div
            className={`font-mono text-[11px] font-bold ${
              isOnline ? 'text-emerald-400' : 'text-slate-500'
            }`}
          >
            {isOnline ? 'STREAMING' : 'OFFLINE'}
          </div>
        </div>
      </div>
    </div>
  );
};
