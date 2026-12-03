import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserRole, Building, Flat, PaymentInvoice, VisitorLog, SecurityAlert, Complaint, AmenityBooking, IoTDevice } from '../types';
import { DemoAccount } from '../data/demoAccounts';
import { VisitorQRCodePass } from './VisitorQRCodePass';
import { ResidentTodayView } from './ResidentTodayView';
import {
  Shield,
  CreditCard,
  Building2,
  Droplets,
  Zap,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  Plus,
  Car,
  Bell,
  Send,
  Download,
  Users,
  Search,
  Key,
  Calendar,
  Lock,
  Unlock,
  Radio,
  FileText,
  Activity,
  Cpu,
  Sparkles,
  MapPin,
  Phone,
  Power,
  Clock,
  ShieldAlert
} from 'lucide-react';

interface RoleDashboardProps {
  userRole: UserRole;
  buildings: Building[];
  flats: Flat[];
  invoices: PaymentInvoice[];
  visitors: VisitorLog[];
  alerts: SecurityAlert[];
  complaints: Complaint[];
  amenities: AmenityBooking[];
  iotDevices: IoTDevice[];
  onTabChange: (tab: any) => void;
  onPayInvoice: (id: string, method: PaymentInvoice['paymentMethod']) => void;
  onAddComplaint: (c: Partial<Complaint>) => void;
  onBookAmenity: (a: Partial<AmenityBooking>) => void;
  activeSessionUser?: DemoAccount | null;
  onResolveAlert?: (id: string) => void;
  onAddSecurityAlert?: (alert: Partial<SecurityAlert>) => void;
}

