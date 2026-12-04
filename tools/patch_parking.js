import fs from 'fs';
let code = fs.readFileSync('src/components/modules/AISecurity.tsx', 'utf8');

code = code.replace(
  "const [subTab, setSubTab] = useState<'VISITORS' | 'CAMERAS' | 'FACE_AI' | 'PASS_GEN' | 'GALLERY'>('VISITORS');",
  "const [subTab, setSubTab] = useState<'VISITORS' | 'CAMERAS' | 'FACE_AI' | 'PASS_GEN' | 'GALLERY' | 'PARKING'>('VISITORS');"
);

// Add icon import
code = code.replace(
  "import {",
  "import {\n  Car,"
);

const galleryTabButtonMatch = `<button
          id="tab-security-gallery"
          onClick={() => setSubTab('GALLERY')}
          className={\`px-3 py-1.5 rounded-lg transition \${
            subTab === 'GALLERY' ? 'bg-emerald-600 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
          }\`}
        >
          Security Gallery
        </button>`;
        
const newTabs = `<button
          id="tab-security-gallery"
          onClick={() => setSubTab('GALLERY')}
          className={\`px-3 py-1.5 rounded-lg transition \${
            subTab === 'GALLERY' ? 'bg-emerald-600 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
          }\`}
        >
          Security Gallery
        </button>
        <button
          id="tab-security-parking"
          onClick={() => setSubTab('PARKING')}
          className={\`px-3 py-1.5 rounded-lg transition \${
            subTab === 'PARKING' ? 'bg-emerald-600 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
          }\`}
        >
          Visitor Parking
        </button>`;

code = code.replace(galleryTabButtonMatch, newTabs);

const parkingSubTab = `
      {/* SUBTAB: PARKING */}
      {subTab === 'PARKING' && (
        <div className="space-y-4 max-w-5xl mx-auto">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 className="font-bold text-sm text-white flex items-center space-x-2">
              <Car className="w-5 h-5 text-amber-400" />
              <span>Visitor Parking Grid</span>
            </h3>
            <span className="text-xs text-slate-400">Basement Level -1</span>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 15 }).map((_, i) => {
               const spotNum = \`V-\${101 + i}\`;
               const assignedVisitor = visitorLogs.find(v => (v.status === 'EXPECTED' || v.status === 'CHECKED_IN') && v.vehicleNumber && ((i % 5) === (v.vehicleNumber.length % 5))); // pseudo-random deterministic assignment
               return (
                 <div key={spotNum} className={\`p-4 rounded-xl border-2 flex flex-col items-center justify-center space-y-2 \${assignedVisitor ? 'bg-amber-950/20 border-amber-800/50' : 'bg-slate-900 border-slate-800/50 hover:bg-slate-800'}\`}>
                    <div className={\`font-mono text-sm font-bold \${assignedVisitor ? 'text-amber-400' : 'text-slate-500'}\`}>
                      {spotNum}
                    </div>
                    {assignedVisitor ? (
                      <div className="text-center space-y-1">
                        <Car className="w-8 h-8 text-amber-500 mx-auto" />
                        <div className="text-[10px] font-bold text-white truncate w-24" title={assignedVisitor.visitorName}>{assignedVisitor.visitorName}</div>
                        <div className="text-[9px] font-mono text-amber-200 bg-amber-950 px-1 py-0.5 rounded border border-amber-900">{assignedVisitor.vehicleNumber}</div>
                        <div className="text-[9px] text-slate-400">Flat {assignedVisitor.flatNumber}</div>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                         <span className="text-xs text-slate-600 font-medium">AVAILABLE</span>
                      </div>
                    )}
                 </div>
               )
            })}
          </div>
        </div>
      )}
`;

const galleryEndMatch = `          )}
        </div>
      )}`;

code = code.replace(galleryEndMatch, galleryEndMatch + "\n" + parkingSubTab);

fs.writeFileSync('src/components/modules/AISecurity.tsx', code);
