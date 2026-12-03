import React, { useRef, useState, useEffect } from 'react';
import { Camera, ScanFace, RotateCcw, AlertTriangle, Sparkles, UserCheck } from 'lucide-react';

interface FaceAuthCaptureProps {
  onCapture: (imageSrc: string) => void;
  isSimulating?: boolean;
}

const SAMPLE_DEMO_FACES = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400',
];

export const FaceAuthCapture: React.FC<FaceAuthCaptureProps> = ({ onCapture, isSimulating }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    if (cameraActive && !capturedImage) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setPermissionDenied(true);
        return;
      }

      navigator.mediaDevices
        .getUserMedia({ video: true })
        .then((s) => {
          stream = s;
          setPermissionDenied(false);
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
        })
        .catch((err) => {
          // Graceful fallback for permission denied or iframe sandbox constraints
          console.warn('Live camera permission note:', err?.message || err);
          setPermissionDenied(true);
        });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraActive, capturedImage]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      setCapturing(true);

      setTimeout(() => {
        const video = videoRef.current!;
        const canvas = canvasRef.current!;

        const targetWidth = Math.min(video.videoWidth || 480, 480);
        const targetHeight = Math.min(video.videoHeight || 480, 480);

        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.translate(targetWidth, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(video, 0, 0, targetWidth, targetHeight);

          const imgData = canvas.toDataURL('image/jpeg', 0.85);
          setCapturedImage(imgData);
          setCapturing(false);
          onCapture(imgData);
        }
      }, 300);
    }
  };

  const handleUseDemoFace = (sampleIndex = 0) => {
    const sample = SAMPLE_DEMO_FACES[sampleIndex % SAMPLE_DEMO_FACES.length];
    setCapturedImage(sample);
    setPermissionDenied(false);
    onCapture(sample);
  };

  const resetCamera = () => {
    setCapturedImage(null);
    setPermissionDenied(false);
  };

  if (!cameraActive) {
    return (
      <div className="flex flex-col items-center space-y-4">
        <div className="relative w-32 h-32 rounded-full border-2 border-dashed border-emerald-500/60 flex items-center justify-center bg-slate-900 overflow-hidden shadow-xl mb-2">
          <Camera className="w-10 h-10 text-emerald-400 animate-pulse" />
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-2">
          <button
            onClick={() => {
              setPermissionDenied(false);
              setCameraActive(true);
            }}
            className="px-4 py-2 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold hover:bg-emerald-600/40 transition flex items-center space-x-2"
          >
            <Camera className="w-4 h-4" />
            <span>Activate Webcam</span>
          </button>
          <button
            onClick={() => {
              setCameraActive(true);
              handleUseDemoFace(0);
            }}
            className="px-3.5 py-2 bg-cyan-950 text-cyan-300 border border-cyan-700/50 rounded-xl text-xs font-semibold hover:bg-cyan-900/60 transition flex items-center space-x-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Simulated Face Pass</span>
          </button>
        </div>
      </div>
    );
  }

  if (permissionDenied) {
    return (
      <div className="flex flex-col items-center space-y-3 w-full max-w-sm text-center bg-slate-900/90 border border-amber-500/30 p-4 rounded-2xl">
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-400">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-slate-200">Camera Access Protected / Denied</h4>
          <p className="text-[11px] text-slate-400 mt-1">
            Browser camera permission was not granted or running in sandbox mode. You can instantly use AI Face Recognition simulation samples below:
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {SAMPLE_DEMO_FACES.map((faceUrl, idx) => (
            <button
              key={idx}
              onClick={() => handleUseDemoFace(idx)}
              className="relative group rounded-xl overflow-hidden border border-slate-700 hover:border-emerald-500 transition focus:outline-none ring-2 ring-transparent hover:ring-emerald-500/40"
              title={`Demo Resident Profile ${idx + 1}`}
            >
              <img src={faceUrl} alt={`Sample ${idx + 1}`} className="w-12 h-12 object-cover" />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent flex items-center justify-center text-[10px] text-white font-mono opacity-0 group-hover:opacity-100 transition">
                <UserCheck className="w-4 h-4 text-emerald-400" />
              </div>
            </button>
          ))}
        </div>
        <button
          onClick={() => {
            setPermissionDenied(false);
            setCameraActive(false);
          }}
          className="text-[10px] text-slate-400 hover:text-slate-200 underline mt-2"
        >
          Cancel & Retry Webcam
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-4 w-full">
      <div className="relative w-48 h-48 rounded-full border-4 border-emerald-500/60 overflow-hidden shadow-[0_0_20px_rgba(16,185,129,0.3)] mb-2">
        {capturedImage ? (
          <img src={capturedImage} alt="Captured Face" className="w-full h-full object-cover scale-x-[-1]" />
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]"
            />
            {/* Visual overlay for scanning */}
            <div
              className="absolute inset-0 border-[4px] border-emerald-400/50 rounded-full animate-pulse"
              style={{ clipPath: 'polygon(0 0, 100% 0, 100% 20%, 0 20%)' }}
            ></div>

            {/* Target reticle */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <ScanFace className="w-24 h-24 text-emerald-400/40" />
            </div>

            {/* Flash effect */}
            {capturing && (
              <div className="absolute inset-0 bg-white/80 animate-in fade-out duration-300 z-10"></div>
            )}
          </>
        )}
      </div>

      {/* Hidden canvas for image capture */}
      <canvas ref={canvasRef} className="hidden" />

      {!capturedImage ? (
        <button
          onClick={handleCapture}
          disabled={capturing || isSimulating}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-2 transition"
        >
          <ScanFace className="w-4 h-4" />
          <span>{capturing ? 'Capturing...' : 'Capture & Verify Match'}</span>
        </button>
      ) : (
        <button
          onClick={resetCamera}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs flex items-center space-x-2 transition"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Retake Photo</span>
        </button>
      )}
    </div>
  );
};
