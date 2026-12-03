import fs from 'fs';
let code = fs.readFileSync('src/components/Sidebar.tsx', 'utf8');

// replace React import
code = code.replace("import React from 'react';", "import React, { useState } from 'react';");

// add icons
code = code.replace(
  "  UserCheck\n} from 'lucide-react';",
  "  UserCheck,\n  ChevronLeft,\n  ChevronRight,\n  UserCircle,\n  ChevronDown\n} from 'lucide-react';"
);

// update props
code = code.replace(
  "  currentRole: UserRole;",
  "  currentRole: UserRole;\n  onRoleChange: (role: UserRole) => void;"
);
code = code.replace(
  "  currentRole,\n}) => {",
  "  currentRole,\n  onRoleChange,\n}) => {\n  const [isCollapsed, setIsCollapsed] = useState(false);\n  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);\n"
);

// add ROLES
const rolesDef = `  const ROLES: { role: UserRole; label: string; badgeColor: string }[] = [
    { role: 'SUPER_ADMIN', label: 'Super Administrator', badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
    { role: 'SOCIETY_ADMIN', label: 'Society Admin', badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' },
    { role: 'RESIDENT', label: 'Resident (Flat A-101)', badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
    { role: 'SECURITY_GUARD', label: 'Security Guard (Gate 1)', badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
    { role: 'FACILITY_MANAGER', label: 'Facility Manager', badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
    { role: 'ACCOUNTANT', label: 'Accountant', badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' },
    { role: 'MAINTENANCE_STAFF', label: 'Maintenance Tech', badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
    { role: 'VISITOR', label: 'Visitor Pass Mode', badgeColor: 'bg-slate-500/20 text-slate-300 border-slate-500/30' },
  ];
  const currentRoleObj = ROLES.find((r) => r.role === currentRole) || ROLES[1];
`;

code = code.replace(
  "  const allMenuItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string; allowedRoles?: UserRole[] }[] = [",
  rolesDef + "\n  const allMenuItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string; allowedRoles?: UserRole[] }[] = ["
);

// update UI
const uiOld = `  return (
    <aside id="sidebar-nav" className="w-64 bg-[#0a0f1a] border-r border-slate-800/80 flex flex-col justify-between select-none shrink-0 text-slate-300">
      <div className="py-4 space-y-1 px-3">
        <div className="px-3 pb-2 flex justify-between items-center text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold">
          <span>Navigation</span>
          <span className="text-emerald-400 text-[9px] lowercase font-sans font-bold px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-800/60">
            {currentRole.replace('_', ' ')}
          </span>
        </div>`;

const uiNew = `  return (
    <aside id="sidebar-nav" className={\`\${isCollapsed ? 'w-20' : 'w-64'} transition-all duration-300 bg-[#0a0f1a] border-r border-slate-800/80 flex flex-col justify-between select-none shrink-0 text-slate-300\`}>
      <div className="py-4 space-y-4 px-3 relative">
        {/* Collapse Toggle */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-6 bg-slate-800 border border-slate-700 text-slate-300 p-1 rounded-full hover:bg-slate-700 hover:text-white transition shadow-md z-10"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
        
        {/* User Profile Snippet */}
        <div className={\`flex items-center \${isCollapsed ? 'justify-center' : 'space-x-3'} bg-slate-900/50 p-2 rounded-xl border border-slate-800/50 relative\`}>
          <div className="bg-slate-800 p-1.5 rounded-lg text-emerald-400 shrink-0">
            <UserCircle className="w-6 h-6" />
          </div>
          {!isCollapsed && (
             <div className="flex-1 overflow-hidden">
               <div className="text-sm font-bold text-white truncate">Sahil Matta</div>
               <button 
                 onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                 className="flex items-center space-x-1 text-[10px] text-slate-400 hover:text-white transition w-full text-left"
               >
                 <span className="truncate">{currentRoleObj.label}</span>
                 <ChevronDown className="w-3 h-3 shrink-0" />
               </button>
             </div>
          )}
          {!isCollapsed && roleDropdownOpen && (
            <div className="absolute top-14 left-0 w-full bg-[#0e1726] border border-slate-700 rounded-xl shadow-2xl z-50 py-1 text-xs">
              {ROLES.map((r) => (
                <button
                  key={r.role}
                  onClick={() => {
                    onRoleChange(r.role);
                    setRoleDropdownOpen(false);
                  }}
                  className={\`w-full text-left px-3 py-1.5 hover:bg-slate-800 transition \${
                    currentRole === r.role ? 'bg-cyan-950/50 text-cyan-300 font-semibold' : 'text-slate-300'
                  }\`}
                >
                  <span className="truncate block">{r.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-1">
          <div className={\`px-2 pb-2 flex \${isCollapsed ? 'justify-center' : 'justify-between'} items-center text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold\`}>
            {!isCollapsed && <span>Navigation</span>}
          </div>`;
          
