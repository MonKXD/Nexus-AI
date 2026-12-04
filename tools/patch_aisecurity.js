import fs from 'fs';
let code = fs.readFileSync('src/components/modules/AISecurity.tsx', 'utf8');

// Replace import
code = code.replace("import React, { useState } from 'react';", "import React, { useState, useEffect, useRef } from 'react';");

// Inject inside AISecurity
let injectControls = `
  const [subTab, setSubTab] = useState<'VISITORS' | 'CAMERAS' | 'FACE_AI' | 'PASS_GEN'>('VISITORS');

  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    if (subTab === 'CAMERAS' && cameraActive) {
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(s => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
        })
        .catch(err => console.error("Camera error:", err));
    }
    
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [subTab, cameraActive]);
`;

code = code.replace("const [subTab, setSubTab] = useState<'VISITORS' | 'CAMERAS' | 'FACE_AI' | 'PASS_GEN'>('VISITORS');", injectControls);

// Now find the Cam 1 section and replace it with a real video
let cam1Match = code.match(/\{\/\* Cam 1 \*\/\}[\s\S]+?\{\/\* Cam 2 \*\/\}/)[0];

let replaceCam1 = `
          {/* Cam 1 - Live Device Camera */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden space-y-2 p-3">
            <div className="relative aspect-video bg-slate-950 rounded-xl overflow-hidden flex items-center justify-center border border-slate-800">
              <div className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded bg-red-950/90 text-red-400 border border-red-800 font-mono text-[10px] flex items-center space-x-1 animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                <span>REC • GATE CAM 01 (LIVE)</span>
              </div>
              
              {!cameraActive ? (
                <div className="flex flex-col items-center space-y-2">
                  <Camera className="w-8 h-8 text-slate-700" />
                  <button 
                    onClick={() => setCameraActive(true)}
                    className="px-3 py-1 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded text-xs font-bold hover:bg-emerald-600/40 transition"
                  >
                    Activate Camera
                  </button>
                </div>
              ) : (
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  className="w-full h-full object-cover" 
                />
              )}

              <div className="absolute bottom-2 right-2 text-[10px] font-mono text-slate-500 bg-slate-900/50 px-1 rounded z-10">
                Face Detection Node Active
              </div>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-white">Main Entrance & Lane 1</span>
              <span className="text-emerald-400 font-mono text-[11px]">LIVE STREAM</span>
            </div>
          </div>

          {/* Cam 2 */}`;

code = code.replace(cam1Match, replaceCam1);

fs.writeFileSync('src/components/modules/AISecurity.tsx', code);
