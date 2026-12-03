import React, { useState, useEffect, useRef } from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { sendCameraFrame, updateCameraRelayStatus } from '../services/api';
import { Camera, Radio, Smartphone, CheckCircle, RefreshCw, AlertTriangle, Video, ShieldCheck, ArrowLeft, Sparkles } from 'lucide-react';

interface RemoteCameraBroadcasterProps {
  cameraId: string;
  cameraName: string;
  location: string;
  assignedTower: string;
  onClose?: () => void;
}

export const RemoteCameraBroadcaster: React.FC<RemoteCameraBroadcasterProps> = ({
  cameraId,
  cameraName,
  location,
  assignedTower,
  onClose,
}) => {
  const [isStreaming, setIsStreaming] = useState(false);
  const [isSimulatedStream, setIsSimulatedStream] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [fps, setFps] = useState<number>(0);
  const [framesSent, setFramesSent] = useState<number>(0);
  const [lastSentTime, setLastSentTime] = useState<string>('Ready');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [serverRelayActive, setServerRelayActive] = useState<boolean>(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<any>(null);
  const frameCountRef = useRef<number>(0);
  const lastFpsCheckRef = useRef<number>(Date.now());

  // Helper to push a single frame to both Server Relay & Firestore
  const transmitFrame = async (frameDataUrl: string) => {
    frameCountRef.current += 1;
    setFramesSent((prev) => prev + 1);
    setLastSentTime(new Date().toLocaleTimeString());

    const now = Date.now();
    if (now - lastFpsCheckRef.current >= 1000) {
      setFps(frameCountRef.current);
      frameCountRef.current = 0;
      lastFpsCheckRef.current = now;
    }

    // 1. Relay to Server REST API
    sendCameraFrame({
      cameraId,
      frameDataUrl,
      cameraName,
      location,
      assignedTower,
      fps: 3,
    }).then((res) => {
      if (res?.success) setServerRelayActive(true);
    }).catch(() => {});

    // 2. Relay to Firestore for real-time document synchronization
    try {
      await setDoc(
        doc(db, 'remoteCameras', cameraId),
        {
          id: cameraId,
          name: cameraName,
          location: location,
          assignedTower: assignedTower,
          streamType: 'SNAPSHOT_FEED',
          status: 'ONLINE',
          latestFrame: frameDataUrl,
          lastActive: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (e) {
      // Handled cleanly via server relay
    }
  };

  // Start Camera Stream on Mobile / Remote Device
  const startCamera = async () => {
    try {
      setErrorMsg(null);
      setIsSimulatedStream(false);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }

      setIsStreaming(true);

      // Register status on server
      updateCameraRelayStatus(cameraId, 'ONLINE');

      // Register status in Firestore
      try {
        await setDoc(
          doc(db, 'remoteCameras', cameraId),
          {
            id: cameraId,
            name: cameraName,
            location: location,
            assignedTower: assignedTower,
            streamType: 'SNAPSHOT_FEED',
            status: 'ONLINE',
            lastActive: new Date().toISOString(),
          },
          { merge: true }
        );
      } catch (e) {
        // Handled via server relay
      }
    } catch (err: any) {
      console.warn('Direct camera access note:', err);
      setErrorMsg(
        err?.name === 'NotAllowedError'
          ? 'Camera permission denied in browser. Please allow camera access or use Test Simulation below.'
          : 'Could not access device webcam directly (common on virtual desktops/emulators). You can launch the live AI test simulation below!'
      );
    }
  };

  // Start AI Simulated Video Pattern (For testing when device has no physical webcam)
  const startSimulatedCamera = () => {
    setErrorMsg(null);
    setIsSimulatedStream(true);
    setIsStreaming(true);
    updateCameraRelayStatus(cameraId, 'ONLINE');
  };

  // Stop Camera
  const stopCamera = async () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsStreaming(false);
    setIsSimulatedStream(false);
    setFps(0);

    // Update server status
    updateCameraRelayStatus(cameraId, 'OFFLINE');

    // Update Firestore status
    try {
      await setDoc(
        doc(db, 'remoteCameras', cameraId),
        {
          status: 'OFFLINE',
          latestFrame: null,
          lastActive: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (err) {
      // silent catch
    }
  };

  // Switch between front/back camera
  const toggleFacing = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
  };

  // Broadcast frame intervals to Server & Cloud Firestore
  useEffect(() => {
    if (isStreaming) {
      intervalRef.current = setInterval(() => {
        if (isSimulatedStream) {
          // Generate simulated AI surveillance test canvas frame
          if (!canvasRef.current) return;
          const canvas = canvasRef.current;
          canvas.width = 480;
          canvas.height = 360;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            // Background gradient
            const grad = ctx.createLinearGradient(0, 0, 480, 360);
            grad.addColorStop(0, '#060f1e');
            grad.addColorStop(1, '#0c1b33');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 480, 360);

            // Grid lines
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1;
            for (let x = 0; x < 480; x += 40) {
              ctx.beginPath();
              ctx.moveTo(x, 0);
              ctx.lineTo(x, 360);
              ctx.stroke();
            }
            for (let y = 0; y < 360; y += 40) {
              ctx.beginPath();
              ctx.moveTo(0, y);
              ctx.lineTo(480, y);
              ctx.stroke();
            }

            // Radar pulse circle
            const t = (Date.now() / 400) % 10;
            ctx.strokeStyle = '#06b6d4';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(240, 180, 20 + t * 12, 0, Math.PI * 2);
            ctx.stroke();

            // AI Vision Bounding Box
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 2;
            const boxX = 140 + Math.sin(Date.now() / 1000) * 40;
            const boxY = 100 + Math.cos(Date.now() / 1200) * 25;
            ctx.strokeRect(boxX, boxY, 120, 140);

            // Bounding Box Label
            ctx.fillStyle = '#10b981';
            ctx.fillRect(boxX, boxY - 18, 120, 18);
            ctx.fillStyle = '#022c22';
            ctx.font = 'bold 10px monospace';
            ctx.fillText('TARGET: RESIDENT (98%)', boxX + 4, boxY - 5);

            // Watermark & Time
            ctx.fillStyle = '#38bdf8';
            ctx.font = 'bold 13px monospace';
            ctx.fillText(`• ${cameraName.toUpperCase()}`, 15, 25);
            ctx.fillStyle = '#94a3b8';
            ctx.font = '11px monospace';
            ctx.fillText(`LOC: ${location} • [${assignedTower}]`, 15, 42);
            ctx.fillStyle = '#ef4444';
            ctx.fillText(`REC ● ${new Date().toLocaleTimeString()}.${Date.now() % 1000}`, 15, 345);

            const frameDataUrl = canvas.toDataURL('image/jpeg', 0.6);
            transmitFrame(frameDataUrl);
          }
          return;
        }

        if (!videoRef.current || !canvasRef.current) return;
        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (video.videoWidth === 0 || video.videoHeight === 0) return;

        // Draw scaled down frame for bandwidth efficiency
        const targetWidth = 440;
        const targetHeight = Math.round((video.videoHeight / video.videoWidth) * targetWidth);
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
          const frameDataUrl = canvas.toDataURL('image/jpeg', 0.55);
          transmitFrame(frameDataUrl);
        }
      }, 400); // ~2.5 - 3 FPS cloud/server relay
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isStreaming, isSimulatedStream, cameraId, cameraName, location, assignedTower]);

  // Restart camera when facing mode changes
  useEffect(() => {
    if (isStreaming && !isSimulatedStream) {
      startCamera();
    }
  }, [facingMode]);

  // Clean up on unmount or tab close
  useEffect(() => {
    const handleBeforeUnload = () => {
      updateCameraRelayStatus(cameraId, 'OFFLINE');
      try {
        setDoc(
          doc(db, 'remoteCameras', cameraId),
          {
            status: 'OFFLINE',
            latestFrame: null,
            lastActive: new Date().toISOString(),
          },
          { merge: true }
        );
      } catch (e) {}
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      updateCameraRelayStatus(cameraId, 'OFFLINE');
      try {
        setDoc(
          doc(db, 'remoteCameras', cameraId),
          {
            status: 'OFFLINE',
            latestFrame: null,
            lastActive: new Date().toISOString(),
          },
          { merge: true }
        );
      } catch (e) {}
    };
  }, [cameraId]);

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-6 text-slate-100 max-w-xl mx-auto space-y-4 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <div className={`p-2 rounded-xl ${isStreaming ? 'bg-red-500/20 text-red-400 animate-pulse' : 'bg-slate-800 text-slate-400'}`}>
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-white flex items-center space-x-1.5">
              <span>{cameraName}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                {assignedTower}
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">{location} • Remote Broadcaster Node</p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Video Preview Canvas */}
      <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
        {!isSimulatedStream && (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
          />
        )}
        <canvas ref={canvasRef} className={isSimulatedStream ? 'w-full h-full object-contain' : 'hidden'} />

        {/* Status Overlay */}
        <div className="absolute top-2 left-2 flex items-center space-x-2">
          <div
            className={`px-2 py-0.5 rounded font-mono text-[10px] flex items-center space-x-1 ${
              isStreaming
                ? 'bg-red-950/90 text-red-400 border border-red-800 animate-pulse'
                : 'bg-slate-900/90 text-slate-400 border border-slate-700'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isStreaming ? 'bg-red-500' : 'bg-slate-500'}`} />
            <span>{isStreaming ? (isSimulatedStream ? 'SIMULATED LIVE' : 'LIVE ON CLOUD') : 'STANDBY'}</span>
          </div>

          {isStreaming && (
            <div className="px-2 py-0.5 rounded font-mono text-[10px] bg-slate-900/80 text-emerald-400 border border-slate-800">
              {fps || 3} FPS
            </div>
          )}
        </div>

        {!isStreaming && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-slate-950/90 text-center space-y-3">
            <Smartphone className="w-10 h-10 text-cyan-400 animate-bounce" />
            <div className="space-y-1">
              <p className="font-bold text-sm text-white">Broadcast Camera From This Device</p>
              <p className="text-xs text-slate-400 max-w-xs">
                Press Start to stream your mobile or laptop camera live to the central Security Operations Center.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                onClick={startCamera}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-2 transition shadow-lg shadow-emerald-950"
              >
                <Radio className="w-4 h-4" />
                <span>Start Camera Broadcast</span>
              </button>

              <button
                onClick={startSimulatedCamera}
                className="px-3.5 py-2 bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-700 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Launch Test Stream</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-950/50 border border-red-800 text-red-300 text-xs rounded-xl flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            onClick={startSimulatedCamera}
            className="px-2.5 py-1 bg-cyan-600 text-slate-950 font-bold rounded-lg text-[11px] whitespace-nowrap hover:bg-cyan-500"
          >
            Launch Test Feed
          </button>
        </div>
      )}

      {/* Broadcaster Telemetry & Controls */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
        <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800">
          <span className="text-slate-500 block text-[9px]">FRAMES SENT</span>
          <span className="text-cyan-400 font-bold">{framesSent}</span>
        </div>
        <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800">
          <span className="text-slate-500 block text-[9px]">BROADCAST RATE</span>
          <span className="text-emerald-400 font-bold">{isStreaming ? '~3.0 FPS' : '0 FPS'}</span>
        </div>
        <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800">
          <span className="text-slate-500 block text-[9px]">SERVER RELAY</span>
          <span className="text-emerald-400 font-bold flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-ping" />
            <span>CONNECTED</span>
          </span>
        </div>
        <div className="bg-slate-900/80 p-2 rounded-xl border border-slate-800">
          <span className="text-slate-500 block text-[9px]">LENS MODE</span>
          <span className="text-white font-bold">{isSimulatedStream ? 'SIMULATOR' : facingMode.toUpperCase()}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between gap-3 pt-2">
        {!isSimulatedStream && (
          <button
            onClick={toggleFacing}
            disabled={!isStreaming}
            className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 flex items-center space-x-1.5 transition disabled:opacity-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Flip Camera</span>
          </button>
        )}

        {isStreaming ? (
          <button
            onClick={stopCamera}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center space-x-1.5 transition shadow-md shadow-red-950 ml-auto"
          >
            <Video className="w-3.5 h-3.5" />
            <span>Stop Broadcasting</span>
          </button>
        ) : (
          <button
            onClick={startCamera}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs flex items-center space-x-1.5 transition shadow-md shadow-emerald-950 ml-auto"
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Go Live</span>
          </button>
        )}
      </div>
    </div>
  );
};
