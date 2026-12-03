import React, { useState } from 'react';
import { UserRole } from '../types';
import { DemoAccount } from '../data/demoAccounts';
import {
  Boxes,
  Building,
  Droplets,
  Zap,
  ShieldCheck,
  CreditCard,
  Cpu,
  Microchip,
  BarChart3,
  FileText,
  LayoutDashboard,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  UserCircle,
  ChevronDown,
  X,
  LogOut,
  Layers,
  SunMedium,
  Sprout,
  Mail,
  Radio,
} from 'lucide-react';

export type ActiveTab =
  | 'GLOBAL_COMMAND_CENTER'
  | 'ROLE_DASHBOARD'
  | 'ESP32_SENSOR_MONITOR'
  | 'USER_ROLES_APPROVAL'
  | 'DIGITAL_TWIN'
  | 'SKYLINE_SOLAR_DASHBOARD'
  | 'GREENVIEW_GARDEN_IRRIGATION'
  | 'SOCIETY_MANAGEMENT'
  | 'WATER_MANAGEMENT'
  | 'ELECTRICITY_MANAGEMENT'
  | 'AI_SECURITY'
  | 'PAYMENTS'
  | 'GOOGLE_WORKSPACE'
  | 'IOT_MANAGEMENT'
  | 'PHYSICAL_PROTOTYPE'
  | 'EXECUTIVE_ANALYTICS'
  | 'REPORTS';

