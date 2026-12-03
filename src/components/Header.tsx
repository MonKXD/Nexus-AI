import React, { useState } from 'react';
import { UserRole, Society } from '../types';
import { DemoAccount } from '../data/demoAccounts';
import { ALL_SOCIETIES, getSocietyById } from '../data/societiesData';
import {
  ShieldAlert,
  Bot,
  Activity,
  Bell,
  Search,
  Sparkles,
  Wifi,
  ChevronDown,
  UserCheck,
  Zap,
  Droplets,
  Building2,
  Menu,
  Database,
  LogIn,
  LogOut,
  User as UserIcon,
  Home,
  Layers,
  MapPin,
  Check,
  Lock,
} from 'lucide-react';
import { VoiceCommand } from './VoiceCommand';
import { loginWithGoogle, logoutUser } from '../lib/firebase';
import { User } from 'firebase/auth';
import { getPublicAppOrigin } from '../utils/urlUtils';
import { Globe, Copy } from 'lucide-react';

interface HeaderProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  activeSocietyId: string;
  onSelectSociety: (societyId: string) => void;
  onToggleAICopilot: () => void;
  unreadAlertsCount: number;
  onOpenNotifications: () => void;
  onEmergencyBroadcast: () => void;
  hardwareOnline: boolean;
  syncStatus: 'SYNCED' | 'CACHED';
  onVoiceCommand: (cmd: string) => void;
  onToggleMobileMenu?: () => void;
  currentUser?: User | null;
  activeSessionUser?: DemoAccount | null;
  onSignOut?: () => void;
  firestoreConnected?: boolean;
}