code = code.replace(uiOld, uiNew);

// update nav buttons
const buttonOld = `<button
              key={item.id}
              id={\`nav-tab-\${item.id.toLowerCase()}\`}
              onClick={() => onTabChange(item.id)}
              className={\`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition \${
                isActive
                  ? 'bg-slate-800/90 text-white font-semibold border-l-2 border-cyan-400 shadow-sm shadow-cyan-950/40'
                  : 'hover:bg-slate-900/80 hover:text-slate-100 text-slate-400'
              }\`}
            >
              <div className="flex items-center space-x-2.5">
                {item.icon}
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={\`text-[9px] font-mono px-1.5 py-0.5 rounded \${
                    item.badge === '3D Live'
                      ? 'bg-cyan-950 text-cyan-300 border border-cyan-800/60'
                      : item.badge === 'Leak Alert'
                      ? 'bg-red-950 text-red-400 border border-red-800/60 animate-pulse'
                      : item.badge === 'Live Role'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                      : 'bg-orange-950 text-orange-300 border border-orange-800/60'
                  }\`}
                >
                  {item.badge}
                </span>
              )}
            </button>`;

const buttonNew = `<button
              key={item.id}
              id={\`nav-tab-\${item.id.toLowerCase()}\`}
              onClick={() => onTabChange(item.id)}
              title={isCollapsed ? item.label : undefined}
              className={\`w-full flex items-center \${isCollapsed ? 'justify-center' : 'justify-between'} px-3 py-2.5 rounded-lg text-xs font-medium transition \${
                isActive
                  ? 'bg-slate-800/90 text-white font-semibold border-l-2 border-cyan-400 shadow-sm shadow-cyan-950/40'
                  : 'hover:bg-slate-900/80 hover:text-slate-100 text-slate-400'
              }\`}
            >
              <div className="flex items-center space-x-2.5">
                {item.icon}
                {!isCollapsed && <span>{item.label}</span>}
              </div>
              {!isCollapsed && item.badge && (
                <span
                  className={\`text-[9px] font-mono px-1.5 py-0.5 rounded \${
                    item.badge === '3D Live'
                      ? 'bg-cyan-950 text-cyan-300 border border-cyan-800/60'
                      : item.badge === 'Leak Alert'
                      ? 'bg-red-950 text-red-400 border border-red-800/60 animate-pulse'
                      : item.badge === 'Live Role'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                      : 'bg-orange-950 text-orange-300 border border-orange-800/60'
                  }\`}
                >
                  {item.badge}
                </span>
              )}
            </button>`;
            
code = code.replace(buttonOld, buttonNew);

// update footer
const footerOld = `{/* Footer System Diagnostics Card */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/60 m-2 rounded-xl text-[11px] space-y-2">
        <div className="flex items-center justify-between font-mono text-slate-400">
          <span>AI Health Score</span>
          <span className="text-emerald-400 font-bold">98.4%</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5">
          <div className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-1.5 rounded-full w-[98.4%]" />
        </div>
        <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
          <span>6/6 ESP32 Online</span>
          <span className="text-cyan-400">0.4s Latency</span>
        </div>
      </div>
    </aside>`;
    
const footerNew = `{/* Footer System Diagnostics Card */}
      <div className={\`p-3 border-t border-slate-800/80 bg-slate-950/60 m-2 rounded-xl text-[11px] space-y-2 \${isCollapsed ? 'hidden' : 'block'}\`}>
        <div className="flex items-center justify-between font-mono text-slate-400">
          <span>AI Health Score</span>
          <span className="text-emerald-400 font-bold">98.4%</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5">
          <div className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-1.5 rounded-full w-[98.4%]" />
        </div>
        <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
          <span>6/6 ESP32 Online</span>
          <span className="text-cyan-400">0.4s Latency</span>
        </div>
      </div>
    </aside>`;
    
code = code.replace(footerOld, footerNew);

// close the div surrounding menu items if it's there
// In uiNew we left a space-y-1 block open: `<div className="space-y-1">`
// Then the mapping of `filteredMenuItems.map` goes.
// We need to make sure the closing `</div>` is handled well.
// Originally:
//       <div className="py-4 space-y-1 px-3">
//         ... map ...
//       </div>
//       {/* Footer ...
// We changed `<div className="py-4 space-y-1 px-3">` to `<div className="py-4 space-y-4 px-3 relative">...<div className="space-y-1">`
// Therefore we need one more `</div>` before the footer.
code = code.replace(
  `        })}
      </div>
      {/* Footer System Diagnostics Card */}`,
  `        })}
        </div>
      </div>
      {/* Footer System Diagnostics Card */}`
);


fs.writeFileSync('src/components/Sidebar.tsx', code);