interface SidebarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  unreadAlertsCount: number;
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  isMobileMenuOpen?: boolean;
  onCloseMobileMenu?: () => void;
  onSignOut?: () => void;
  activeSessionUser?: DemoAccount | null;
  activeSocietyId?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  unreadAlertsCount,
  currentRole,
  onRoleChange,
  isMobileMenuOpen,
  onCloseMobileMenu,
  onSignOut,
  activeSessionUser,
  activeSocietyId = 'nexus-heights',
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const ROLES: { role: UserRole; label: string; badgeColor: string; name: string }[] = [
    { role: 'SUPER_ADMIN', label: 'Super Administrator', badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30', name: 'System Root' },
    { role: 'SOCIETY_ADMIN', label: 'Society Admin', badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30', name: 'Priya Sharma' },
    { role: 'RESIDENT', label: 'Resident (Flat A-101)', badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', name: activeSessionUser?.name || 'Vikram Sharma' },
    { role: 'SECURITY_GUARD', label: 'Security Guard (Gate 1)', badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30', name: 'Officer Ramesh' },
    { role: 'FACILITY_MANAGER', label: 'Facility Manager', badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30', name: 'Amit Kumar' },
    { role: 'ACCOUNTANT', label: 'Accountant', badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30', name: 'Neha Gupta' },
    { role: 'MAINTENANCE_STAFF', label: 'Maintenance Tech', badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-500/30', name: 'Raju Mechanic' },
    { role: 'VISITOR', label: 'Visitor Pass Mode', badgeColor: 'bg-slate-500/20 text-slate-300 border-slate-500/30', name: 'Guest User' },
  ];
  const currentRoleObj = ROLES.find((r) => r.role === currentRole) || ROLES[1];

  const allMenuItems: {
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: string;
    allowedRoles?: UserRole[];
    societyVisibility?: string[]; // If specified, only visible for these societies
  }[] = [
    {
      id: 'GLOBAL_COMMAND_CENTER',
      label: 'Multi-Society Central',
      icon: <Layers className="w-4 h-4 text-purple-400" />,
      badge: 'Global',
      allowedRoles: ['SUPER_ADMIN'],
    },
    {
      id: 'ROLE_DASHBOARD',
      label: currentRole === 'RESIDENT' ? 'Resident Today' : currentRole === 'SECURITY_GUARD' ? 'Gate Security Console' : currentRole === 'ACCOUNTANT' ? 'Rupee Ledger & Taxes' : currentRole === 'MAINTENANCE_STAFF' ? 'Utility Tech Console' : currentRole === 'SOCIETY_ADMIN' ? 'RWA Board Command' : currentRole === 'FACILITY_MANAGER' ? 'Facility Operations' : currentRole === 'VISITOR' ? 'My Gate Pass' : 'Master Overview',
      icon: <LayoutDashboard className="w-4 h-4 text-emerald-400" />,
      badge: currentRole === 'RESIDENT' ? 'Today' : 'Live Role',
    },
    {
      id: 'ESP32_SENSOR_MONITOR',
      label: 'Nexus Readings (ESP32)',
      icon: <Radio className="w-4 h-4 text-emerald-400" />,
      badge: '4 Flats Live',
      allowedRoles: ['RESIDENT', 'SUPER_ADMIN', 'SOCIETY_ADMIN', 'MAINTENANCE_STAFF', 'FACILITY_MANAGER'],
    },
    {
      id: 'USER_ROLES_APPROVAL',
      label: 'User Roles & Approvals',
      icon: <UserCheck className="w-4 h-4 text-purple-400" />,
      badge: 'Sovereign',
      allowedRoles: ['SUPER_ADMIN', 'SOCIETY_ADMIN'],
    },
    {
      id: 'DIGITAL_TWIN',
      label: '3D Digital Twin',
      icon: <Boxes className="w-4 h-4 text-cyan-400" />,
      badge: '3D Live',
      allowedRoles: ['SUPER_ADMIN', 'SOCIETY_ADMIN', 'FACILITY_MANAGER'],
    },
    {
      id: 'SKYLINE_SOLAR_DASHBOARD',
      label: 'Solar & HVAC Grid',
      icon: <SunMedium className="w-4 h-4 text-amber-400" />,
      badge: 'Skyline',
      societyVisibility: ['skyline-residency', 'ALL'],
      allowedRoles: ['SUPER_ADMIN', 'SOCIETY_ADMIN', 'FACILITY_MANAGER', 'MAINTENANCE_STAFF', 'RESIDENT'],
    },
    {
      id: 'GREENVIEW_GARDEN_IRRIGATION',
      label: 'Garden Drip & Bio-Lake',
      icon: <Sprout className="w-4 h-4 text-emerald-400" />,
      badge: 'Greenview',
      societyVisibility: ['greenview-enclave', 'ALL'],
      allowedRoles: ['SUPER_ADMIN', 'SOCIETY_ADMIN', 'FACILITY_MANAGER', 'MAINTENANCE_STAFF', 'RESIDENT'],
    },
    {
      id: 'SOCIETY_MANAGEMENT',
      label: 'Society Management',
      icon: <Building className="w-4 h-4 text-blue-400" />,
      allowedRoles: ['SUPER_ADMIN', 'SOCIETY_ADMIN', 'RESIDENT', 'FACILITY_MANAGER'],
    },
    {
      id: 'WATER_MANAGEMENT',
      label: 'Smart Water AI & RWH',
      icon: <Droplets className="w-4 h-4 text-sky-400" />,
      badge: 'Leak Alert',
      allowedRoles: ['SUPER_ADMIN', 'SOCIETY_ADMIN', 'MAINTENANCE_STAFF', 'FACILITY_MANAGER'],
    },
    {
      id: 'ELECTRICITY_MANAGEMENT',
      label: 'Smart Electricity',
      icon: <Zap className="w-4 h-4 text-amber-400" />,
      allowedRoles: ['SUPER_ADMIN', 'SOCIETY_ADMIN', 'MAINTENANCE_STAFF', 'FACILITY_MANAGER'],
    },
    {
      id: 'AI_SECURITY',
      label: 'AI Gate & Security',
      icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
      allowedRoles: ['SUPER_ADMIN', 'SOCIETY_ADMIN', 'SECURITY_GUARD'],
    },
    {
      id: 'PAYMENTS',
      label: 'Payments & Invoicing (₹)',
      icon: <CreditCard className="w-4 h-4 text-indigo-400" />,
      allowedRoles: ['SUPER_ADMIN', 'ACCOUNTANT', 'RESIDENT', 'SOCIETY_ADMIN'],
    },
    {
      id: 'GOOGLE_WORKSPACE',
      label: 'Google Workspace Hub',
      icon: <Mail className="w-4 h-4 text-blue-400" />,
      badge: 'Gmail/Cal',
      allowedRoles: ['SUPER_ADMIN', 'SOCIETY_ADMIN', 'FACILITY_MANAGER', 'ACCOUNTANT', 'MAINTENANCE_STAFF', 'RESIDENT', 'SECURITY_GUARD', 'VISITOR'],
    },
    {
      id: 'IOT_MANAGEMENT',
      label: 'IoT Devices (ESP32)',
      icon: <Cpu className="w-4 h-4 text-purple-400" />,
      allowedRoles: ['SUPER_ADMIN', 'FACILITY_MANAGER', 'MAINTENANCE_STAFF'],
    },
    {
      id: 'PHYSICAL_PROTOTYPE',
      label: 'Hardware Prototype',
      icon: <Microchip className="w-4 h-4 text-orange-400" />,
      badge: 'ESP32',
      allowedRoles: ['SUPER_ADMIN', 'FACILITY_MANAGER', 'MAINTENANCE_STAFF'],
    },
    {
      id: 'EXECUTIVE_ANALYTICS',
      label: 'Executive Analytics',
      icon: <BarChart3 className="w-4 h-4 text-teal-400" />,
      allowedRoles: ['SUPER_ADMIN', 'SOCIETY_ADMIN', 'ACCOUNTANT'],
    },
    {
      id: 'REPORTS',
      label: 'Export Reports',
      icon: <FileText className="w-4 h-4 text-slate-400" />,
      allowedRoles: ['SUPER_ADMIN', 'SOCIETY_ADMIN', 'ACCOUNTANT', 'FACILITY_MANAGER'],
    },
  ];

  const filteredMenuItems = allMenuItems.filter((item) => {
    // Check society visibility
    if (item.societyVisibility && !item.societyVisibility.includes(activeSocietyId)) {
      return false;
    }
    if (!item.allowedRoles) return true;
    return item.allowedRoles.includes(currentRole);
  });

  return (
    
    <>
      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={onCloseMobileMenu}
        />
      )}
      <aside 
        id="sidebar-nav" 
        className={`
          fixed inset-y-0 left-0 md:relative z-40 md:z-20 h-full
          ${isCollapsed ? 'md:w-20' : 'md:w-64'} w-72
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          transition-all duration-300 bg-[#0a0f1a] border-r border-slate-800/80 flex flex-col justify-between select-none shrink-0 text-slate-300
        `}
      >
        {isMobileMenuOpen && (
          <button 
            className="absolute top-2 right-2 md:hidden p-2 text-slate-400 hover:text-white"
            onClick={onCloseMobileMenu}
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Collapse Toggle */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden md:flex items-center justify-center absolute -right-3 top-6 bg-slate-800 border border-slate-700 text-slate-300 p-1 rounded-full hover:bg-slate-700 hover:text-white transition shadow-md z-30"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

      <div className="py-3.5 sm:py-4 space-y-3 sm:space-y-4 px-2.5 sm:px-3 relative flex-1 flex flex-col min-h-0">
        
        {/* User Profile Snippet */}
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-3'} bg-slate-900/50 p-2 rounded-xl border border-slate-800/50 relative`}>
          <div className="bg-slate-800 p-1.5 rounded-lg text-emerald-400 shrink-0">
            {activeSessionUser?.avatarUrl ? (
              <img
                src={activeSessionUser.avatarUrl}
                alt={activeSessionUser.name}
                className="w-6 h-6 rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <UserCircle className="w-6 h-6" />
            )}
          </div>
          {!isCollapsed && (
            <div className="flex-1 overflow-hidden">
              <div className="text-sm font-bold text-white truncate">
                {activeSessionUser?.name || currentRoleObj.name}
              </div>
              <div className="text-[10px] text-slate-400 font-medium truncate flex items-center space-x-1">
                <span className="truncate text-emerald-400 font-mono">
                  {activeSessionUser?.role === 'RESIDENT' && activeSessionUser.flatNumber
                    ? `Flat ${activeSessionUser.flatNumber} • ${activeSessionUser.designation?.toLowerCase().includes('tenant') ? 'Tenant' : 'Owner'}`
                    : activeSessionUser?.designation || currentRoleObj.label}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-1 flex-1 overflow-y-auto overflow-x-hidden pt-1">
          <div className={`px-2 pb-2 flex ${isCollapsed ? 'justify-center' : 'justify-between'} items-center text-[10px] font-mono text-slate-500 uppercase tracking-widest font-semibold`}>
            {!isCollapsed && <span>Navigation</span>}
          </div>
          {filteredMenuItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id.toLowerCase()}`}
                onClick={() => onTabChange(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-3 py-2.5 rounded-lg text-xs font-medium transition ${
                  isActive
                    ? 'bg-slate-800/90 text-white font-semibold border-l-2 border-cyan-400 shadow-sm shadow-cyan-950/40'
                    : 'hover:bg-slate-900/80 hover:text-slate-100 text-slate-400'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  {item.icon}
                  {!isCollapsed && <span>{item.label}</span>}
                </div>
                {!isCollapsed && item.badge && (
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                      item.badge === '3D Live'
                        ? 'bg-cyan-950 text-cyan-300 border border-cyan-800/60'
                        : item.badge === 'Leak Alert'
                        ? 'bg-red-950 text-red-400 border border-red-800/60 animate-pulse'
                        : item.badge === 'Live Role'
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                        : 'bg-orange-950 text-orange-300 border border-orange-800/60'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer System Diagnostics Card & Sign Out */}
      <div className={`p-3 border-t border-slate-800/80 bg-slate-950/60 m-2 rounded-xl text-[11px] space-y-2.5 ${isCollapsed ? 'hidden' : 'block'}`}>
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

        {onSignOut && (
          <button
            id="btn-sidebar-signout"
            onClick={onSignOut}
            className="w-full mt-2 pt-2 border-t border-slate-800/80 text-left flex items-center justify-between text-slate-400 hover:text-red-400 transition group"
          >
            <span className="text-[11px] flex items-center gap-1.5">
              <LogOut className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Switch / Sign Out</span>
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 group-hover:border-red-500/40">
              Exit
            </span>
          </button>
        )}
      </div>
    </aside>
    </>
  );
};
