import React, { useState, useMemo } from 'react';
import { ParkingSlot, ParkingSlotStatus, ParkingSlotType, VisitorLog, UserRole } from '../../types';
import { INITIAL_PARKING_SLOTS } from '../../data/mockData';
import {
  Car,
  Zap,
  Shield,
  Search,
  Sparkles,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Clock,
  User,
  Building,
  Sliders,
  Filter,
  Boxes,
  Compass,
  QrCode,
  Lock,
  Unlock,
  Radio,
  Plus,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Info,
  Layers,
  ArrowRight,
  Check
} from 'lucide-react';

interface SmartParkingViewProps {
  parkingSlots?: ParkingSlot[];
  slots?: ParkingSlot[];
  onUpdateParkingSlot?: (slot: ParkingSlot) => void;
  onUpdateSlot?: (slot: ParkingSlot) => void;
  visitorLogs?: VisitorLog[];
  onOpenDigitalTwin?: (slotId?: string) => void;
  currentUserRole?: UserRole;
  currentResidentFlat?: string;
  onSelectSlotForTwin?: (slotId: string) => void;
  selectedSlotId?: string | null;
}

export const SmartParkingView: React.FC<SmartParkingViewProps> = ({
  parkingSlots: propSlots,
  slots,
  onUpdateParkingSlot,
  onUpdateSlot,
  visitorLogs = [],
  onOpenDigitalTwin,
  currentUserRole = 'SUPER_ADMIN',
  currentResidentFlat = 'A-101',
  onSelectSlotForTwin,
  selectedSlotId,
}) => {
  const parkingSlots = (propSlots || slots || INITIAL_PARKING_SLOTS);
  const handleUpdate = onUpdateParkingSlot || onUpdateSlot || (() => {});
  // Filters & Searching
  const [selectedZoneFilter, setSelectedZoneFilter] = useState<'ALL' | 'SURFACE_VISITOR' | 'PODIUM_A' | 'PODIUM_B' | 'BASEMENT_B1'>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'ALL' | ParkingSlotStatus>('ALL');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<'ALL' | ParkingSlotType>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected slot for modal / drawer inspection & editing
  const [inspectingSlot, setInspectingSlot] = useState<ParkingSlot | null>(null);

  // "Find available parking" state & recommendation toast
  const [recommendedSlot, setRecommendedSlot] = useState<ParkingSlot | null>(null);
  const [finderMessage, setFinderMessage] = useState<string | null>(null);

  // Visitor Assignment Modal State
  const [visitorAssignModalSlot, setVisitorAssignModalSlot] = useState<ParkingSlot | null>(null);
  const [selectedVisitorForSlot, setSelectedVisitorForSlot] = useState<string>('');

  // Quick Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Telemetry Calculations
  const stats = useMemo(() => {
    const totalSpaces = parkingSlots.length;
    const available = parkingSlots.filter((s) => s.status === 'AVAILABLE').length;
    const occupied = parkingSlots.filter((s) => s.status === 'OCCUPIED').length;
    const reserved = parkingSlots.filter((s) => s.status === 'RESERVED').length;
    const maintenance = parkingSlots.filter((s) => s.status === 'MAINTENANCE').length;

    const visitorSlots = parkingSlots.filter((s) => s.type === 'VISITOR');
    const visitorTotal = visitorSlots.length;
    const visitorAvailable = visitorSlots.filter((s) => s.status === 'AVAILABLE').length;
    const visitorOccupied = visitorSlots.filter((s) => s.status === 'OCCUPIED').length;

    const evSlots = parkingSlots.filter((s) => s.type === 'EV_CHARGING');
    const evTotal = evSlots.length;
    const evAvailable = evSlots.filter((s) => s.status === 'AVAILABLE').length;
    const evCharging = evSlots.filter((s) => s.evChargingStatus === 'CHARGING').length;

    const occupancyRate = totalSpaces > 0 ? Math.round((occupied / totalSpaces) * 100) : 0;

    return {
      totalSpaces,
      available,
      occupied,
      reserved,
      maintenance,
      visitorTotal,
      visitorAvailable,
      visitorOccupied,
      evTotal,
      evAvailable,
      evCharging,
      occupancyRate,
    };
  }, [parkingSlots]);

  // Filtered parking slots
  const filteredSlots = useMemo(() => {
    return parkingSlots.filter((slot) => {
      if (selectedZoneFilter !== 'ALL' && slot.zone !== selectedZoneFilter) return false;
      if (selectedStatusFilter !== 'ALL' && slot.status !== selectedStatusFilter) return false;
      if (selectedTypeFilter !== 'ALL' && slot.type !== selectedTypeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesSlot = slot.slotNumber.toLowerCase().includes(q);
        const matchesPlate = slot.occupiedByVehicle?.toLowerCase().includes(q);
        const matchesFlat = slot.assignedFlat?.toLowerCase().includes(q);
        const matchesResident = slot.assignedResident?.toLowerCase().includes(q);
        const matchesVisitor = slot.occupiedByVisitorName?.toLowerCase().includes(q);
        if (!matchesSlot && !matchesPlate && !matchesFlat && !matchesResident && !matchesVisitor) {
          return false;
        }
      }
      return true;
    });
  }, [parkingSlots, selectedZoneFilter, selectedStatusFilter, selectedTypeFilter, searchQuery]);

  // "Find Available Parking" Algorithm
  const handleFindAvailableParking = (criteria: 'ANY' | 'VISITOR' | 'EV' | 'TOWER_A' | 'TOWER_B') => {
    let candidateSlots = parkingSlots.filter((s) => s.status === 'AVAILABLE');

    if (criteria === 'VISITOR') {
      candidateSlots = candidateSlots.filter((s) => s.type === 'VISITOR' || s.zone === 'SURFACE_VISITOR');
    } else if (criteria === 'EV') {
      candidateSlots = candidateSlots.filter((s) => s.type === 'EV_CHARGING' || s.zone === 'BASEMENT_B1');
    } else if (criteria === 'TOWER_A') {
      candidateSlots = candidateSlots.filter((s) => s.zone === 'PODIUM_A');
    } else if (criteria === 'TOWER_B') {
      candidateSlots = candidateSlots.filter((s) => s.zone === 'PODIUM_B');
    }

    if (candidateSlots.length === 0) {
      setFinderMessage(`No available slots found for category: ${criteria}. Try another zone.`);
      setRecommendedSlot(null);
      return;
    }

    // Pick optimal slot
    const bestSlot = candidateSlots[0];
    setRecommendedSlot(bestSlot);
    setInspectingSlot(bestSlot);

    if (onSelectSlotForTwin) {
      onSelectSlotForTwin(bestSlot.id);
    }

    const label =
      criteria === 'VISITOR'
        ? `Surface Visitor Slot ${bestSlot.slotNumber}`
        : criteria === 'EV'
        ? `EV Supercharger Slot ${bestSlot.slotNumber} (Level 2 AC / Fast DC)`
        : criteria === 'TOWER_A'
        ? `Podium Tower A Slot ${bestSlot.slotNumber}`
        : criteria === 'TOWER_B'
        ? `Podium Tower B Slot ${bestSlot.slotNumber}`
        : `Nearest Open Spot ${bestSlot.slotNumber} (${bestSlot.zoneLabel})`;

    setFinderMessage(`✨ Recommended: ${label} is currently AVAILABLE!`);
    showToast(`Found available parking: Slot ${bestSlot.slotNumber}`);
  };

  // Quick Status Toggle Handler
  const handleUpdateStatus = (slotId: string, nextStatus: ParkingSlotStatus) => {
    const slot = parkingSlots.find((s) => s.id === slotId);
    if (!slot) return;

    const updated: ParkingSlot = {
      ...slot,
      status: nextStatus,
      lastStatusChange: 'Just now',
      ...(nextStatus === 'AVAILABLE'
        ? {
            occupiedByVehicle: undefined,
            occupiedByVisitorName: undefined,
            occupiedByVisitorPhone: undefined,
            visitorPassCode: undefined,
            visitorLogId: undefined,
            evChargingStatus: slot.type === 'EV_CHARGING' ? 'IDLE' : undefined,
            evPowerKw: slot.type === 'EV_CHARGING' ? 0 : undefined,
          }
        : {}),
    };

    handleUpdate(updated);
    if (inspectingSlot?.id === slotId) {
      setInspectingSlot(updated);
    }
    showToast(`Slot ${slot.slotNumber} updated to ${nextStatus}`);
  };

  // Connect Visitor to Parking Slot
  const handleAssignVisitorToSlot = (slot: ParkingSlot, visitorLogId: string) => {
    const visitor = visitorLogs.find((v) => v.id === visitorLogId);
    if (!visitor) return;

    const updated: ParkingSlot = {
      ...slot,
      status: 'OCCUPIED',
      occupiedByVisitorName: visitor.visitorName,
      occupiedByVisitorPhone: visitor.visitorPhone,
      occupiedByVehicle: visitor.vehicleNumber || 'MH 02 VISITOR',
      assignedFlat: visitor.flatNumber,
      visitorPassCode: visitor.passCode,
      visitorLogId: visitor.id,
      lastStatusChange: 'Just now',
    };

    handleUpdate(updated);
    setVisitorAssignModalSlot(null);
    setSelectedVisitorForSlot('');
    showToast(`Assigned ${slot.slotNumber} to Visitor ${visitor.visitorName} (Pass ${visitor.passCode})`);
  };

  // Resident's own assigned slots
  const residentAssignedSlots = useMemo(() => {
    if (currentUserRole !== 'RESIDENT') return [];
    return parkingSlots.filter((s) => s.assignedFlat === currentResidentFlat);
  }, [parkingSlots, currentUserRole, currentResidentFlat]);

  return (
    <div className="p-4 sm:p-6 space-y-6 text-slate-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-600 text-slate-950 px-4 py-2.5 rounded-xl font-bold text-xs shadow-2xl flex items-center space-x-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800 text-[10px] font-mono font-bold uppercase tracking-wider">
              Smart Parking & Digital Twin Hub
            </span>
            <span className="flex items-center space-x-1 text-[10px] font-mono text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>ESP32 Ultrasonic Grid Active</span>
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center space-x-2">
            <Car className="w-6 h-6 text-cyan-400" />
            <span>Township Smart Parking Management</span>
          </h1>
          <p className="text-xs text-slate-400">
            Real-time Slot Telemetry • Visitor Pass Auto-Allocation • EV Fast Chargers • 3D Spatial Twin Integration
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center flex-wrap gap-2">
          {onOpenDigitalTwin && (
            <button
              id="btn-parking-open-digital-twin"
              onClick={() => onOpenDigitalTwin(selectedSlotId || undefined)}
              className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs flex items-center space-x-2 shadow-lg transition"
            >
              <Boxes className="w-4 h-4" />
              <span>View in 3D Digital Twin</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards: Total, Available, Occupied, Reserved, Visitor, EV */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* 1. Total Spaces */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-500 font-mono uppercase">Total Spaces</span>
            <Car className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{stats.totalSpaces}</div>
          <span className="text-[10px] text-slate-400 font-mono block">4 Township Zones</span>
        </div>

        {/* 2. Available */}
        <div className="bg-slate-900/90 border border-emerald-900/40 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-emerald-400 font-mono uppercase">Available</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 font-mono">{stats.available}</div>
          <span className="text-[10px] text-emerald-400/80 font-mono block">Ready to Park</span>
        </div>

        {/* 3. Occupied */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-blue-400 font-mono uppercase">Occupied</span>
            <Car className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-blue-400 font-mono">{stats.occupied}</div>
          <span className="text-[10px] text-slate-400 font-mono block">{stats.occupancyRate}% Occupancy</span>
        </div>

        {/* 4. Reserved */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-amber-400 font-mono uppercase">Reserved</span>
            <Lock className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400 font-mono">{stats.reserved}</div>
          <span className="text-[10px] text-amber-400/80 font-mono block">Allocated Bays</span>
        </div>

        {/* 5. Visitor Parking */}
        <div className="bg-slate-900/90 border border-purple-900/40 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-purple-400 font-mono uppercase">Visitor Parking</span>
            <User className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-purple-400 font-mono">
            {stats.visitorAvailable} <span className="text-xs text-slate-500 font-normal">/ {stats.visitorTotal} Open</span>
          </div>
          <span className="text-[10px] text-purple-400/80 font-mono block">Gate 1 Surface Lot</span>
        </div>

        {/* 6. EV Charging */}
        <div className="bg-slate-900/90 border border-cyan-900/40 rounded-2xl p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-cyan-400 font-mono uppercase">EV Stations</span>
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-cyan-400 font-mono">
            {stats.evAvailable} <span className="text-xs text-slate-500 font-normal">/ {stats.evTotal} Open</span>
          </div>
          <span className="text-[10px] text-cyan-400/80 font-mono block">{stats.evCharging} Active Charging</span>
        </div>
      </div>

      {/* Resident Assigned Parking Card (Shown for Residents) */}
      {currentUserRole === 'RESIDENT' && (
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950/30 to-slate-900 border border-emerald-900/50 rounded-2xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <Building className="w-4 h-4 text-emerald-400" />
              <span className="font-bold text-sm text-white">Your Assigned Parking • Flat {currentResidentFlat}</span>
            </div>
            <span className="text-xs text-emerald-400 font-mono">Resident Pass Active ✓</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {residentAssignedSlots.length > 0 ? (
              residentAssignedSlots.map((slot) => (
                <div
                  key={slot.id}
                  className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 text-xs font-mono font-bold">
                        Slot {slot.slotNumber}
                      </span>
                      <span className="text-xs font-bold text-white">{slot.zoneLabel}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-mono">
                      Vehicle: {slot.occupiedByVehicle || 'Registered to Flat'} • Status: {slot.status}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      if (onSelectSlotForTwin) onSelectSlotForTwin(slot.id);
                      if (onOpenDigitalTwin) onOpenDigitalTwin(slot.id);
                    }}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-medium flex items-center space-x-1 transition"
                  >
                    <Boxes className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Locate in 3D</span>
                  </button>
                </div>
              ))
            ) : (
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-400">
                Default assigned slot: Podium Slot A-01 (Tower A). Contact Facility Desk for additional EV slot requests.
              </div>
            )}

            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-xs text-white block">Expecting a Visitor / Guest?</span>
                <span className="text-[11px] text-slate-400">{stats.visitorAvailable} Visitor parking spaces currently open at Gate 1</span>
              </div>
              <button
                onClick={() => handleFindAvailableParking('VISITOR')}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs flex items-center space-x-1"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Find Guest Spot</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* "FIND AVAILABLE PARKING" AI SMART LOCATOR BAR */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <h2 className="font-bold text-sm text-white">Find Available Parking</h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">1-Click Smart Bay Recommendation</span>
        </div>

        {/* Quick Search Preset Buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            id="btn-find-any-parking"
            onClick={() => handleFindAvailableParking('ANY')}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow transition"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Find Any Available Spot</span>
          </button>

          <button
            id="btn-find-visitor-parking"
            onClick={() => handleFindAvailableParking('VISITOR')}
            className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow transition"
          >
            <User className="w-3.5 h-3.5" />
            <span>Find Visitor Parking ({stats.visitorAvailable} Open)</span>
          </button>

          <button
            id="btn-find-ev-parking"
            onClick={() => handleFindAvailableParking('EV')}
            className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow transition"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Find EV Fast Charger ({stats.evAvailable} Open)</span>
          </button>

          <button
            id="btn-find-tower-a-parking"
            onClick={() => handleFindAvailableParking('TOWER_A')}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl text-xs flex items-center space-x-1.5 transition"
          >
            <Building className="w-3.5 h-3.5 text-emerald-400" />
            <span>Find Near Tower A</span>
          </button>

          <button
            id="btn-find-tower-b-parking"
            onClick={() => handleFindAvailableParking('TOWER_B')}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl text-xs flex items-center space-x-1.5 transition"
          >
            <Building className="w-3.5 h-3.5 text-blue-400" />
            <span>Find Near Tower B</span>
          </button>
        </div>

        {/* Recommendation Callout */}
        {finderMessage && (
          <div className="p-3.5 bg-cyan-950/40 border border-cyan-800/80 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center space-x-2 text-cyan-200">
              <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>{finderMessage}</span>
            </div>

            {recommendedSlot && (
              <div className="flex items-center space-x-2 shrink-0">
                <button
                  onClick={() => setInspectingSlot(recommendedSlot)}
                  className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold rounded-lg text-xs"
                >
                  View Details
                </button>
                {onOpenDigitalTwin && (
                  <button
                    onClick={() => {
                      if (onSelectSlotForTwin) onSelectSlotForTwin(recommendedSlot.id);
                      onOpenDigitalTwin(recommendedSlot.id);
                    }}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg text-xs flex items-center space-x-1"
                  >
                    <Boxes className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Highlight in Digital Twin</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Zone Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setSelectedZoneFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg transition ${
                selectedZoneFilter === 'ALL' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              All Zones ({parkingSlots.length})
            </button>
            <button
              onClick={() => setSelectedZoneFilter('SURFACE_VISITOR')}
              className={`px-3 py-1.5 rounded-lg transition ${
                selectedZoneFilter === 'SURFACE_VISITOR' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Surface Visitor Lot (8)
            </button>
            <button
              onClick={() => setSelectedZoneFilter('PODIUM_A')}
              className={`px-3 py-1.5 rounded-lg transition ${
                selectedZoneFilter === 'PODIUM_A' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Podium Tower A (8)
            </button>
            <button
              onClick={() => setSelectedZoneFilter('PODIUM_B')}
              className={`px-3 py-1.5 rounded-lg transition ${
                selectedZoneFilter === 'PODIUM_B' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Podium Tower B (8)
            </button>
            <button
              onClick={() => setSelectedZoneFilter('BASEMENT_B1')}
              className={`px-3 py-1.5 rounded-lg transition ${
                selectedZoneFilter === 'BASEMENT_B1' ? 'bg-cyan-600 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Basement EV Grid (8)
            </button>
          </div>

          {/* Search Input */}
          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search Slot, Vehicle #, Flat..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Secondary Status & Type Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-500 font-mono text-[10px] uppercase">Status Filter:</span>
            {(['ALL', 'AVAILABLE', 'OCCUPIED', 'RESERVED', 'MAINTENANCE'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setSelectedStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition ${
                  selectedStatusFilter === st
                    ? 'bg-slate-800 text-white font-bold border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-slate-500 font-mono text-[10px] uppercase">Type:</span>
            {(['ALL', 'VISITOR', 'RESIDENT', 'EV_CHARGING'] as const).map((tp) => (
              <button
                key={tp}
                onClick={() => setSelectedTypeFilter(tp)}
                className={`px-2 py-0.5 rounded text-[10px] font-mono transition ${
                  selectedTypeFilter === tp
                    ? 'bg-cyan-950 text-cyan-400 border border-cyan-800 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tp}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SPATIAL PARKING MAP / INTERACTIVE LAYOUT */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Spatial Parking Layout & Bay Telemetry</span>
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            Showing {filteredSlots.length} of {parkingSlots.length} Slots
          </span>
        </div>

        {/* Parking Bay Spatial Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredSlots.map((slot) => {
            const isAvailable = slot.status === 'AVAILABLE';
            const isOccupied = slot.status === 'OCCUPIED';
            const isReserved = slot.status === 'RESERVED';
            const isSelected = selectedSlotId === slot.id || inspectingSlot?.id === slot.id;

            return (
              <div
                key={slot.id}
                id={`parking-bay-${slot.slotNumber.toLowerCase()}`}
                onClick={() => {
                  setInspectingSlot(slot);
                  if (onSelectSlotForTwin) onSelectSlotForTwin(slot.id);
                }}
                className={`cursor-pointer rounded-2xl p-4 border transition duration-200 flex flex-col justify-between space-y-3 relative overflow-hidden ${
                  isSelected
                    ? 'bg-cyan-950/40 border-cyan-400 shadow-xl shadow-cyan-950/50 ring-2 ring-cyan-400/40'
                    : isAvailable
                    ? 'bg-slate-900/90 border-emerald-800/40 hover:border-emerald-500'
                    : isOccupied
                    ? 'bg-slate-900/90 border-slate-800 hover:border-blue-500'
                    : 'bg-slate-900/90 border-amber-800/40 hover:border-amber-500'
                }`}
              >
                {/* Header: Slot #, Type Pill, Status Beacon */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-lg font-mono font-bold text-white tracking-wider">
                        {slot.slotNumber}
                      </span>
                      {slot.type === 'EV_CHARGING' ? (
                        <span className="p-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                          <Zap className="w-3 h-3" />
                        </span>
                      ) : slot.type === 'VISITOR' ? (
                        <span className="p-1 rounded bg-purple-950 text-purple-400 border border-purple-800">
                          <User className="w-3 h-3" />
                        </span>
                      ) : slot.type === 'HANDICAPPED' ? (
                        <span className="p-1 rounded bg-blue-950 text-blue-400 border border-blue-800">
                          <Shield className="w-3 h-3" />
                        </span>
                      ) : (
                        <span className="p-1 rounded bg-slate-800 text-slate-400">
                          <Car className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono block">{slot.zoneLabel}</span>
                  </div>

                  {/* Status Pill */}
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider flex items-center space-x-1 ${
                      isAvailable
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : isOccupied
                        ? 'bg-blue-950 text-blue-400 border border-blue-800'
                        : isReserved
                        ? 'bg-amber-950 text-amber-400 border border-amber-800'
                        : 'bg-red-950 text-red-400 border border-red-800'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isAvailable ? 'bg-emerald-400' : isOccupied ? 'bg-blue-400' : 'bg-amber-400'
                      }`}
                    ></span>
                    <span>{slot.status}</span>
                  </span>
                </div>

                {/* Bay Body Details */}
                <div className="space-y-1.5 text-xs">
                  {isAvailable ? (
                    <div className="p-2.5 bg-emerald-950/20 rounded-xl border border-emerald-900/30 text-emerald-300 font-mono text-[11px] flex items-center justify-between">
                      <span>✓ Open Space</span>
                      <span className="text-[10px] text-emerald-400/80">{slot.sensorNodeId}</span>
                    </div>
                  ) : (
                    <div className="space-y-1 bg-slate-950 p-2.5 rounded-xl border border-slate-800/80">
                      {slot.occupiedByVehicle && (
                        <div className="font-mono font-bold text-white text-xs flex items-center justify-between">
                          <span>{slot.occupiedByVehicle}</span>
                          {slot.type === 'EV_CHARGING' && (
                            <span className="text-[10px] text-cyan-400 font-normal">
                              {slot.evChargingStatus === 'CHARGING' ? `⚡ ${slot.evPowerKw} kW` : 'Idle'}
                            </span>
                          )}
                        </div>
                      )}

                      {slot.assignedFlat && (
                        <div className="text-[11px] text-slate-300 flex items-center space-x-1">
                          <Building className="w-3 h-3 text-slate-500" />
                          <span>Flat {slot.assignedFlat}</span>
                          {slot.assignedResident && <span className="text-slate-400">({slot.assignedResident})</span>}
                        </div>
                      )}

                      {slot.occupiedByVisitorName && (
                        <div className="text-[11px] text-purple-300 flex items-center space-x-1">
                          <User className="w-3 h-3 text-purple-400" />
                          <span>Visitor: {slot.occupiedByVisitorName}</span>
                          {slot.visitorPassCode && <span className="font-mono text-[10px] text-purple-400">[{slot.visitorPassCode}]</span>}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Controls */}
                <div className="flex items-center justify-between border-t border-slate-800/80 pt-2 text-[11px]">
                  <span className="text-[10px] text-slate-500 font-mono">{slot.lastStatusChange || 'Active'}</span>

                  <div className="flex items-center space-x-1">
                    {onOpenDigitalTwin && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onSelectSlotForTwin) onSelectSlotForTwin(slot.id);
                          onOpenDigitalTwin(slot.id);
                        }}
                        title="Highlight in Digital Twin"
                        className="p-1 rounded bg-slate-800 hover:bg-cyan-600 text-slate-300 hover:text-white transition"
                      >
                        <Boxes className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setInspectingSlot(slot);
                      }}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-white font-medium text-[10px]"
                    >
                      Manage
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* VISITOR PARKING MANAGEMENT & LINKING PANEL */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h3 className="font-bold text-sm text-white flex items-center space-x-2">
              <User className="w-4 h-4 text-purple-400" />
              <span>Visitor Parking & Pass Coordination</span>
            </h3>
            <p className="text-xs text-slate-400">
              Directly assign open visitor parking bays to incoming guest vehicles & security gate passes
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-1 rounded-xl bg-purple-950 text-purple-400 border border-purple-800 text-xs font-mono font-bold">
              {stats.visitorAvailable} of {stats.visitorTotal} Visitor Bays Open
            </span>
          </div>
        </div>

        {/* Active Visitors with Parking Slots Table / Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {visitorLogs.slice(0, 6).map((v) => {
            const assignedSlot = parkingSlots.find((s) => s.visitorLogId === v.id || s.visitorPassCode === v.passCode);

            return (
              <div key={v.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-white">{v.visitorName}</span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-800 text-cyan-400 font-bold">
                      {v.passCode}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-400 font-mono">
                    Host: Flat {v.flatNumber} • {v.visitorType}
                  </div>

                  <div className="text-[11px] text-slate-300 font-mono">
                    Vehicle: {v.vehicleNumber || 'No plate registered'}
                  </div>
                </div>

                <div className="border-t border-slate-800/80 pt-2 flex items-center justify-between text-xs">
                  {assignedSlot ? (
                    <div className="flex items-center space-x-1 text-emerald-400 font-mono font-bold">
                      <Check className="w-3.5 h-3.5" />
                      <span>Bay {assignedSlot.slotNumber} ({assignedSlot.zoneLabel})</span>
                    </div>
                  ) : (
                    <span className="text-amber-400 font-mono text-[11px]">No Bay Assigned</span>
                  )}

                  {!assignedSlot ? (
                    <button
                      onClick={() => {
                        const openVisitorSlot = parkingSlots.find((s) => s.type === 'VISITOR' && s.status === 'AVAILABLE');
                        if (openVisitorSlot) {
                          handleAssignVisitorToSlot(openVisitorSlot, v.id);
                        } else {
                          showToast('No visitor parking slots currently open');
                        }
                      }}
                      className="px-2.5 py-1 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg text-[11px]"
                    >
                      Auto-Assign Bay
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUpdateStatus(assignedSlot.id, 'AVAILABLE')}
                      className="px-2 py-0.5 bg-slate-800 hover:bg-red-950 text-slate-300 hover:text-red-400 rounded text-[10px]"
                    >
                      Release
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SLOT INSPECTION & MANAGEMENT MODAL */}
      {inspectingSlot && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d1526] border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-5 text-slate-200 shadow-2xl">
            {/* Modal Header */}
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-2xl font-mono font-bold text-white">
                    Slot {inspectingSlot.slotNumber}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                      inspectingSlot.status === 'AVAILABLE'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : inspectingSlot.status === 'OCCUPIED'
                        ? 'bg-blue-950 text-blue-400 border border-blue-800'
                        : 'bg-amber-950 text-amber-400 border border-amber-800'
                    }`}
                  >
                    {inspectingSlot.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{inspectingSlot.zoneLabel}</p>
              </div>

              <button
                onClick={() => setInspectingSlot(null)}
                className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Bay Telemetry & Details Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase block">Slot Category</span>
                <span className="font-bold text-white">{inspectingSlot.type}</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase block">IoT Sensor Node</span>
                <span className="font-bold text-cyan-400">{inspectingSlot.sensorNodeId || 'ESP32-PK-DEFAULT'}</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase block">Occupying Vehicle</span>
                <span className="font-bold text-white">{inspectingSlot.occupiedByVehicle || 'None (Empty)'}</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase block">Assigned Flat / Host</span>
                <span className="font-bold text-emerald-400">
                  {inspectingSlot.assignedFlat ? `Flat ${inspectingSlot.assignedFlat}` : 'Unassigned'}
                </span>
              </div>
            </div>

            {/* EV Telemetry Section if applicable */}
            {inspectingSlot.type === 'EV_CHARGING' && (
              <div className="bg-cyan-950/30 border border-cyan-800/60 rounded-xl p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-cyan-300 flex items-center space-x-1.5">
                    <Zap className="w-4 h-4 text-cyan-400" />
                    <span>OCPP 2.0.1 EV Supercharger State</span>
                  </span>
                  <span className="font-mono text-cyan-400 font-bold">{inspectingSlot.evChargingStatus || 'IDLE'}</span>
                </div>
                <div className="flex items-center justify-between text-slate-300 font-mono text-[11px]">
                  <span>Live Charging Rate:</span>
                  <span className="font-bold text-white">{inspectingSlot.evPowerKw || 0} kW</span>
                </div>
              </div>
            )}

            {/* Quick Status Modifiers */}
            <div className="space-y-2">
              <label className="text-xs text-slate-400 block font-medium">Change Bay Status:</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => handleUpdateStatus(inspectingSlot.id, 'AVAILABLE')}
                  className={`py-2 rounded-xl text-xs font-bold font-mono transition ${
                    inspectingSlot.status === 'AVAILABLE'
                      ? 'bg-emerald-600 text-slate-950'
                      : 'bg-slate-950 border border-slate-800 text-emerald-400 hover:bg-emerald-950/50'
                  }`}
                >
                  Mark AVAILABLE
                </button>

                <button
                  onClick={() => handleUpdateStatus(inspectingSlot.id, 'OCCUPIED')}
                  className={`py-2 rounded-xl text-xs font-bold font-mono transition ${
                    inspectingSlot.status === 'OCCUPIED'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-950 border border-slate-800 text-blue-400 hover:bg-blue-950/50'
                  }`}
                >
                  Mark OCCUPIED
                </button>

                <button
                  onClick={() => handleUpdateStatus(inspectingSlot.id, 'RESERVED')}
                  className={`py-2 rounded-xl text-xs font-bold font-mono transition ${
                    inspectingSlot.status === 'RESERVED'
                      ? 'bg-amber-600 text-slate-950'
                      : 'bg-slate-950 border border-slate-800 text-amber-400 hover:bg-amber-950/50'
                  }`}
                >
                  Mark RESERVED
                </button>
              </div>
            </div>

            {/* Digital Twin Spatial Action */}
            <div className="border-t border-slate-800 pt-4 flex items-center justify-between">
              <button
                onClick={() => setInspectingSlot(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-medium"
              >
                Close
              </button>

              {onOpenDigitalTwin && (
                <button
                  onClick={() => {
                    if (onSelectSlotForTwin) onSelectSlotForTwin(inspectingSlot.id);
                    onOpenDigitalTwin(inspectingSlot.id);
                    setInspectingSlot(null);
                  }}
                  className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 shadow"
                >
                  <Boxes className="w-4 h-4" />
                  <span>Highlight in 3D Digital Twin</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
