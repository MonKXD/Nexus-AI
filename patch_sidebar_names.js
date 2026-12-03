import fs from 'fs';
let code = fs.readFileSync('src/components/Sidebar.tsx', 'utf8');

const rolesOld = `  const ROLES: { role: UserRole; label: string; badgeColor: string }[] = [
    { role: 'SUPER_ADMIN', label: 'Super Administrator', badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
    { role: 'SOCIETY_ADMIN', label: 'Society Admin', badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' },
    { role: 'RESIDENT', label: 'Resident (Flat A-101)', badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
    { role: 'SECURITY_GUARD', label: 'Security Guard (Gate 1)', badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
    { role: 'FACILITY_MANAGER', label: 'Facility Manager', badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
    { role: 'ACCOUNTANT', label: 'Accountant', badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' },
    { role: 'MAINTENANCE_STAFF', label: 'Maintenance Tech', badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
    { role: 'VISITOR', label: 'Visitor Pass Mode', badgeColor: 'bg-slate-500/20 text-slate-300 border-slate-500/30' },
  ];`;

const rolesNew = `  const ROLES: { role: UserRole; label: string; badgeColor: string; name: string }[] = [
    { role: 'SUPER_ADMIN', label: 'Super Administrator', badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30', name: 'System Root' },
    { role: 'SOCIETY_ADMIN', label: 'Society Admin', badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30', name: 'Priya Sharma' },
    { role: 'RESIDENT', label: 'Resident (Flat A-101)', badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', name: 'Sahil Matta' },
    { role: 'SECURITY_GUARD', label: 'Security Guard (Gate 1)', badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30', name: 'Ramesh Singh' },
    { role: 'FACILITY_MANAGER', label: 'Facility Manager', badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30', name: 'Amit Kumar' },
    { role: 'ACCOUNTANT', label: 'Accountant', badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30', name: 'Neha Gupta' },
    { role: 'MAINTENANCE_STAFF', label: 'Maintenance Tech', badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-500/30', name: 'Raju Mechanic' },
    { role: 'VISITOR', label: 'Visitor Pass Mode', badgeColor: 'bg-slate-500/20 text-slate-300 border-slate-500/30', name: 'Guest User' },
  ];`;

code = code.replace(rolesOld, rolesNew);

const nameOld = `<div className="text-sm font-bold text-white truncate">Sahil Matta</div>`;
const nameNew = `<div className="text-sm font-bold text-white truncate">{currentRoleObj.name}</div>`;

code = code.replace(nameOld, nameNew);

fs.writeFileSync('src/components/Sidebar.tsx', code);
