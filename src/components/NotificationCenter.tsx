import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SecurityAlert, AlertCategory } from '../types';
import {
  Bell,
  AlertTriangle,
  X,
  CheckCircle2,
  ShieldAlert,
  Droplets,
  Zap,
  Cpu,
  UserCheck,
  UserX,
  Crown,
  Lock,
  Home,
  SunMedium,
  Sprout,
  Waves,
  Gauge,
  Filter,
  CheckCheck,
  Building2,
  Activity,
  CreditCard
} from 'lucide-react';
import { updateUserApprovalStatus } from '../data/demoAccounts';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: SecurityAlert[];
  onResolveAlert: (id: string) => void;
  onApproveUser?: (userId: string, alertId: string) => void;
  onRejectUser?: (userId: string, alertId: string) => void;
  activeSocietyId?: string;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  isOpen,
  onClose,
  alerts,
  onResolveAlert,
  onApproveUser,
  onRejectUser,
  activeSocietyId,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<AlertCategory | 'ALL'>('ALL');
  const [filterSeverity, setFilterSeverity] = useState<'ALL' | 'UNRESOLVED' | 'RESOLVED'>('ALL');

  if (!isOpen) return null;

  const handleQuickApprove = (alert: SecurityAlert) => {
    if (alert.targetUserId || alert.targetUserEmail) {
      updateUserApprovalStatus(alert.targetUserId || alert.targetUserEmail!, 'APPROVED');
    }
    if (onApproveUser && alert.targetUserId) {
      onApproveUser(alert.targetUserId, alert.id);
    }
    onResolveAlert(alert.id);
  };

  const handleQuickReject = (alert: SecurityAlert) => {
    if (alert.targetUserId || alert.targetUserEmail) {
      updateUserApprovalStatus(alert.targetUserId || alert.targetUserEmail!, 'REJECTED');
    }
    if (onRejectUser && alert.targetUserId) {
      onRejectUser(alert.targetUserId, alert.id);
    }
    onResolveAlert(alert.id);
  };

  const getCategoryIcon = (category?: AlertCategory, type?: string) => {
    switch (category) {
      case 'SOLAR_MICROGRID':
        return <SunMedium className="w-3.5 h-3.5 text-amber-400" />;
      case 'GARDEN_IRRIGATION':
        return <Sprout className="w-3.5 h-3.5 text-emerald-400" />;
      case 'BIO_LAKE_RWH':
        return <Waves className="w-3.5 h-3.5 text-teal-400" />;
      case 'HVAC_ENERGY':
        return <Zap className="w-3.5 h-3.5 text-yellow-400" />;
      case 'ACOUSTIC_WATER':
        return <Droplets className="w-3.5 h-3.5 text-sky-400" />;
      case 'ANPR_GATE_SECURITY':
        return <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />;
      case 'ELEVATOR_IOT':
        return <Cpu className="w-3.5 h-3.5 text-indigo-400" />;
      case 'USER_GOVERNANCE':
        return <Crown className="w-3.5 h-3.5 text-purple-400" />;
      case 'BILLING_PAYMENTS':
        return <CreditCard className="w-3.5 h-3.5 text-emerald-400" />;
      default:
        return <AlertTriangle className="w-3.5 h-3.5 text-orange-400" />;
    }
  };

  const getCategoryLabel = (category?: AlertCategory) => {
    switch (category) {
      case 'SOLAR_MICROGRID':
        return 'Solar Microgrid';
      case 'GARDEN_IRRIGATION':
        return 'Garden & Irrigation';
      case 'BIO_LAKE_RWH':
        return 'Bio-Lake & RWH';
      case 'HVAC_ENERGY':
        return 'HVAC & Chiller';
      case 'ACOUSTIC_WATER':
        return 'Acoustic Water AI';
      case 'ANPR_GATE_SECURITY':
        return 'ANPR & Gate';
      case 'ELEVATOR_IOT':
        return 'Elevator IoT';
      case 'USER_GOVERNANCE':
        return 'Approvals';
      case 'BILLING_PAYMENTS':
        return 'Invoices & Billing';
      default:
        return 'System Telemetry';
    }
  };

  const getSocietyBadge = (societyId?: string) => {
    if (societyId === 'skyline-residency') {
      return (
        <span className="px-1.5 py-0.5 rounded bg-blue-950/80 text-blue-300 border border-blue-800/80 text-[9px] font-mono flex items-center gap-1 font-semibold">
          <Building2 className="w-2.5 h-2.5" /> Skyline Residency
        </span>
      );
    }
    if (societyId === 'greenview-enclave') {
      return (
        <span className="px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-800/80 text-[9px] font-mono flex items-center gap-1 font-semibold">
          <Sprout className="w-2.5 h-2.5" /> Greenview Enclave
        </span>
      );
    }
    return (
      <span className="px-1.5 py-0.5 rounded bg-purple-950/80 text-purple-300 border border-purple-800/80 text-[9px] font-mono flex items-center gap-1 font-semibold">
        <Building2 className="w-2.5 h-2.5" /> Nexus Heights
      </span>
    );
  };

  // Filter alerts by category & status
  const filteredAlerts = alerts.filter((alt) => {
    if (selectedCategory !== 'ALL') {
      if (alt.category !== selectedCategory) {
        // Fallback matching for type
        if (selectedCategory === 'USER_GOVERNANCE' && alt.type === 'NEW_ACCOUNT_APPROVAL') return true;
        if (selectedCategory === 'ACOUSTIC_WATER' && alt.type === 'LEAK_ALERT') return true;
        return false;
      }
    }
    if (filterSeverity === 'UNRESOLVED' && alt.resolved) return false;
    if (filterSeverity === 'RESOLVED' && !alt.resolved) return false;
    return true;
  });

  const categories: { id: AlertCategory | 'ALL'; label: string; icon: React.ReactNode }[] = [
    { id: 'ALL', label: 'All Alerts', icon: <Filter className="w-3 h-3" /> },
    { id: 'SOLAR_MICROGRID', label: 'Solar Grid', icon: <SunMedium className="w-3 h-3 text-amber-400" /> },
    { id: 'GARDEN_IRRIGATION', label: 'Garden & Drip', icon: <Sprout className="w-3 h-3 text-emerald-400" /> },
    { id: 'BIO_LAKE_RWH', label: 'Bio-Lake RWH', icon: <Waves className="w-3 h-3 text-teal-400" /> },
    { id: 'HVAC_ENERGY', label: 'HVAC & Power', icon: <Zap className="w-3 h-3 text-yellow-400" /> },
    { id: 'ACOUSTIC_WATER', label: 'Acoustic Water', icon: <Droplets className="w-3 h-3 text-sky-400" /> },
    { id: 'ANPR_GATE_SECURITY', label: 'ANPR Gate', icon: <ShieldAlert className="w-3 h-3 text-cyan-400" /> },
    { id: 'ELEVATOR_IOT', label: 'Elevator IoT', icon: <Cpu className="w-3 h-3 text-indigo-400" /> },
    { id: 'USER_GOVERNANCE', label: 'Approvals', icon: <Crown className="w-3 h-3 text-purple-400" /> },
    { id: 'BILLING_PAYMENTS', label: 'Billing & Dues', icon: <CreditCard className="w-3 h-3 text-emerald-400" /> },
  ];

  return (
    <div
      id="notification-drawer"
      className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-[#0c1220]/98 border-l border-slate-800 shadow-2xl flex flex-col backdrop-blur-xl animate-in slide-in-from-right duration-250 text-slate-200"
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
        <div className="flex items-center space-x-2">
          <Bell className="w-5 h-5 text-cyan-400" />
          <div>
            <h3 className="font-bold text-sm text-white">IoT & Security Notification Center</h3>
            <p className="text-[10px] text-slate-400">Automated society infrastructure telemetry & alerts</p>
          </div>
        </div>
        <button
          id="btn-close-notifications"
          onClick={onClose}
          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Category Filter Scrollbar */}
      <div className="p-3 border-b border-slate-800/80 bg-slate-950/60 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
          <span className="font-semibold text-slate-300">Filter by Infrastructure Category:</span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setFilterSeverity('ALL')}
              className={`px-2 py-0.5 rounded text-[10px] font-medium transition ${
                filterSeverity === 'ALL' ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              All ({alerts.length})
            </button>
            <button
              onClick={() => setFilterSeverity('UNRESOLVED')}
              className={`px-2 py-0.5 rounded text-[10px] font-medium transition ${
                filterSeverity === 'UNRESOLVED' ? 'bg-amber-500/20 text-amber-300 font-bold' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Active ({alerts.filter((a) => !a.resolved).length})
            </button>
          </div>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-medium whitespace-nowrap flex items-center gap-1.5 border transition ${
                selectedCategory === cat.id
                  ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-200 shadow-sm'
                  : 'bg-slate-900 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {cat.icon}
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notification Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs flex flex-col items-center justify-center space-y-2">
            <CheckCheck className="w-8 h-8 text-slate-600 mb-1" />
            <p>No notifications matching category "{selectedCategory.replace('_', ' ')}".</p>
            <p className="text-[10px] text-slate-600">All connected IoT edge devices are reporting optimal status.</p>
          </div>
        ) : (
          <AnimatePresence initial={false} mode="popLayout">
            {filteredAlerts.map((alt) => {
              const isApprovalAlert = alt.type === 'NEW_ACCOUNT_APPROVAL';

              return (
                <motion.div
                  key={alt.id}
                  layout
                  initial={{ opacity: 0, x: -35, scale: 0.96 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 35, scale: 0.94, transition: { duration: 0.2 } }}
                  transition={{
                    type: 'spring',
                    stiffness: 420,
                    damping: 28,
                    mass: 0.8,
                  }}
                  className={`p-3.5 rounded-2xl border text-xs space-y-2.5 transition-all ${
                    alt.resolved
                      ? 'bg-slate-950/60 border-slate-800 opacity-60'
                      : isApprovalAlert
                      ? 'bg-purple-950/30 border-purple-800/80 shadow-lg shadow-purple-950/20'
                      : alt.severity === 'CRITICAL'
                      ? 'bg-red-950/40 border-red-800/80 shadow-md shadow-red-950/20'
                      : alt.severity === 'HIGH'
                      ? 'bg-orange-950/40 border-orange-800/80'
                      : 'bg-slate-900/90 border-slate-800'
                  }`}
                >
                  {/* Header: Title + Category Pill + Severity */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-1.5">
                      <div className="mt-0.5 p-1 rounded-md bg-slate-950 border border-slate-800 shrink-0">
                        {getCategoryIcon(alt.category, alt.type)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-white text-xs">{alt.title}</span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          {getSocietyBadge(alt.societyId)}
                          {alt.category && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-300 text-[9px] font-mono">
                              {getCategoryLabel(alt.category)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 text-[9px] font-mono rounded font-bold shrink-0 ${
                        alt.severity === 'CRITICAL'
                          ? 'bg-red-950 text-red-400 border border-red-800'
                          : alt.severity === 'HIGH'
                          ? 'bg-orange-950 text-orange-300 border border-orange-700'
                          : isApprovalAlert
                          ? 'bg-purple-950 text-purple-300 border border-purple-700'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {alt.severity}
                    </span>
                  </div>

                  {/* Details text */}
                  <p className="text-slate-300 font-sans text-[11px] leading-relaxed pl-7">{alt.details}</p>

                  {/* IoT Live Telemetry Metric Pill */}
                  {alt.telemetryMetric && (
                    <div className="ml-7 p-2 rounded-xl bg-slate-950/90 border border-slate-800/80 flex items-center justify-between text-[10px] font-mono">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <Activity className="w-3 h-3 text-cyan-400" />
                        <span>{alt.telemetryMetric.label}:</span>
                        <span className="font-bold text-cyan-300">{alt.telemetryMetric.value}</span>
                      </div>
                      {alt.telemetryMetric.normalRange && (
                        <span className="text-slate-500 text-[9px]">Normal: {alt.telemetryMetric.normalRange}</span>
                      )}
                    </div>
                  )}

                  {/* Target User Details Pill for Account Approval */}
                  {isApprovalAlert && (alt.targetUserEmail || alt.targetRole || alt.targetFlatNumber) && (
                    <div className="ml-7 p-2 rounded-lg bg-slate-950/80 border border-purple-900/60 flex flex-wrap items-center gap-2 text-[10px] text-slate-300 font-mono">
                      {alt.targetUserEmail && <span>👤 {alt.targetUserEmail}</span>}
                      {alt.targetRole && (
                        <span className="px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">
                          {alt.targetRole.replace('_', ' ')}
                        </span>
                      )}
                      {alt.targetFlatNumber && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-0.5">
                          <Home className="w-2.5 h-2.5" /> {alt.targetFlatNumber}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Footer: Location, Timestamp & Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-500 border-t border-slate-800/60 pt-2 pl-7">
                    <span className="truncate max-w-[240px]">{alt.location} • {alt.timestamp}</span>

                    {!alt.resolved ? (
                      <div className="flex items-center gap-1.5">
                        {isApprovalAlert ? (
                          <>
                            <button
                              id={`btn-notif-approve-${alt.id}`}
                              onClick={() => handleQuickApprove(alt)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded text-[10px] flex items-center gap-1 shadow-sm transition"
                            >
                              <UserCheck className="w-3 h-3" /> Approve
                            </button>
                            <button
                              id={`btn-notif-reject-${alt.id}`}
                              onClick={() => handleQuickReject(alt)}
                              className="px-2.5 py-1 bg-rose-900 hover:bg-rose-800 text-rose-200 font-bold rounded text-[10px] flex items-center gap-1 border border-rose-700 transition"
                            >
                              <UserX className="w-3 h-3" /> Reject
                            </button>
                          </>
                        ) : (
                          <button
                            id={`btn-resolve-alt-${alt.id}`}
                            onClick={() => onResolveAlert(alt.id)}
                            className="px-2.5 py-1 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold rounded text-[10px] transition"
                          >
                            Mark Resolved
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="text-emerald-400 flex items-center font-bold">
                        <CheckCircle2 className="w-3 h-3 mr-1" /> {alt.resolvedBy ? `Resolved by ${alt.resolvedBy}` : 'Resolved'}
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};


