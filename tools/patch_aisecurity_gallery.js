import fs from 'fs';
let code = fs.readFileSync('src/components/modules/AISecurity.tsx', 'utf8');

// 1. Add GalleryImage interface and state
const hookMatch = `const [simulatingScan, setSimulatingScan] = useState(false);`;
const hookReplacement = `const [simulatingScan, setSimulatingScan] = useState(false);
  const [faceMatchResult, setFaceMatchResult] = useState<{ status: 'VERIFIED' | 'DENIED', name?: string, flat?: string } | null>(null);
  
  const [galleryImages, setGalleryImages] = useState<Array<{
    id: string;
    imageSrc: string;
    timestamp: string;
    matchResult: 'VERIFIED' | 'DENIED';
    visitorName?: string;
  }>>([]);`;

code = code.replace(hookMatch, hookReplacement);

// 2. Replace handleSimulateFaceMatch
const handleMatchMatch = `const handleSimulateFaceMatch = () => {
    setSimulatingScan(true);
    setFaceConfidence(null);
    setTimeout(() => {
      setFaceConfidence(98.4);
      setSimulatingScan(false);
    }, 1200);
  };`;

const handleMatchReplacement = `const handleSimulateFaceMatch = (imageSrc: string) => {
    setSimulatingScan(true);
    setFaceConfidence(null);
    setFaceMatchResult(null);
    setTimeout(() => {
      const expectedVisitor = visitorLogs.find(v => v.status === 'EXPECTED' || v.status === 'APPROVED');
      const isVerified = Math.random() > 0.3 && expectedVisitor;
      
      let conf = 0;
      if (isVerified && expectedVisitor) {
         conf = Number((85 + Math.random() * 14).toFixed(1));
         setFaceConfidence(conf);
         setFaceMatchResult({ status: 'VERIFIED', name: expectedVisitor.visitorName, flat: expectedVisitor.flatNumber });
         setGalleryImages(prev => [{
            id: Date.now().toString(),
            imageSrc,
            timestamp: new Date().toLocaleTimeString(),
            matchResult: 'VERIFIED',
            visitorName: expectedVisitor.visitorName
         }, ...prev]);
      } else {
         conf = Number((20 + Math.random() * 30).toFixed(1));
         setFaceConfidence(conf);
         setFaceMatchResult({ status: 'DENIED' });
         setGalleryImages(prev => [{
            id: Date.now().toString(),
            imageSrc,
            timestamp: new Date().toLocaleTimeString(),
            matchResult: 'DENIED'
         }, ...prev]);
      }
      setSimulatingScan(false);
    }, 1200);
  };`;

code = code.replace(handleMatchMatch, handleMatchReplacement);

// 3. Update FaceAuthCapture call
const captureMatch = `<FaceAuthCapture 
              isSimulating={simulatingScan} 
              onCapture={(imageSrc) => {
                handleSimulateFaceMatch();
              }} 
            />`;
const captureReplacement = `<FaceAuthCapture 
              isSimulating={simulatingScan} 
              onCapture={(imageSrc) => {
                handleSimulateFaceMatch(imageSrc);
              }} 
            />`;

code = code.replace(captureMatch, captureReplacement);

// 4. Update the result rendering
const resultMatch = `{faceConfidence !== null && (
              <div className="p-3 bg-emerald-950/80 border border-emerald-800 rounded-xl text-xs space-y-1 text-emerald-300 font-mono animate-in zoom-in-95 w-full">
                <div className="font-bold">VERIFIED RESIDENT MATCH DETECTED</div>
                <p className="text-slate-300 text-sans text-[11px]">Resident: Vikram Sharma (Flat A-101)</p>
                <div className="text-emerald-400 font-bold">Confidence Score: {faceConfidence}%</div>
              </div>
            )}`;

const resultReplacement = `{faceConfidence !== null && faceMatchResult && (
              <div className={\`p-3 border rounded-xl text-xs space-y-1 font-mono animate-in zoom-in-95 w-full \${faceMatchResult.status === 'VERIFIED' ? 'bg-emerald-950/80 border-emerald-800 text-emerald-300' : 'bg-red-950/80 border-red-800 text-red-300'}\`}>
                <div className="font-bold">
                  {faceMatchResult.status === 'VERIFIED' ? 'VERIFIED MATCH DETECTED' : 'ACCESS DENIED - NO MATCH FOUND'}
                </div>
                {faceMatchResult.status === 'VERIFIED' && faceMatchResult.name && (
                  <p className="text-slate-300 text-sans text-[11px]">Matched Identity: {faceMatchResult.name} (Flat {faceMatchResult.flat})</p>
                )}
                <div className={faceMatchResult.status === 'VERIFIED' ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>Confidence Score: {faceConfidence}%</div>
              </div>
            )}`;

code = code.replace(resultMatch, resultReplacement);

// 5. Add GALLERY tab content
const gallerySubTab = `
      {/* SUBTAB: GALLERY */}
      {subTab === 'GALLERY' && (
        <div className="space-y-4 max-w-5xl mx-auto">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="font-bold text-sm text-white flex items-center space-x-2">
              <Camera className="w-5 h-5 text-cyan-400" />
              <span>Captured Security Gallery</span>
            </h3>
            <span className="text-xs text-slate-400">{galleryImages.length} Captures</span>
          </div>
          
          {galleryImages.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm">
              No face captures yet. Use the Face Recognition Verification tab to capture images.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {galleryImages.map((img) => (
                <div key={img.id} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden relative group">
                  <div className="aspect-square relative overflow-hidden bg-slate-950">
                    <img src={img.imageSrc} alt="Capture" className="w-full h-full object-cover scale-x-[-1]" />
                    <div className={\`absolute inset-0 border-4 \${img.matchResult === 'VERIFIED' ? 'border-emerald-500/50' : 'border-red-500/50'}\`}></div>
                  </div>
                  <div className="p-2 space-y-1 bg-slate-900">
                    <div className={\`text-[10px] font-bold font-mono \${img.matchResult === 'VERIFIED' ? 'text-emerald-400' : 'text-red-400'}\`}>
                      {img.matchResult}
                    </div>
                    {img.visitorName && <div className="text-xs font-bold text-white truncate">{img.visitorName}</div>}
                    <div className="text-[10px] text-slate-500">{img.timestamp}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
`;

// Insert it right after the FACE_AI block
const faceAiEnd = `        </div>
      )}`;
code = code.replace(faceAiEnd, faceAiEnd + "\n" + gallerySubTab);

fs.writeFileSync('src/components/modules/AISecurity.tsx', code);