export const RoleDashboard: React.FC<RoleDashboardProps> = ({
  userRole,
  buildings,
  flats,
  invoices,
  visitors,
  alerts,
  complaints,
  amenities,
  iotDevices,
  onTabChange,
  onPayInvoice,
  onAddComplaint,
  onBookAmenity,
  activeSessionUser,
  onResolveAlert,
  onAddSecurityAlert,
}) => {
  // Gate barrier control state for Security Guard
  const [barrierOpen, setBarrierOpen] = useState(false);

  // Passcode verification state for Gate Kiosk
  const [passcode, setPasscode] = useState('');
  const [passcodeResult, setPasscodeResult] = useState<string | null>(null);

  // Guest Pass Creator state for Resident
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestVehicle, setGuestVehicle] = useState('');
  const [guestPurpose, setGuestPurpose] = useState('GUEST');
  const [durationHours, setDurationHours] = useState(4);
  const [createdPassCode, setGeneratedCode] = useState<string | null>(null);
  const [createdPassObj, setCreatedPassObj] = useState<Partial<VisitorLog> | null>(null);
  const [activeViewPass, setActiveViewPass] = useState<Partial<VisitorLog> | null>(null);

  // Smart flat controls state
  const [flatLights, setFlatLights] = useState(true);
  const [solenoidOpen, setSolenoidOpen] = useState(true);

  // Emergency Broadcast State for Admin
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastSent, setBroadcastSent] = useState(false);

  // Payment Link Sent state for Accountant
  const [reminderSentFlat, setReminderSentFlat] = useState<string | null>(null);

  const handleVerifyPasscode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode) return;
    const cleanCode = passcode.trim().toUpperCase();
    if (
      cleanCode === 'NX-7821' ||
      cleanCode === 'NX-8924' ||
      cleanCode === '101782' ||
      cleanCode === '998877' ||
      cleanCode.startsWith('NX-')
    ) {
      setPasscodeResult('✅ VALID TIME-LIMITED QR PASS: Approved for Flat A-101 (Vikram Sharma) - Servo Barrier Unlocked');
      setBarrierOpen(true);
      setTimeout(() => setBarrierOpen(false), 5000);
    } else {
      setPasscodeResult('❌ ACCESS DENIED: Passcode or QR Token Expired / Invalid');
    }
  };

  const handleCreateGuestPass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName) return;
    const code = 'NX-' + Math.floor(1000 + Math.random() * 9000);
    const now = new Date();
    const expiry = new Date(now.getTime() + durationHours * 3600 * 1000);

    const newPass: Partial<VisitorLog> = {
      id: `pass-${Date.now()}`,
      visitorName: guestName,
      visitorPhone: guestPhone || '+91 98765 43210',
      flatNumber: myFlat.flatNumber,
      hostResidentName: myFlat.residentName,
      visitorType: guestPurpose as VisitorLog['visitorType'],
      entryTime: 'Expected',
      passCode: code,
      status: 'EXPECTED',
      vehicleNumber: guestVehicle || undefined,
      validFrom: now.toISOString(),
      validUntil: expiry.toISOString(),
      durationHours: durationHours,
      qrToken: `TOKEN-${code}-${Date.now()}`,
    };

    setGeneratedCode(code);
    setCreatedPassObj(newPass);
  };

  const handleSendReminder = (flatNum: string, name: string, phone: string) => {
    setReminderSentFlat(flatNum);
    setTimeout(() => {
      setReminderSentFlat(null);
    }, 3000);
  };

  const targetFlatNumber = activeSessionUser?.flatNumber || 'A-101';
  const isTenant = activeSessionUser?.designation?.toLowerCase().includes('tenant');
  const myFlat = flats.find((f) => f.flatNumber === targetFlatNumber) || {
    ...flats[0],
    flatNumber: targetFlatNumber,
    residentName: activeSessionUser?.name || 'Vikram Sharma',
    residentType: isTenant ? ('TENANT' as const) : ('OWNER' as const),
  };
  const myInvoice = invoices.find((i) => i.flatNumber === targetFlatNumber) || invoices[0];

  // 1. RESIDENT "TODAY" DASHBOARD
  if (userRole === 'RESIDENT') {
    return (
      <ResidentTodayView
        buildings={buildings}
        flats={flats}
        invoices={invoices}
        visitors={visitors}
        alerts={alerts}
        complaints={complaints}
        amenities={amenities}
        onTabChange={onTabChange}
        onPayInvoice={onPayInvoice}
        onAddComplaint={onAddComplaint}
        onBookAmenity={onBookAmenity}
        activeSessionUser={activeSessionUser}
      />
    );
  }

  // 2. SECURITY GUARD DASHBOARD
  if (userRole === 'SECURITY_GUARD') {
    return (
      <div className="p-6 space-y-6 text-slate-200">
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950/60 to-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-mono font-bold uppercase">
                Gate 1 Station Console
              </span>
              <span className="text-xs text-slate-400 font-mono">Duty Guard: Sunil Kumar</span>
            </div>
            <h1 className="text-2xl font-bold text-white mt-1">
              AI Security Gate & Barrier Control
            </h1>
            <p className="text-xs text-slate-400">
              SG90 Servo Barrier Arm Override • License Plate Recognition (LPR) • Visitor Kiosk
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setBarrierOpen(!barrierOpen)}
              className={`px-5 py-3 rounded-2xl font-bold text-xs font-mono shadow-lg transition flex items-center space-x-2 ${
                barrierOpen
                  ? 'bg-red-600 hover:bg-red-500 text-white animate-pulse'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              {barrierOpen ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              <span>{barrierOpen ? 'LOWER GATE BARRIER' : 'RAISE GATE BARRIER'}</span>
            </button>
          </div>
        </div>

        {/* Security Station Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Passcode Verification Kiosk */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center space-x-2">
              <Key className="w-4 h-4 text-emerald-400" />
              <span>Visitor Entry Gate Kiosk</span>
            </h3>

            <form onSubmit={handleVerifyPasscode} className="space-y-3">
              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="Enter 6-Digit Passcode (e.g. NX-7821)"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono uppercase tracking-wider"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl"
                >
                  Verify Code
                </button>
              </div>

              {passcodeResult && (
                <div className={`p-3 rounded-xl border text-xs font-mono ${
                  passcodeResult.includes('VALID')
                    ? 'bg-emerald-950/80 border-emerald-800 text-emerald-300'
                    : 'bg-red-950/80 border-red-800 text-red-300'
                }`}>
                  {passcodeResult}
                </div>
              )}
            </form>

            <div className="border-t border-slate-800 pt-3 space-y-2">
              <span className="text-[10px] text-slate-500 font-mono uppercase block">Recent Gate Activity Logs</span>
              <div className="space-y-1.5 text-xs font-mono">
                {visitors.slice(0, 3).map((v) => (
                  <div key={v.id} className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 flex justify-between items-center">
                    <div>
                      <span className="text-white font-bold block">{v.visitorName} ({v.visitorType})</span>
                      <span className="text-[10px] text-slate-400">Flat {v.flatNumber} • {v.vehicleNumber || 'Pedestrian'}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[9px] bg-slate-800 text-slate-300 font-bold">
                      {v.entryTime}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* LPR Camera Feed & Barrier Telemetry */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center justify-between">
              <span className="flex items-center space-x-2">
                <Car className="w-4 h-4 text-cyan-400" />
                <span>Gate 1 LPR Camera Feed & Servo State</span>
              </span>
              <span className="text-[10px] text-emerald-400 font-mono flex items-center space-x-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Camera #G1-LPR Active</span>
              </span>
            </h3>

            {/* Simulated Video Feed Screen */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 h-48 relative overflow-hidden flex flex-col justify-between">
              <div className="flex justify-between items-start text-[10px] font-mono text-cyan-400">
                <span>[CAM-G1-FRONT] 1080P @ 30FPS</span>
                <span>REC ● 2026-08-04</span>
              </div>

              <div className="self-center text-center space-y-1">
                <div className="border-2 border-cyan-400/60 p-2 rounded-lg bg-cyan-950/30">
                  <span className="text-[10px] text-slate-400 block font-mono">DETECTED VEHICLE LICENSE PLATE</span>
                  <span className="text-xl font-mono font-bold text-white tracking-widest">MH 12 PQ 4821</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-mono block">MATCH FOUND: Flat A-101 Resident (Vikram Sharma)</span>
              </div>

              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>Servo Angle: {barrierOpen ? '90° (OPEN)' : '0° (CLOSED)'}</span>
                <span>ESP32-GATE-NODE-01</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Security Threat & Incident Alerts Feed with Smooth Slide-in Motion */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <span className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
                <ShieldAlert className="w-4 h-4" />
              </span>
              <div>
                <h3 className="font-bold text-sm text-white flex items-center space-x-2">
                  <span>Gate 1 Threat Alerts & Perimeter Security Stream</span>
                  {alerts.filter((a) => !a.resolved).length > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-800 animate-pulse">
                      {alerts.filter((a) => !a.resolved).length} Active Incidents
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-400">
                  Real-time intrusion tripwires, tailgating violations, and servo barrier sensor anomalies.
                </p>
              </div>
            </div>

            <button
              id="btn-guard-simulate-threat"
              onClick={() => {
                const sampleThreats = [
                  {
                    title: '🚨 Gate 1 Tailgating Alert',
                    details: 'Vehicle attempted unauthorized tailgating while barrier arm was elevated for preceding car.',
                    severity: 'CRITICAL' as const,
                    location: 'Gate 1 Master Entry Barrier',
                    telemetryMetric: { label: 'Proximity Sensor', value: '0.4m separation', normalRange: '>2.5m' },
                  },
                  {
                    title: '⚠️ Unregistered Cab Loitering at Main Exit',
                    details: 'Vehicle MH 04 XY 8812 parked in restricted turning radius near gate barrier for >10 mins.',
                    severity: 'HIGH' as const,
                    location: 'Gate 1 Exit Turnaround Zone',
                    telemetryMetric: { label: 'LPR Dwell Timer', value: '11m 40s', normalRange: '<3m' },
                  },
                  {
                    title: '🛑 Perimeter Wall Zone 2 Vibration Alarm',
                    details: 'Acoustic fence accelerometer triggered repeated impulse signals above safety threshold.',
                    severity: 'CRITICAL' as const,
                    location: 'North Perimeter Boundary Wall Zone 2',
                    telemetryMetric: { label: 'Vibration Metric', value: '5.2 Gs', normalRange: '<1.2 Gs' },
                  },
                ];
                const item = sampleThreats[Math.floor(Math.random() * sampleThreats.length)];
                if (onAddSecurityAlert) {
                  onAddSecurityAlert({
                    title: item.title,
                    details: item.details,
                    severity: item.severity,
                    type: 'UNAUTHORIZED_ENTRY',
                    location: item.location,
                    category: 'ANPR_GATE_SECURITY',
                    telemetryMetric: item.telemetryMetric,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                    resolved: false,
                    societyId: 'nexus-heights',
                  });
                }
              }}
              className="px-3.5 py-1.5 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 transition shadow"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Simulate Threat Alert</span>
            </button>
          </div>

          {alerts.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              No security alerts recorded. All barrier sensors and cameras are nominal.
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence initial={false} mode="popLayout">
                {alerts.map((alert) => (
                  <motion.div
                    key={alert.id}
                    layout
                    initial={{ opacity: 0, x: -40, scale: 0.96 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 40, scale: 0.94, transition: { duration: 0.2 } }}
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 28,
                      mass: 0.8,
                    }}
                    className={`p-4 rounded-xl border text-xs space-y-2 transition-colors ${
                      alert.resolved
                        ? 'bg-slate-950/60 border-slate-800 opacity-60'
                        : alert.severity === 'CRITICAL'
                        ? 'bg-gradient-to-r from-rose-950/60 via-slate-900 to-slate-900 border-rose-800/80 shadow-md shadow-rose-950/30'
                        : alert.severity === 'HIGH'
                        ? 'bg-gradient-to-r from-orange-950/50 via-slate-900 to-slate-900 border-orange-800/80'
                        : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start space-x-2.5">
                        <div
                          className={`p-1.5 rounded-lg shrink-0 mt-0.5 border ${
                            alert.resolved
                              ? 'bg-slate-800 text-slate-400 border-slate-700'
                              : alert.severity === 'CRITICAL'
                              ? 'bg-rose-500/20 text-rose-400 border-rose-500/30 animate-pulse'
                              : 'bg-orange-500/20 text-orange-400 border-orange-500/30'
                          }`}
                        >
                          <ShieldAlert className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-white text-xs">{alert.title}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-bold ${
                                alert.resolved
                                  ? 'bg-slate-800 text-slate-400'
                                  : alert.severity === 'CRITICAL'
                                  ? 'bg-rose-950 text-rose-300 border border-rose-800'
                                  : 'bg-orange-950 text-orange-300 border border-orange-800'
                              }`}
                            >
                              {alert.severity}
                            </span>
                            {alert.resolved && (
                              <span className="px-1.5 py-0.5 rounded font-mono text-[9px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                                RESOLVED
                              </span>
                            )}
                          </div>
                          <p className="text-slate-300 text-xs mt-1">{alert.details}</p>
                        </div>
                      </div>

                      {!alert.resolved && onResolveAlert && (
                        <button
                          id={`btn-guard-resolve-${alert.id}`}
                          onClick={() => onResolveAlert(alert.id)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs flex items-center space-x-1 shrink-0 transition"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Resolve</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-800/80">
                      <span>📍 {alert.location} • {alert.timestamp}</span>
                      {alert.telemetryMetric && (
                        <span className="text-rose-300">
                          {alert.telemetryMetric.label}: {alert.telemetryMetric.value}
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3. ACCOUNTANT DASHBOARD
  if (userRole === 'ACCOUNTANT') {
    const totalCollected = invoices
      .filter((i) => i.status === 'PAID')
      .reduce((acc, curr) => acc + curr.amount, 0);

    const totalOutstanding = invoices
      .filter((i) => i.status !== 'PAID')
      .reduce((acc, curr) => acc + curr.amount, 0);

    return (
      <div className="p-6 space-y-6 text-slate-200">
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-400 border border-indigo-800 text-[10px] font-mono font-bold uppercase">
                Society Financial Desk
              </span>
              <span className="text-xs text-slate-400 font-mono">GSTIN: 29AABCS1429B1Z0</span>
            </div>
            <h1 className="text-2xl font-bold text-white mt-1">
              Society Rupee Ledger & GST Invoicing Hub
            </h1>
            <p className="text-xs text-slate-400">
              Maintenance Fees • Water & Utility Charges • Defaulters & UPI Payment Reminders
            </p>
          </div>

          <button
            onClick={() => onTabChange('REPORTS')}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export GST Financial Ledger</span>
          </button>
        </div>

        {/* Financial KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">Total Revenue Collected (Aug)</span>
            <span className="text-2xl font-bold text-emerald-400 font-mono">₹{totalCollected.toLocaleString('en-IN')}</span>
            <span className="text-[10px] text-emerald-400/80 font-mono block">Auto Receipts Issued</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">Outstanding Defaulter Dues</span>
            <span className="text-2xl font-bold text-amber-400 font-mono">₹{totalOutstanding.toLocaleString('en-IN')}</span>
            <span className="text-[10px] text-amber-400/80 font-mono block">3 Flats Pending Payment</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">GST 18% Tax Liability</span>
            <span className="text-2xl font-bold text-indigo-400 font-mono">₹{(totalCollected * 0.18).toLocaleString('en-IN')}</span>
            <span className="text-[10px] text-slate-400 font-mono block">Quarterly Filing Ready</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">Monthly SWA Operating Budget</span>
            <span className="text-2xl font-bold text-white font-mono">₹14,50,000</span>
            <span className="text-[10px] text-slate-400 font-mono block">Reserve Surplus: ₹8.4L</span>
          </div>
        </div>

        {/* Ledger Table & Payment Reminders */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-sm text-white">August 2026 Flat Maintenance Ledger & UPI Reminders</h3>

          <div className="space-y-3">
            {invoices.map((inv) => (
              <div key={inv.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs text-indigo-400 font-bold">{inv.invoiceNumber}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-white text-xs font-bold">
                      Flat {inv.flatNumber} ({inv.residentName})
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      inv.status === 'PAID' ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'
                    }`}>
                      {inv.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 font-mono">
                    Breakdown: Maint ₹{inv.breakdown.maintenanceFee} | Water ₹{inv.breakdown.waterCharges} | Power ₹{inv.breakdown.electricityCharges}
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="text-base font-bold font-mono text-white">₹{inv.amount.toLocaleString('en-IN')}</span>
                  {inv.status !== 'PAID' && (
                    <button
                      onClick={() => handleSendReminder(inv.flatNumber, inv.residentName, '9876543210')}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{reminderSentFlat === inv.flatNumber ? 'WhatsApp Sent ✓' : 'Send Payment Link'}</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 4. MAINTENANCE STAFF / UTILITY ENGINEER DASHBOARD
  if (userRole === 'MAINTENANCE_STAFF') {
    return (
      <div className="p-6 space-y-6 text-slate-200">
        <div className="bg-gradient-to-r from-slate-900 via-sky-950/60 to-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full bg-sky-950 text-sky-400 border border-sky-800 text-[10px] font-mono font-bold uppercase">
                Utility & Infrastructure Engineering
              </span>
              <span className="text-xs text-slate-400 font-mono">Technician: Ramesh (Plumbing & Hydro)</span>
            </div>
            <h1 className="text-2xl font-bold text-white mt-1">
              Smart Water, Rainwater Harvesting & Power Station
            </h1>
            <p className="text-xs text-slate-400">
              Overhead Tank Telemetry • Subterranean Rainwater Storage (58.5k L) • Work Orders
            </p>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => onTabChange('WATER_MANAGEMENT')}
              className="px-4 py-2 bg-sky-600 text-white font-bold rounded-xl text-xs"
            >
              Hydro Control Room
            </button>
          </div>
        </div>

        {/* Tank Telemetry Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">Overhead Reservoir Level</span>
            <span className="text-2xl font-bold text-sky-400 font-mono">36,900 L (82%)</span>
            <span className="text-[10px] text-emerald-400 font-mono block">Solenoid Valve OPEN</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">Rainwater Harvesting Storage</span>
            <span className="text-2xl font-bold text-cyan-400 font-mono">58,500 L (78%)</span>
            <span className="text-[10px] text-cyan-400/80 font-mono block">Charcoal Filter ACTIVE</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">Pipeline Pressure</span>
            <span className="text-2xl font-bold text-emerald-400 font-mono">3.4 BAR</span>
            <span className="text-[10px] text-slate-400 font-mono block">Flow: 142 Liters/min</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">Solar Generation Today</span>
            <span className="text-2xl font-bold text-amber-400 font-mono">255 kWh</span>
            <span className="text-[10px] text-amber-400/80 font-mono block">Inverter #2 Active</span>
          </div>
        </div>

        {/* Assigned Job Tickets */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-sm text-white">Assigned Maintenance Work Orders</h3>
          <div className="space-y-3">
            {complaints.map((c) => (
              <div key={c.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 flex justify-between items-center">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-xs text-white">Flat {c.flatNumber} • {c.title}</span>
                    <span className="px-2 py-0.5 rounded text-[9px] bg-amber-950 text-amber-400 font-mono font-bold">
                      {c.priority} PRIORITY
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{c.description}</p>
                </div>
                <button
                  onClick={() => alert(`Marked job ${c.id} resolved`)}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs"
                >
                  Mark Resolved
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 5. SOCIETY ADMIN DASHBOARD (RWA President)
  if (userRole === 'SOCIETY_ADMIN') {
    return (
      <div className="p-6 space-y-6 text-slate-200">
        <div className="bg-gradient-to-r from-slate-900 via-cyan-950/60 to-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800 text-[10px] font-mono font-bold uppercase">
                RWA Executive Board
              </span>
              <span className="text-xs text-slate-400 font-mono">Green Valley Heights CHS</span>
            </div>
            <h1 className="text-2xl font-bold text-white mt-1">
              Society Executive Command Center
            </h1>
            <p className="text-xs text-slate-400">
              Township 3D Digital Twin • Maintenance Revenues • Energy & Water Conservation Index
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowBroadcastModal(true)}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-2"
            >
              <Bell className="w-4 h-4" />
              <span>Broadcast Emergency Notice</span>
            </button>
            <button
              onClick={() => onTabChange('DIGITAL_TWIN')}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs flex items-center space-x-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Launch 3D Digital Twin</span>
            </button>
          </div>
        </div>

        {/* Executive Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">Flats Occupancy</span>
            <span className="text-2xl font-bold text-white font-mono">89 / 96 Flats</span>
            <span className="text-[10px] text-emerald-400 font-mono block">92.7% Occupied</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">Total August Collections</span>
            <span className="text-2xl font-bold text-emerald-400 font-mono">₹18,50,000</span>
            <span className="text-[10px] text-slate-400 font-mono block">92.8% Compliance Rate</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">Water Conserved Today</span>
            <span className="text-2xl font-bold text-sky-400 font-mono">14,160 L</span>
            <span className="text-[10px] text-sky-400/80 font-mono block">RWH System Harvesting</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">Community Health Index</span>
            <span className="text-2xl font-bold text-cyan-400 font-mono">98.4 / 100</span>
            <span className="text-[10px] text-slate-400 font-mono block">Platinum Eco-Rating</span>
          </div>
        </div>

        {/* Emergency Broadcast Modal */}
        {showBroadcastModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#0d1526] border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 text-slate-200">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="font-bold text-base text-white">Broadcast Emergency Society Notice</h3>
                <button onClick={() => setShowBroadcastModal(false)} className="text-slate-400">✕</button>
              </div>

              {!broadcastSent ? (
                <div className="space-y-4">
                  <p className="text-xs text-slate-400">
                    This will send an instant SMS & App Push notification to all 96 flat owners and residents.
                  </p>
                  <textarea
                    rows={3}
                    placeholder="e.g. Mandatory Water Tank Cleaning scheduled tomorrow 10 AM - 2 PM."
                    value={broadcastMessage}
                    onChange={(e) => setBroadcastMessage(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white"
                  />
                  <div className="flex justify-end space-x-2">
                    <button onClick={() => setShowBroadcastModal(false)} className="px-4 py-2 bg-slate-800 text-xs rounded-xl">Cancel</button>
                    <button
                      onClick={() => { setBroadcastSent(true); setTimeout(() => { setShowBroadcastModal(false); setBroadcastSent(false); }, 2000); }}
                      className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs rounded-xl"
                    >
                      Broadcast Now
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4 text-emerald-400 font-bold text-sm">
                  ✅ Emergency Broadcast Sent to All Residents!
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // 6. FACILITY MANAGER DASHBOARD
  if (userRole === 'FACILITY_MANAGER') {
    return (
      <div className="p-6 space-y-6 text-slate-200">
        <div className="bg-gradient-to-r from-slate-900 via-purple-950/60 to-slate-900 border border-slate-800 rounded-2xl p-6 flex justify-between items-center shadow-xl">
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-purple-950 text-purple-400 border border-purple-800 text-[10px] font-mono font-bold uppercase">
              Estate & Asset Management
            </span>
            <h1 className="text-2xl font-bold text-white mt-1">Facility Operations Command</h1>
            <p className="text-xs text-slate-400">AMC Contracts • Vendor Maintenance • IoT Nodes Health</p>
          </div>
          <button onClick={() => onTabChange('IOT_MANAGEMENT')} className="px-4 py-2 bg-purple-600 text-white font-bold rounded-xl text-xs">
            IoT Hardware Nodes
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">ESP32 Controllers</span>
            <span className="text-2xl font-bold text-emerald-400 font-mono">6 / 6 ONLINE</span>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">Elevator AMC Status</span>
            <span className="text-2xl font-bold text-sky-400 font-mono">3 / 3 OTIS OK</span>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">DG Backup Generator</span>
            <span className="text-2xl font-bold text-amber-400 font-mono">100% READY</span>
          </div>
        </div>
      </div>
    );
  }

  // 7. VISITOR DASHBOARD
  if (userRole === 'VISITOR') {
    return (
      <div className="p-6 space-y-6 text-slate-200">
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 max-w-xl mx-auto shadow-xl text-center">
          <span className="px-3 py-1 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 text-xs font-mono font-bold">
            GUEST GATE ENTRY PASS
          </span>
          <h1 className="text-2xl font-bold text-white">Green Valley Heights CHS</h1>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-3">
            <span className="text-xs text-slate-400 font-mono uppercase block">Show this Code to Gate 1 Security</span>
            <div className="text-4xl font-mono font-bold text-cyan-400 tracking-widest bg-cyan-950/40 py-3 rounded-xl border border-cyan-800/60">
              NX-7821
            </div>
            <div className="text-xs text-slate-300">
              Destination: <strong>Tower A • Flat A-101</strong> (Vikram Sharma)
            </div>
          </div>

          <div className="text-left bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 text-xs space-y-2">
            <span className="font-bold text-white block">Campus Navigation:</span>
            <p className="text-slate-400">• Tower A (Alpha) is the first building on your right past Gate 1.</p>
            <p className="text-slate-400">• Visitor Parking Zone is available near Basement B1 Elevator A.</p>
          </div>
        </div>
      </div>
    );
  }

  // 8. SUPER ADMIN / DEFAULT DASHBOARD
  return (
    <div className="p-6 space-y-6 text-slate-200">
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800 text-[10px] font-mono font-bold uppercase">
            Platform Master Console
          </span>
          <h1 className="text-2xl font-bold text-white mt-1">Smart Community Operating System</h1>
          <p className="text-xs text-slate-400">Full Unrestricted System Architecture & Digital Twin Access</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={() => onTabChange('DIGITAL_TWIN')} className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs flex items-center space-x-1">
            <Sparkles className="w-4 h-4" />
            <span>Launch 3D Digital Twin</span>
          </button>
          <button onClick={() => onTabChange('PAYMENTS')} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center space-x-1">
            <CreditCard className="w-4 h-4" />
            <span>Financial Ledger (₹)</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <span className="text-[10px] text-slate-500 font-mono uppercase block">Total August Revenue</span>
          <span className="text-2xl font-bold text-emerald-400 font-mono">₹18,50,000</span>
          <span className="text-[10px] text-slate-400 font-mono block">100% Inr Localized</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <span className="text-[10px] text-slate-500 font-mono uppercase block">Overhead Tank Level</span>
          <span className="text-2xl font-bold text-sky-400 font-mono">36,900 L (82%)</span>
          <span className="text-[10px] text-sky-400/80 font-mono block">RWH System Active</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <span className="text-[10px] text-slate-500 font-mono uppercase block">Gate LPR Cameras</span>
          <span className="text-2xl font-bold text-emerald-400 font-mono">2 / 2 ONLINE</span>
          <span className="text-[10px] text-slate-400 font-mono block">MH 12 PQ 4821 Logged</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
          <span className="text-[10px] text-slate-500 font-mono uppercase block">IoT Nodes Fleet</span>
          <span className="text-2xl font-bold text-purple-400 font-mono">6 ESP32 ACTIVE</span>
          <span className="text-[10px] text-slate-400 font-mono block">0.4s Mesh Latency</span>
        </div>
      </div>
    </div>
  );
};
