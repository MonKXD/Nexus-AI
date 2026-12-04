import fs from 'fs';
let code = fs.readFileSync('src/components/modules/AISecurity.tsx', 'utf8');

const oldFaceAiMatch = `{subTab === 'FACE_AI' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 max-w-2xl mx-auto space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center space-x-2">
            <UserCheck className="w-5 h-5 text-emerald-400" />
            <span>AI Face Matching & Resident Verification Engine</span>
          </h3>

          <div className="p-6 bg-slate-950 rounded-xl border border-slate-800 flex flex-col items-center space-y-4 text-center">
            <div className="relative w-32 h-32 rounded-full border-2 border-dashed border-emerald-500/60 flex items-center justify-center bg-slate-900 overflow-hidden shadow-xl">
              <Camera className="w-10 h-10 text-emerald-400 animate-pulse" />
            </div>

            <p className="text-xs text-slate-400 max-w-sm">
              Simulate high-accuracy facial feature vector extraction against registered resident database.
            </p>

            <button
              id="btn-scan-face-ai"
              onClick={handleSimulateFaceMatch}
              disabled={simulatingScan}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-2 transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>{simulatingScan ? 'Extracting Embeddings...' : 'Simulate Camera Face Scan'}</span>
            </button>

            {faceConfidence !== null && (
              <div className="p-3 bg-emerald-950/80 border border-emerald-800 rounded-xl text-xs space-y-1 text-emerald-300 font-mono animate-in zoom-in-95">
                <div className="font-bold">VERIFIED RESIDENT MATCH DETECTED</div>
                <p className="text-slate-300 text-sans text-[11px]">Resident: Vikram Sharma (Flat A-101)</p>
                <div className="text-emerald-400 font-bold">Confidence Score: {faceConfidence}%</div>
              </div>
            )}
          </div>
        </div>
      )}`;

const newFaceAiMatch = `{subTab === 'FACE_AI' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 max-w-2xl mx-auto space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center space-x-2">
            <UserCheck className="w-5 h-5 text-emerald-400" />
            <span>AI Face Matching & Resident Verification Engine</span>
          </h3>

          <div className="p-6 bg-slate-950 rounded-xl border border-slate-800 flex flex-col items-center space-y-4 text-center">
            {!cameraActive ? (
              <div className="relative w-32 h-32 rounded-full border-2 border-dashed border-emerald-500/60 flex items-center justify-center bg-slate-900 overflow-hidden shadow-xl mb-2">
                <Camera className="w-10 h-10 text-emerald-400 animate-pulse" />
              </div>
            ) : (
              <div className="relative w-48 h-48 rounded-full border-4 border-emerald-500/60 overflow-hidden shadow-[0_0_20px_rgba(16,185,129,0.3)] mb-2">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  className="w-full h-full object-cover scale-x-[-1]" 
                />
                <div className="absolute inset-0 border-[4px] border-emerald-400/50 rounded-full animate-pulse" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 20%, 0 20%)' }}></div>
              </div>
            )}

            <p className="text-xs text-slate-400 max-w-sm">
              Use live device camera to perform high-accuracy facial feature vector extraction against registered resident database.
            </p>
            
            {!cameraActive ? (
              <button
                onClick={() => setCameraActive(true)}
                className="px-4 py-2 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded text-xs font-bold hover:bg-emerald-600/40 transition flex items-center space-x-2"
              >
                <Camera className="w-4 h-4" />
                <span>Activate Camera</span>
              </button>
            ) : (
              <button
                id="btn-scan-face-ai"
                onClick={handleSimulateFaceMatch}
                disabled={simulatingScan}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-2 transition"
              >
                <Sparkles className="w-4 h-4" />
                <span>{simulatingScan ? 'Extracting Embeddings...' : 'Capture & Verify Match'}</span>
              </button>
            )}

            {faceConfidence !== null && (
              <div className="p-3 bg-emerald-950/80 border border-emerald-800 rounded-xl text-xs space-y-1 text-emerald-300 font-mono animate-in zoom-in-95 w-full">
                <div className="font-bold">VERIFIED RESIDENT MATCH DETECTED</div>
                <p className="text-slate-300 text-sans text-[11px]">Resident: Vikram Sharma (Flat A-101)</p>
                <div className="text-emerald-400 font-bold">Confidence Score: {faceConfidence}%</div>
              </div>
            )}
          </div>
        </div>
      )}`;

if (code.includes(oldFaceAiMatch)) {
  code = code.replace(oldFaceAiMatch, newFaceAiMatch);
  
  // also fix hook
  code = code.replace(
    /if \(subTab === 'CAMERAS' && cameraActive\) \{/,
    "if ((subTab === 'CAMERAS' || subTab === 'FACE_AI') && cameraActive) {"
  );
  fs.writeFileSync('src/components/modules/AISecurity.tsx', code);
  console.log("Replaced successfully!");
} else {
  console.log("Could not find the block to replace");
}