const ROLES: { role: UserRole; label: string; badgeColor: string }[] = [
  { role: 'SUPER_ADMIN', label: 'Super Administrator', badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
  { role: 'SOCIETY_ADMIN', label: 'Society Admin', badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' },
  { role: 'RESIDENT', label: 'Resident (Flat A-101)', badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  { role: 'SECURITY_GUARD', label: 'Security Guard (Gate 1)', badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  { role: 'FACILITY_MANAGER', label: 'Facility Manager', badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  { role: 'ACCOUNTANT', label: 'Accountant', badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' },
  { role: 'MAINTENANCE_STAFF', label: 'Maintenance Tech', badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
  { role: 'VISITOR', label: 'Visitor Pass Mode', badgeColor: 'bg-slate-500/20 text-slate-300 border-slate-500/30' },
];

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  onRoleChange,
  activeSocietyId,
  onSelectSociety,
  onToggleAICopilot,
  unreadAlertsCount,
  onOpenNotifications,
  onEmergencyBroadcast,
  hardwareOnline,
  syncStatus,
  onVoiceCommand,
  onToggleMobileMenu,
  currentUser,
  activeSessionUser,
  onSignOut,
  firestoreConnected = true,
}) => {
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [societyDropdownOpen, setSocietyDropdownOpen] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const currentRoleObj = ROLES.find((r) => r.role === currentRole) || ROLES[1];
  const activeSociety = getSocietyById(activeSocietyId);

  const handleSignIn = async () => {
    try {
      setAuthLoading(true);
      await loginWithGoogle();
    } catch (e) {
      console.error(e);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logoutUser();
    } catch (e) {
      console.error(e);
    }
    setUserDropdownOpen(false);
    if (onSignOut) {
      onSignOut();
    }
  };

  // Determine display user profile
  const displayName = activeSessionUser?.name || currentUser?.displayName || 'Sahil Matta';
  const displayEmail = activeSessionUser?.email || currentUser?.email || 'admin@nexus.community';
  const displayAvatar = activeSessionUser?.avatarUrl || currentUser?.photoURL;
  const displayDesignation = activeSessionUser?.designation || (activeSessionUser?.flatNumber ? `Flat ${activeSessionUser.flatNumber}` : currentRoleObj.label);

  // Dynamic accurate role badge styling & label matching the user's actual sign-in choices
  const getBadgeDetails = () => {
    if (activeSessionUser) {
      if (activeSessionUser.role === 'RESIDENT') {
        const flatText = activeSessionUser.flatNumber || 'A-101';
        const isTenant = activeSessionUser.designation?.toLowerCase().includes('tenant');
        const occupancyType = isTenant ? 'Tenant' : 'Owner';
        return {
          label: `Flat ${flatText} • ${occupancyType}`,
          tooltip: `${activeSessionUser.name} (${activeSessionUser.designation || `Resident of Flat ${flatText}`})`,
          badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          icon: <Home className="w-3.5 h-3.5 text-emerald-400" />,
        };
      }
      if (activeSessionUser.role === 'SECURITY_GUARD') {
        const station = activeSessionUser.station || 'Main Gate 1';
        return {
          label: `Security (${station})`,
          tooltip: activeSessionUser.designation || `Security Officer - ${station}`,
          badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          icon: <UserCheck className="w-3.5 h-3.5 text-amber-400" />,
        };
      }
      if (activeSessionUser.designation) {
        return {
          label: activeSessionUser.designation,
          tooltip: `${activeSessionUser.name} - ${activeSessionUser.designation}`,
          badgeColor: currentRoleObj.badgeColor,
          icon: <UserCheck className="w-3.5 h-3.5" />,
        };
      }
    }

    return {
      label: currentRoleObj.label,
      tooltip: `Active Role: ${currentRoleObj.label}`,
      badgeColor: currentRoleObj.badgeColor,
      icon: <UserCheck className="w-3.5 h-3.5" />,
    };
  };

  const badgeDetails = getBadgeDetails();

  return (
    <header
      id="header-bar"
      className="h-14 sm:h-16 bg-[#0c121e]/95 backdrop-blur-md border-b border-slate-800/80 px-2.5 sm:px-4 flex items-center justify-between gap-2 lg:gap-3 xl:gap-4 sticky top-0 z-40 text-slate-100 w-full transition-colors"
    >
      {/* Left: Brand & Society Switcher */}
      <div className="flex items-center space-x-2 sm:space-x-3 md:space-x-3 shrink-0 min-w-0">
        {/* Selected Brand Identity Panel */}
        <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0 select-none">
          {/* Hamburger Menu for Mobile with 44px touch target */}
          <button
            id="btn-mobile-menu-toggle"
            aria-label="Toggle navigation menu"
            className="md:hidden min-w-[44px] min-h-[44px] -ml-2 p-2.5 text-slate-400 hover:text-white active:scale-95 transition-transform flex items-center justify-center rounded-lg touch-manipulation focus:outline-none focus:ring-1 focus:ring-cyan-500/40"
            onClick={() => {
              setSocietyDropdownOpen(false);
              onToggleMobileMenu();
            }}
          >
            <Menu className="w-5 h-5 shrink-0" />
          </button>

          {/* Brand Logo Icon */}
          <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-500 p-0.5 flex items-center justify-center shadow-md sm:shadow-lg shadow-cyan-500/10 shrink-0">
            <div className="h-full w-full bg-[#090d16] rounded-[6px] sm:rounded-[7px] flex items-center justify-center">
              <Building2 className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
            </div>
          </div>

          {/* Brand Typography */}
          <div className="min-w-0 shrink-0 hidden sm:block">
            <div className="flex items-center space-x-1.5">
              <span className="font-bold text-sm sm:text-base tracking-tight text-white font-sans truncate">
                Nexus <span className="text-cyan-400">AI</span>
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-950/80 text-cyan-400 border border-cyan-800/50 shrink-0 font-semibold">
                v4.2 PRO
              </span>
            </div>
            <p className="text-[10px] text-slate-400 leading-none truncate">
              Multi-Society OS
            </p>
          </div>
        </div>

        {/* Global Society Selector Pill / Dropdown (Locked for dedicated society users, Switchable for Super Admin) */}
        <div className="relative shrink-0">
          {currentRole === 'SUPER_ADMIN' ? (
            <button
              id="btn-society-switcher"
              onClick={() => setSocietyDropdownOpen(!societyDropdownOpen)}
              className={`flex items-center space-x-2 px-2.5 sm:px-3 py-1.5 min-h-[38px] sm:min-h-[40px] rounded-xl border transition-all duration-150 shadow-sm touch-manipulation text-left group focus:outline-none focus:ring-1 focus:ring-cyan-500/50 ${
                societyDropdownOpen
                  ? 'bg-slate-800 border-cyan-500/60 shadow-cyan-950/40 ring-1 ring-cyan-500/30'
                  : 'bg-slate-900/95 hover:bg-slate-800/90 border-slate-700/80 hover:border-cyan-500/50'
              }`}
            >
              <div className="flex items-center space-x-2 min-w-0">
                {activeSocietyId === 'ALL' ? (
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                  </span>
                ) : activeSociety?.mode === 'LIVE' ? (
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                ) : (
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400 shrink-0"></span>
                )}

                <div className="min-w-0 max-w-[115px] xs:max-w-[145px] sm:max-w-[185px] md:max-w-[210px] truncate">
                  <span className="text-xs font-bold text-slate-100 group-hover:text-cyan-300 transition-colors block truncate font-sans tracking-tight">
                    {activeSocietyId === 'ALL' ? 'All Societies (Global)' : activeSociety?.name || 'Nexus Heights'}
                  </span>
                  <span className="text-[9px] text-slate-400 block truncate font-mono leading-none mt-0.5">
                    {activeSocietyId === 'ALL' ? 'Super Admin Command' : `${activeSociety?.city || 'Mumbai'} • ${activeSociety?.mode === 'LIVE' ? 'LIVE ESP32' : 'DEMO'}`}
                  </span>
                </div>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-400 shrink-0 ml-0.5 transition-transform duration-200 ${societyDropdownOpen ? 'rotate-180 text-cyan-400' : ''}`} />
            </button>
          ) : (
            <div
              id="society-scoped-badge"
              title="Society Scoped: Dedicated members only access their assigned community data"
              className="flex items-center space-x-2 px-2.5 sm:px-3 py-1.5 min-h-[38px] sm:min-h-[40px] rounded-xl border bg-slate-900/90 border-slate-800 text-left shadow-sm select-none"
            >
              <div className="flex items-center space-x-2 min-w-0">
                {activeSociety?.mode === 'LIVE' ? (
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                ) : (
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400 shrink-0"></span>
                )}

                <div className="min-w-0 max-w-[115px] xs:max-w-[145px] sm:max-w-[185px] md:max-w-[210px] truncate">
                  <span className="text-xs font-bold text-slate-200 block truncate font-sans tracking-tight">
                    {activeSociety?.name || 'Nexus Heights'}
                  </span>
                  <span className="text-[9px] text-slate-400 block truncate font-mono leading-none mt-0.5 flex items-center space-x-1">
                    <span>{activeSociety?.city || 'Mumbai'}</span>
                    <span>•</span>
                    <span className="text-slate-500 flex items-center">
                      <Lock className="w-2.5 h-2.5 inline mr-0.5" />
                      Assigned
                    </span>
                  </span>
                </div>
              </div>
            </div>
          )}

          {societyDropdownOpen && (
            <>
              {/* Click-away backdrop overlay */}
              <div
                className="fixed inset-0 z-50 bg-black/40 md:bg-transparent backdrop-blur-[1px] md:backdrop-blur-none"
                onClick={() => setSocietyDropdownOpen(false)}
              />
              <div className="absolute left-0 top-full mt-2 w-[calc(100vw-1.5rem)] max-w-[320px] max-h-[calc(100vh-5.5rem)] overflow-y-auto overscroll-contain bg-[#0e1726]/98 border border-slate-700/90 rounded-2xl shadow-2xl shadow-black/80 z-[60] py-2 text-xs backdrop-blur-xl animate-in fade-in-50 zoom-in-95 duration-150 ring-1 ring-white/10">
                <div className="sticky top-0 bg-[#0e1726] z-10 px-3 py-1.5 border-b border-slate-800 text-[10px] font-mono text-slate-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Select Society Ecosystem</span>
                  <span className="text-cyan-400 font-semibold">{ALL_SOCIETIES.length} Ecosystems</span>
                </div>

              {currentRole === 'SUPER_ADMIN' && (
                <button
                  onClick={() => {
                    onSelectSociety('ALL');
                    setSocietyDropdownOpen(false);
                  }}
                  className={`w-full px-3 py-2.5 flex items-center justify-between hover:bg-slate-800/80 transition text-left ${
                    activeSocietyId === 'ALL' ? 'bg-purple-950/40 text-purple-300 border-l-2 border-purple-500' : 'text-slate-200'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <div className="p-1.5 rounded-lg bg-purple-500/20 text-purple-400 border border-purple-500/30">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs flex items-center space-x-1.5">
                        <span>All Societies (Global View)</span>
                      </div>
                      <div className="text-[10px] text-purple-400 font-mono">Central Command Center</div>
                    </div>
                  </div>
                  {activeSocietyId === 'ALL' && <Check className="w-4 h-4 text-purple-400" />}
                </button>
              )}

              <div className="py-1">
                {ALL_SOCIETIES.map((soc) => {
                  const isSelected = activeSocietyId === soc.id;
                  const isLive = soc.mode === 'LIVE';

                  return (
                    <button
                      key={soc.id}
                      onClick={() => {
                        onSelectSociety(soc.id);
                        setSocietyDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 flex items-center justify-between hover:bg-slate-800/80 transition text-left ${
                        isSelected ? 'bg-cyan-950/40 text-cyan-300 border-l-2 border-cyan-500' : 'text-slate-200'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <div className={`p-1.5 rounded-lg border shrink-0 ${
                          isLive ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                        }`}>
                          <Building2 className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-xs text-white truncate flex items-center space-x-1.5">
                            <span>{soc.name}</span>
                            <span className={`text-[9px] px-1 py-0.2 rounded font-mono font-bold ${
                              isLive ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' : 'bg-blue-950 text-blue-400 border border-blue-800'
                            }`}>
                              {isLive ? 'LIVE' : 'DEMO'}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono flex items-center space-x-1">
                            <MapPin className="w-2.5 h-2.5 text-slate-500" />
                            <span>{soc.city} • {soc.buildingsCount} Towers</span>
                          </div>
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-cyan-400 shrink-0 ml-2" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

        {/* Live Telemetry & Firebase Pulse */}
        <div className="hidden 2xl:flex items-center space-x-2 text-xs bg-slate-900/80 border border-slate-800 rounded-full px-3 py-1 shrink-0 select-none">
          <div className="flex items-center space-x-1.5" title="Cloud Firestore Real-time Database">
            <Database className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className={`w-2 h-2 rounded-full shrink-0 ${firestoreConnected ? 'bg-amber-400 animate-pulse' : 'bg-rose-500'}`} />
            <span className="text-slate-300 font-mono text-[11px] whitespace-nowrap">
              {firestoreConnected ? 'FIRESTORE' : 'OFFLINE'}
            </span>
          </div>
          <div className="h-3 w-px bg-slate-800 shrink-0" />
          <div className="flex items-center space-x-1.5" title="Hardware Mesh Telemetry">
            <span className={`w-2 h-2 rounded-full shrink-0 ${hardwareOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
            <span className="text-slate-300 font-mono text-[11px] whitespace-nowrap">
              {activeSociety?.mode === 'LIVE' ? 'ESP32 LIVE' : 'SIMULATED'}
            </span>
          </div>
        </div>
      </div>

      {/* Middle: Universal Search */}
      <div className="hidden md:flex flex-1 max-w-[200px] lg:max-w-xs xl:max-w-sm 2xl:max-w-md mx-1 lg:mx-2 xl:mx-3 min-w-0 shrink">
        <div className="relative w-full min-w-0">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400 pointer-events-none shrink-0" />
          <input
            type="text"
            placeholder="Search flats, residents, visitors..."
            className="w-full bg-slate-900/90 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 transition truncate"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-1.5 sm:space-x-2 md:space-x-2.5 shrink-0">
        {/* Emergency Broadcast Button */}
        <button
          id="btn-emergency-broadcast"
          onClick={onEmergencyBroadcast}
          className="px-2 sm:px-2.5 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/80 text-red-300 border border-red-800/60 text-xs font-medium flex items-center space-x-1 sm:space-x-1.5 transition shadow-sm touch-manipulation min-h-[36px] shrink-0"
          title="Trigger Emergency Broadcast to all residents"
        >
          <ShieldAlert className="w-3.5 h-3.5 text-red-400 animate-bounce shrink-0" />
          <span className="hidden sm:inline whitespace-nowrap">Emergency Broadcast</span>
        </button>

        <VoiceCommand onCommand={onVoiceCommand} />
        {/* AI Copilot Toggle */}
        <button
          id="btn-toggle-ai-copilot"
          onClick={onToggleAICopilot}
          className="px-2 sm:px-2.5 md:px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-medium flex items-center space-x-1 sm:space-x-1.5 shadow-md shadow-cyan-900/20 transition touch-manipulation min-h-[36px] shrink-0"
        >
          <Bot className="w-4 h-4 text-cyan-200 shrink-0" />
          <span className="hidden md:inline font-semibold whitespace-nowrap">AI Copilot</span>
          <Sparkles className="hidden md:inline w-3 h-3 text-cyan-200 shrink-0" />
        </button>

        {/* Notifications Icon */}
        <button
          id="btn-open-notifications"
          onClick={onOpenNotifications}
          className="relative p-2 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 transition touch-manipulation min-w-[36px] min-h-[36px] flex items-center justify-center shrink-0"
        >
          <Bell className="w-4 h-4" />
          {unreadAlertsCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
              {unreadAlertsCount}
            </span>
          )}
        </button>

        {/* Static Role Indicator Badge (Shows the exact flat, occupancy type, and profile chosen by resident) */}
        <div
          id="header-role-badge"
          className={`px-2 sm:px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center space-x-1.5 sm:space-x-2 shadow-sm shrink-0 ${badgeDetails.badgeColor}`}
          title={badgeDetails.tooltip}
        >
          {badgeDetails.icon}
          <span className="max-w-[90px] sm:max-w-[140px] md:max-w-[180px] truncate font-semibold font-mono tracking-tight text-[11px] sm:text-xs whitespace-nowrap">
            {badgeDetails.label}
          </span>
        </div>

        {/* Active User Profile & Sign Out */}
        <div className="relative shrink-0">
          {(activeSessionUser || currentUser) ? (
            <div className="relative">
              <button
                id="btn-user-profile"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center space-x-1.5 sm:space-x-2 p-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-cyan-500/40 transition touch-manipulation min-h-[36px]"
              >
                {displayAvatar ? (
                  <img
                    src={displayAvatar}
                    alt={displayName}
                    className="w-7 h-7 rounded-full object-cover border border-cyan-500/50 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="text-left hidden 2xl:block max-w-[120px]">
                  <span className="text-xs font-medium text-slate-200 block truncate">
                    {displayName}
                  </span>
                  <span className="text-[10px] text-slate-400 block truncate leading-none">
                    {activeSessionUser?.flatNumber ? `Flat ${activeSessionUser.flatNumber}` : currentRole.replace('_', ' ')}
                  </span>
                </div>
                <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-[#0e1726] border border-slate-800 rounded-xl shadow-2xl z-50 py-2 text-xs">
                  <div className="px-3 py-2 border-b border-slate-800">
                    <p className="font-semibold text-slate-200 truncate">{displayName}</p>
                    <p className="text-[11px] text-slate-400 font-mono truncate">{displayEmail}</p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${currentRoleObj.badgeColor}`}>
                        {currentRoleObj.label}
                      </span>
                      {activeSessionUser?.flatNumber && (
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/50 px-1.5 py-0.5 rounded border border-emerald-800/40">
                          {activeSessionUser.flatNumber}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="p-2 space-y-1">
                    <button
                      onClick={() => {
                        const publicLink = getPublicAppOrigin() + window.location.pathname;
                        navigator.clipboard.writeText(publicLink);
                        alert('Universal Public Link copied! You can share this with any phone or outside device.');
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg flex items-center space-x-2 text-cyan-300 hover:bg-cyan-950/40 border border-transparent hover:border-cyan-800/40 transition font-medium touch-manipulation"
                    >
                      <Globe className="w-3.5 h-3.5 shrink-0 text-cyan-400" />
                      <span>Copy Public Share Link</span>
                    </button>

                    <button
                      id="btn-sign-out"
                      onClick={handleSignOut}
                      className="w-full text-left px-3 py-2.5 rounded-lg flex items-center space-x-2 text-red-400 hover:bg-red-950/40 border border-transparent hover:border-red-800/40 transition font-medium touch-manipulation min-h-[44px]"
                    >
                      <LogOut className="w-3.5 h-3.5 shrink-0" />
                      <span>Sign Out to Switch Profile</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              id="btn-header-sign-in"
              onClick={onSignOut || handleSignIn}
              disabled={authLoading}
              className="px-2 sm:px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 flex items-center space-x-1 sm:space-x-1.5 transition shadow-sm touch-manipulation min-h-[36px]"
              title="Sign In to Community Portal"
            >
              <LogIn className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
