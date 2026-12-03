import React, { useState } from 'react';
import { Flat, Building, UserRole, OccupantMember, DomesticStaff, RegisteredVehicle } from '../types';
import {
  Users,
  Home,
  Building2,
  User,
  Phone,
  Mail,
  Car,
  Shield,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  Search,
  Filter,
  Eye,
  X,
  ChevronDown,
  ChevronUp,
  HeartHandshake,
  Droplets,
  Zap,
  LayoutGrid,
  TableProperties,
  Sparkles,
  Info,
  Key,
  BadgePercent,
  Check,
  CreditCard,
  PhoneCall
} from 'lucide-react';

interface FlatResidentsExplorerProps {
  flats: Flat[];
  buildings: Building[];
  userRole: UserRole;
}

export const FlatResidentsExplorer: React.FC<FlatResidentsExplorerProps> = ({
  flats,
  buildings,
  userRole,
}) => {
  const isResidentRole = userRole === 'RESIDENT';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTower, setSelectedTower] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<'ALL' | 'OWNER' | 'TENANT'>('ALL');
  const [selectedTag, setSelectedTag] = useState<'ALL' | 'HAS_STAFF' | 'HAS_VEHICLES' | 'HAS_DUES'>('ALL');
  const [viewMode, setViewMode] = useState<'CARDS' | 'TABLE'>('CARDS');
  const [selectedFlatModal, setSelectedFlatModal] = useState<Flat | null>(null);
  const [expandedOccupants, setExpandedOccupants] = useState<Record<string, boolean>>({});

  // Summary Metrics across all flats
  const totalFlats = flats.length;
  const totalOccupants = flats.reduce(
    (sum, f) => sum + (f.occupants && f.occupants.length > 0 ? f.occupants.length : f.occupantsCount || 1),
    0
  );
  const totalStaff = flats.reduce((sum, f) => sum + (f.domesticStaff?.length || 0), 0);
  const totalVehicles = flats.reduce((sum, f) => sum + (f.vehicles?.length || 0), 0);
  const totalDuesFlats = flats.filter((f) => f.outstandingDues > 0).length;

  const toggleExpandOccupants = (flatId: string) => {
    setExpandedOccupants((prev) => ({
      ...prev,
      [flatId]: !prev[flatId],
    }));
  };

  // Relation format helper
  const getRelationLabel = (rel: OccupantMember['relation']) => {
    switch (rel) {
      case 'PRIMARY': return 'Primary Resident';
      case 'SPOUSE': return 'Spouse';
      case 'CHILD': return 'Child';
      case 'PARENT': return 'Parent';
      case 'ROOMMATE': return 'Roommate';
      case 'TENANT': return 'Tenant';
      case 'RELATIVE': return 'Relative';
      default: return 'Member';
    }
  };

  // Default Towers configuration if buildings prop is empty or needs fallback
  const effectiveBuildings: Building[] = buildings && buildings.length > 0 ? buildings : [
    { id: 'bldg-a', name: 'Tower A (Alpha)', code: 'TWR-A', floors: 8, totalFlats: 32, occupiedFlats: 30, waterConsumptionToday: 4850, electricityConsumptionToday: 320, solarGeneratedToday: 85 },
    { id: 'bldg-b', name: 'Tower B (Beta)', code: 'TWR-B', floors: 8, totalFlats: 32, occupiedFlats: 28, waterConsumptionToday: 4210, electricityConsumptionToday: 295, solarGeneratedToday: 92 },
    { id: 'bldg-c', name: 'Tower C (Gamma)', code: 'TWR-C', floors: 8, totalFlats: 32, occupiedFlats: 31, waterConsumptionToday: 5100, electricityConsumptionToday: 350, solarGeneratedToday: 78 },
    { id: 'bldg-d', name: 'Tower D (Delta)', code: 'TWR-D', floors: 8, totalFlats: 32, occupiedFlats: 29, waterConsumptionToday: 4400, electricityConsumptionToday: 305, solarGeneratedToday: 88 },
  ];

  // Tower naming lookup
  const getTowerLabel = (bldgId: string) => {
    const found = effectiveBuildings.find((b) => b.id === bldgId);
    if (found) return found.name;
    if (bldgId === 'bldg-a') return 'Tower A (Alpha) — Diamond Tower';
    if (bldgId === 'bldg-b') return 'Tower B (Beta) — Sapphire Tower';
    if (bldgId === 'bldg-c') return 'Tower C (Gamma) — Emerald Tower';
    if (bldgId === 'bldg-d') return 'Tower D (Delta) — Ruby Tower';
    return bldgId.toUpperCase();
  };

  const getTowerBadgeColor = (bldgId: string) => {
    if (bldgId === 'bldg-a') return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
    if (bldgId === 'bldg-b') return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30';
    if (bldgId === 'bldg-c') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    if (bldgId === 'bldg-d') return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
    return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
  };

  // Filter Logic for Admin
  const filteredFlats = flats.filter((flat) => {
    if (selectedTower !== 'ALL' && flat.buildingId !== selectedTower) return false;
    if (selectedType !== 'ALL' && flat.residentType !== selectedType) return false;
    if (selectedTag === 'HAS_STAFF' && (!flat.domesticStaff || flat.domesticStaff.length === 0)) return false;
    if (selectedTag === 'HAS_VEHICLES' && (!flat.vehicles || flat.vehicles.length === 0)) return false;
    if (selectedTag === 'HAS_DUES' && flat.outstandingDues <= 0) return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();

    const matchFlat = flat.flatNumber.toLowerCase().includes(q);
    const matchResident = flat.residentName.toLowerCase().includes(q);
    const matchOwner = flat.ownerName ? flat.ownerName.toLowerCase().includes(q) : false;
    const matchPhone = flat.contactNumber.toLowerCase().includes(q);
    const matchOwnerEmail = flat.ownerEmail ? flat.ownerEmail.toLowerCase().includes(q) : false;
    const matchUnitType = flat.unitType ? flat.unitType.toLowerCase().includes(q) : false;
    const matchOccupant = flat.occupants?.some(
      (occ) =>
        occ.name.toLowerCase().includes(q) ||
        occ.relation.toLowerCase().includes(q) ||
        (occ.phone && occ.phone.toLowerCase().includes(q)) ||
        (occ.email && occ.email.toLowerCase().includes(q))
    );
    const matchStaff = flat.domesticStaff?.some(
      (st) =>
        st.name.toLowerCase().includes(q) ||
        st.role.toLowerCase().includes(q) ||
        st.passCode.toLowerCase().includes(q)
    );
    const matchVehicle = flat.vehicles?.some(
      (v) =>
        v.plateNumber.toLowerCase().includes(q) ||
        v.makeModel.toLowerCase().includes(q) ||
        v.parkingSlotNumber.toLowerCase().includes(q)
    );

    return (
      matchFlat ||
      matchResident ||
      matchOwner ||
      matchPhone ||
      matchOwnerEmail ||
      matchUnitType ||
      matchOccupant ||
      matchStaff ||
      matchVehicle
    );
  });

  // Filter logic specifically for Resident View (search by flat number, resident name, occupant member name)
  const residentFilteredFlats = flats.filter((flat) => {
    if (selectedTower !== 'ALL' && flat.buildingId !== selectedTower) return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();

    const matchFlat = flat.flatNumber.toLowerCase().includes(q);
    const matchResident = flat.residentName.toLowerCase().includes(q);
    const matchOwner = flat.ownerName ? flat.ownerName.toLowerCase().includes(q) : false;
    const matchOccupant = flat.occupants?.some((occ) => occ.name.toLowerCase().includes(q));

    return matchFlat || matchResident || matchOwner || matchOccupant;
  });

  // =========================================================================
  // 1. RESIDENT ROLE VIEW: CLEAN, CONCISE NEIGHBORHOOD DIRECTORY (ALL 4 TOWERS)
  // =========================================================================
  if (isResidentRole) {
    // Group flats by building/tower
    const buildingIds = Array.from(new Set(effectiveBuildings.map((b) => b.id)));
    // Also include any buildingId present in flats
    flats.forEach((f) => {
      if (!buildingIds.includes(f.buildingId)) {
        buildingIds.push(f.buildingId);
      }
    });

    return (
      <div id="resident-tower-directory-container" className="space-y-6">
        {/* Resident Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
            <div className="space-y-1.5">
              <div className="flex items-center space-x-2.5">
                <span className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                  <Building2 className="w-5 h-5" />
                </span>
                <h2 className="text-xl font-bold text-white tracking-wide">
                  Society Residents & Tower Directory
                </h2>
              </div>
              <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                Complete directory of all 128 apartments across Tower A, Tower B, Tower C, and Tower D. Reference fellow residents and staying members living in the community.
              </p>
            </div>

            {/* Quick Stat Chips for All 4 Towers */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:items-center gap-2 sm:gap-2.5 text-xs">
              <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl px-3 py-2 text-center">
                <span className="text-[10px] text-slate-400 block uppercase font-mono">Tower A</span>
                <span className="font-bold text-cyan-300 font-mono">
                  {flats.filter((f) => f.buildingId === 'bldg-a').length} Flats
                </span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl px-3 py-2 text-center">
                <span className="text-[10px] text-slate-400 block uppercase font-mono">Tower B</span>
                <span className="font-bold text-cyan-300 font-mono">
                  {flats.filter((f) => f.buildingId === 'bldg-b').length} Flats
                </span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl px-3 py-2 text-center">
                <span className="text-[10px] text-slate-400 block uppercase font-mono">Tower C</span>
                <span className="font-bold text-emerald-300 font-mono">
                  {flats.filter((f) => f.buildingId === 'bldg-c').length} Flats
                </span>
              </div>
              <div className="bg-slate-950/80 border border-slate-800/90 rounded-2xl px-3 py-2 text-center">
                <span className="text-[10px] text-slate-400 block uppercase font-mono">Tower D</span>
                <span className="font-bold text-rose-300 font-mono">
                  {flats.filter((f) => f.buildingId === 'bldg-d').length} Flats
                </span>
              </div>
              <div className="col-span-2 sm:col-span-1 bg-slate-950/80 border border-slate-800/90 rounded-2xl px-3.5 py-2 text-center">
                <span className="text-[10px] text-slate-400 block uppercase font-mono">Total Community</span>
                <span className="font-bold text-amber-300 font-mono">
                  {totalFlats} Flats • {totalOccupants} Members
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Filter and Search Bar for Residents */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Tower Selector Pills */}
          <div className="flex flex-wrap items-center bg-slate-950 border border-slate-800 rounded-xl p-1 gap-1">
            <button
              id="res-filter-all-towers"
              onClick={() => setSelectedTower('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                selectedTower === 'ALL'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Towers ({flats.length})
            </button>
            {buildingIds.map((bId) => {
              const count = flats.filter((f) => f.buildingId === bId).length;
              const label = bId === 'bldg-a' ? 'Tower A' : bId === 'bldg-b' ? 'Tower B' : bId === 'bldg-c' ? 'Tower C' : bId === 'bldg-d' ? 'Tower D' : bId.toUpperCase();
              return (
                <button
                  key={bId}
                  id={`res-filter-tower-${bId}`}
                  onClick={() => setSelectedTower(bId)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    selectedTower === bId
                      ? 'bg-blue-600 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {label} ({count})
                </button>
              );
            })}
          </div>

          {/* Quick Search */}
          <div className="relative flex-1 md:max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-500" />
            <input
              id="res-search-flats-input"
              type="text"
              placeholder="Search flat (e.g. B-201) or resident name (e.g. Harsh Gosalia)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Flat Listings by Tower */}
        {selectedTower === 'ALL' ? (
          <div className="space-y-8">
            {buildingIds.map((bId) => {
              const towerFlats = residentFilteredFlats.filter((f) => f.buildingId === bId);
              if (towerFlats.length === 0) return null;

              return (
                <div key={bId} className="space-y-3">
                  <div className="flex items-center space-x-2.5 border-b border-slate-800 pb-2.5">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs border ${getTowerBadgeColor(bId)}`}>
                      {bId.replace('bldg-', '').toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-white">{getTowerLabel(bId)}</h3>
                      <span className="text-xs text-slate-400 font-mono">
                        {towerFlats.length} of {flats.filter((f) => f.buildingId === bId).length} Flats
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                    {towerFlats.map((flat) => renderResidentFlatCard(flat))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center space-x-2.5 border-b border-slate-800 pb-2.5">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs border ${getTowerBadgeColor(selectedTower)}`}>
                {selectedTower.replace('bldg-', '').toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold text-sm text-white">{getTowerLabel(selectedTower)}</h3>
                <span className="text-xs text-slate-400 font-mono">
                  {residentFilteredFlats.length} Flats Displayed
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {residentFilteredFlats.map((flat) => renderResidentFlatCard(flat))}
            </div>
          </div>
        )}

        {residentFilteredFlats.length === 0 && (
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 text-center space-y-2">
            <Users className="w-8 h-8 text-slate-500 mx-auto" />
            <p className="text-sm font-semibold text-slate-300">
              No flats or residents found matching "{searchQuery}"
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedTower('ALL');
              }}
              className="text-xs text-blue-400 hover:text-blue-300 font-medium"
            >
              Reset Search Filter
            </button>
          </div>
        )}
      </div>
    );
  }

  // Helper for rendering concise resident card
  function renderResidentFlatCard(flat: Flat) {
    const occupants = flat.occupants || [];

    return (
      <div
        key={flat.id}
        id={`res-flat-card-${flat.flatNumber.toLowerCase()}`}
        className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 space-y-3 transition shadow-md flex flex-col justify-between"
      >
        <div>
          {/* Card Top: Flat Number & Unit Type */}
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-bold text-xs">
                <Home className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="font-extrabold text-sm text-white tracking-wide">{flat.flatNumber}</span>
                <span className="text-[10px] text-slate-400 block">Floor {flat.floor}</span>
              </div>
            </div>

            <div className="flex items-center space-x-1.5">
              <span
                className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border ${
                  flat.residentType === 'TENANT'
                    ? 'bg-amber-950/60 text-amber-300 border-amber-800/80'
                    : 'bg-emerald-950/60 text-emerald-300 border-emerald-800/80'
                }`}
              >
                {flat.residentType || 'OWNER'}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-950 text-slate-300 border border-slate-800">
                {flat.unitType || 'Apartment'}
              </span>
            </div>
          </div>

          {/* Primary Resident */}
          <div className="mt-2.5 space-y-1">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold block">
              Resident / Primary Host
            </span>
            <div className="flex items-center space-x-1.5">
              <User className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span className="text-xs font-bold text-slate-100">{flat.residentName}</span>
            </div>
          </div>

          {/* Living Members / Occupants */}
          <div className="mt-3 space-y-1.5">
            <span className="text-[10px] text-slate-400 font-medium flex items-center space-x-1">
              <Users className="w-3 h-3 text-emerald-400" />
              <span>Members staying ({occupants.length > 0 ? occupants.length : flat.occupantsCount}):</span>
            </span>

            <div className="flex flex-wrap gap-1 pt-0.5">
              {occupants.length > 0 ? (
                occupants.map((occ) => (
                  <span
                    key={occ.id}
                    className="inline-flex items-center px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800/80 text-[10px] text-slate-300"
                  >
                    <span className="font-medium text-slate-200 mr-1">{occ.name}</span>
                    <span className="text-[9px] text-slate-400 font-mono">
                      ({getRelationLabel(occ.relation)})
                    </span>
                  </span>
                ))
              ) : (
                <span className="text-[11px] text-slate-400 italic">
                  {flat.residentName} ({flat.occupantsCount} members)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Card Footer: Intercom Ext */}
        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center space-x-1 font-mono text-[10px]">
            <PhoneCall className="w-3 h-3 text-cyan-400" />
            <span>Intercom: {flat.intercomExtension || 'N/A'}</span>
          </div>
          <button
            onClick={() => setSelectedFlatModal(flat)}
            className="text-[10px] text-blue-400 hover:text-blue-300 font-medium"
          >
            View Details
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. SUPER ADMIN & ADMINISTRATIVE VIEW: FULL TELEMETRY & MANAGEMENT
  // =========================================================================
  return (
    <div id="flats-residents-master-container" className="space-y-6">
      {/* 1. Macro Summary Counters Header */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 flex items-center space-x-3 shadow-md">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-medium text-slate-400 block">Total Residences</span>
            <span className="text-lg font-bold text-white font-mono">{totalFlats} Units</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 flex items-center space-x-3 shadow-md">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-medium text-slate-400 block">All Staying Residents</span>
            <span className="text-lg font-bold text-emerald-300 font-mono">{totalOccupants} People</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 flex items-center space-x-3 shadow-md">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-medium text-slate-400 block">Domestic Staff Passes</span>
            <span className="text-lg font-bold text-purple-300 font-mono">{totalStaff} Verified</span>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 flex items-center space-x-3 shadow-md">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-medium text-slate-400 block">Registered Vehicles</span>
            <span className="text-lg font-bold text-amber-300 font-mono">{totalVehicles} Vehicles</span>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 flex items-center space-x-3 shadow-md">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-medium text-slate-400 block">Active Occupancy</span>
            <span className="text-lg font-bold text-cyan-300 font-mono">92.4% Live</span>
          </div>
        </div>
      </div>

      {/* 2. Building Quick Cards (All 4 Towers) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {effectiveBuildings.map((b) => (
          <div
            key={b.id}
            onClick={() => setSelectedTower(selectedTower === b.id ? 'ALL' : b.id)}
            className={`cursor-pointer bg-slate-900/90 border rounded-2xl p-4 transition shadow-lg ${
              selectedTower === b.id
                ? 'border-blue-500 ring-1 ring-blue-500/40 bg-slate-850'
                : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs border ${getTowerBadgeColor(b.id)}`}>
                  {b.id.replace('bldg-', '').toUpperCase()}
                </div>
                <div>
                  <h4 className="font-bold text-xs text-white">{b.name}</h4>
                  <p className="text-[10px] font-mono text-cyan-400">{b.floors} Flrs • {b.totalFlats} Flats</p>
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-semibold ${
                  selectedTower === b.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {flats.filter((f) => f.buildingId === b.id).length} Units
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-1.5 text-xs pt-2.5 border-t border-slate-800/80">
              <div className="bg-slate-950/70 p-1.5 rounded-xl border border-slate-800/60 text-center">
                <span className="text-[9px] text-slate-400 block">Occupied</span>
                <span className="font-bold text-emerald-400 font-mono text-[11px]">
                  {Math.round((b.occupiedFlats / b.totalFlats) * 100)}%
                </span>
              </div>
              <div className="bg-slate-950/70 p-1.5 rounded-xl border border-slate-800/60 text-center">
                <span className="text-[9px] text-slate-400 block">Water</span>
                <span className="font-bold text-sky-400 font-mono text-[11px]">{b.waterConsumptionToday}L</span>
              </div>
              <div className="bg-slate-950/70 p-1.5 rounded-xl border border-slate-800/60 text-center">
                <span className="text-[9px] text-slate-400 block">Power</span>
                <span className="font-bold text-amber-400 font-mono text-[11px]">{b.electricityConsumptionToday}k</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Search, Filter Pills & View Mode Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Field */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
            <input
              id="admin-search-flats-input"
              type="text"
              placeholder="Search by flat, resident name (e.g. Harsh Gosalia), occupant member, staff pass, or vehicle plate..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center space-x-2 self-end md:self-auto">
            <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1">
              <button
                id="btn-view-cards"
                onClick={() => setViewMode('CARDS')}
                className={`p-1.5 rounded-lg text-xs transition ${
                  viewMode === 'CARDS'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Grid Card View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                id="btn-view-table"
                onClick={() => setViewMode('TABLE')}
                className={`p-1.5 rounded-lg text-xs transition ${
                  viewMode === 'TABLE'
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Detailed Table View"
              >
                <TableProperties className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/80 text-xs">
          {/* Tower Filter */}
          <div className="flex items-center space-x-1 bg-slate-950 border border-slate-800 rounded-xl p-1">
            <button
              onClick={() => setSelectedTower('ALL')}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                selectedTower === 'ALL'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Towers ({flats.length})
            </button>
            {effectiveBuildings.map((b) => (
              <button
                key={b.id}
                onClick={() => setSelectedTower(b.id)}
                className={`px-2.5 py-1 rounded-lg font-medium transition ${
                  selectedTower === b.id
                    ? 'bg-blue-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {b.name.replace(' (Alpha)', ' A').replace(' (Beta)', ' B').replace(' (Gamma)', ' C').replace(' (Delta)', ' D')}
              </button>
            ))}
          </div>

          {/* Resident Type Filter */}
          <div className="flex items-center space-x-1 bg-slate-950 border border-slate-800 rounded-xl p-1">
            <button
              onClick={() => setSelectedType('ALL')}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                selectedType === 'ALL'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Types
            </button>
            <button
              onClick={() => setSelectedType('OWNER')}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                selectedType === 'OWNER'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Owners ({flats.filter((f) => f.residentType === 'OWNER').length})
            </button>
            <button
              onClick={() => setSelectedType('TENANT')}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                selectedType === 'TENANT'
                  ? 'bg-amber-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tenants ({flats.filter((f) => f.residentType === 'TENANT').length})
            </button>
          </div>

          {/* Attribute Tag Filter */}
          <div className="flex items-center space-x-1 bg-slate-950 border border-slate-800 rounded-xl p-1">
            <button
              onClick={() => setSelectedTag('ALL')}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                selectedTag === 'ALL'
                  ? 'bg-purple-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Records
            </button>
            <button
              onClick={() => setSelectedTag('HAS_STAFF')}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                selectedTag === 'HAS_STAFF'
                  ? 'bg-purple-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Has Domestic Staff
            </button>
            <button
              onClick={() => setSelectedTag('HAS_VEHICLES')}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                selectedTag === 'HAS_VEHICLES'
                  ? 'bg-purple-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Has Vehicles
            </button>
            <button
              onClick={() => setSelectedTag('HAS_DUES')}
              className={`px-2.5 py-1 rounded-lg font-medium transition ${
                selectedTag === 'HAS_DUES'
                  ? 'bg-rose-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Has Outstanding Dues ({totalDuesFlats})
            </button>
          </div>
        </div>
      </div>

      {/* 4. Filtered Flat Results */}
      {viewMode === 'CARDS' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFlats.map((flat) => {
            const occupants = flat.occupants || [];
            const staff = flat.domesticStaff || [];
            const vehicles = flat.vehicles || [];
            const isExpanded = !!expandedOccupants[flat.id];

            return (
              <div
                key={flat.id}
                id={`admin-flat-card-${flat.flatNumber.toLowerCase()}`}
                className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-4.5 space-y-4 transition shadow-lg flex flex-col justify-between"
              >
                {/* Header: Flat Number, Tower & Badges */}
                <div>
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-bold text-sm">
                        <Home className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="font-extrabold text-base text-white tracking-wide">{flat.flatNumber}</h4>
                          <span
                            className={`px-2 py-0.5 text-[9px] font-semibold rounded-full border ${
                              flat.residentType === 'TENANT'
                                ? 'bg-amber-950/60 text-amber-300 border-amber-800'
                                : 'bg-emerald-950/60 text-emerald-300 border-emerald-800'
                            }`}
                          >
                            {flat.residentType || 'OWNER'}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 block font-mono">
                          {getTowerLabel(flat.buildingId)} • Floor {flat.floor}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-950 text-slate-300 border border-slate-800 block">
                        {flat.unitType || 'Apartment'}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                        {flat.carpetAreaSqFt} sq.ft
                      </span>
                    </div>
                  </div>

                  {/* Primary Resident & Contact */}
                  <div className="mt-3 space-y-1.5 bg-slate-950/50 p-2.5 rounded-xl border border-slate-800/60">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <User className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span className="text-xs font-bold text-slate-100">{flat.residentName}</span>
                      </div>
                      <span className="text-[10px] font-mono text-cyan-400">Ext: {flat.intercomExtension || 'N/A'}</span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                      <div className="flex items-center space-x-1">
                        <Phone className="w-3 h-3 text-emerald-400" />
                        <span className="font-mono">{flat.contactNumber}</span>
                      </div>
                      {flat.ownerEmail && (
                        <div className="flex items-center space-x-1 truncate max-w-[140px]">
                          <Mail className="w-3 h-3 text-slate-500" />
                          <span className="truncate">{flat.ownerEmail}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Staying Occupants / Family Members List */}
                  <div className="mt-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 font-semibold flex items-center space-x-1">
                        <Users className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Occupants ({occupants.length}):</span>
                      </span>
                      {occupants.length > 2 && (
                        <button
                          onClick={() => toggleExpandOccupants(flat.id)}
                          className="text-[10px] text-blue-400 hover:text-blue-300 font-medium flex items-center space-x-0.5"
                        >
                          <span>{isExpanded ? 'Collapse' : 'Show All'}</span>
                          {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </button>
                      )}
                    </div>

                    <div className="space-y-1">
                      {(isExpanded ? occupants : occupants.slice(0, 2)).map((occ) => (
                        <div
                          key={occ.id}
                          className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-2 flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center space-x-2">
                            {occ.avatarUrl ? (
                              <img
                                src={occ.avatarUrl}
                                alt={occ.name}
                                className="w-5 h-5 rounded-full object-cover border border-slate-700"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-[9px] font-bold text-slate-300">
                                {occ.name.charAt(0)}
                              </div>
                            )}
                            <div>
                              <span className="font-bold text-slate-200 block text-[11px]">{occ.name}</span>
                              <span className="text-[9px] text-slate-400 block font-mono">
                                {getRelationLabel(occ.relation)} • {occ.age}y ({occ.gender})
                              </span>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-mono bg-emerald-950/60 text-emerald-400 border border-emerald-800/60">
                              <ShieldCheck className="w-2.5 h-2.5 mr-0.5" />
                              KYC {occ.kycStatus || 'VERIFIED'}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Domestic Staff & Vehicles Count Chips */}
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-950/60 border border-slate-800/60 rounded-xl p-2">
                      <span className="text-[10px] text-slate-500 block">Domestic Staff</span>
                      <span className="font-bold text-purple-400 font-mono text-xs">
                        {staff.length > 0 ? `${staff.length} Verified` : 'None'}
                      </span>
                    </div>
                    <div className="bg-slate-950/60 border border-slate-800/60 rounded-xl p-2">
                      <span className="text-[10px] text-slate-500 block">Vehicles</span>
                      <span className="font-bold text-amber-400 font-mono text-xs">
                        {vehicles.length > 0 ? `${vehicles.length} Registered` : 'None'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer: IoT status, Dues & Action Button */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        flat.outstandingDues > 0
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      }`}
                    >
                      {flat.outstandingDues > 0 ? `₹${flat.outstandingDues.toLocaleString()} Due` : 'Paid ✓'}
                    </span>
                  </div>

                  <button
                    id={`btn-open-modal-${flat.flatNumber.toLowerCase()}`}
                    onClick={() => setSelectedFlatModal(flat)}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition flex items-center space-x-1 shadow-md"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Flat Details</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Flat & Tower</th>
                  <th className="px-4 py-3">Primary Resident</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Occupants</th>
                  <th className="px-4 py-3">Contact & Intercom</th>
                  <th className="px-4 py-3">Staff / Vehicles</th>
                  <th className="px-4 py-3">Dues Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredFlats.map((flat) => (
                  <tr key={flat.id} className="hover:bg-slate-850/60 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <span className="font-extrabold text-white text-sm">{flat.flatNumber}</span>
                        <span className="text-[10px] font-mono text-slate-400">({flat.unitType})</span>
                      </div>
                      <span className="text-[10px] text-slate-500 block font-mono">{getTowerLabel(flat.buildingId)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-slate-100 block">{flat.residentName}</span>
                      <span className="text-[10px] text-slate-400 font-mono">Floor {flat.floor}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 text-[9px] font-semibold rounded-full border ${
                          flat.residentType === 'TENANT'
                            ? 'bg-amber-950/60 text-amber-300 border-amber-800'
                            : 'bg-emerald-950/60 text-emerald-300 border-emerald-800'
                        }`}
                      >
                        {flat.residentType || 'OWNER'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-emerald-400 font-mono">
                        {flat.occupants?.length || flat.occupantsCount || 1} Members
                      </span>
                      <div className="text-[10px] text-slate-400 truncate max-w-[150px]">
                        {flat.occupants?.map((o) => o.name).join(', ') || flat.residentName}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono">
                      <span className="text-slate-200 block">{flat.contactNumber}</span>
                      <span className="text-[10px] text-cyan-400">Ext: {flat.intercomExtension || 'N/A'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2 text-[10px] font-mono">
                        <span className="text-purple-300">{flat.domesticStaff?.length || 0} Staff</span>
                        <span>•</span>
                        <span className="text-amber-300">{flat.vehicles?.length || 0} Cars</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                          flat.outstandingDues > 0
                            ? 'bg-rose-950 text-rose-300 border border-rose-800'
                            : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        }`}
                      >
                        {flat.outstandingDues > 0 ? `₹${flat.outstandingDues.toLocaleString()}` : 'Paid ✓'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setSelectedFlatModal(flat)}
                        className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium text-xs transition"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Comprehensive Flat & Occupant Detail Modal */}
      {selectedFlatModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-6">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-lg font-bold text-white">Flat {selectedFlatModal.flatNumber}</h3>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-semibold rounded-full border ${
                        selectedFlatModal.residentType === 'TENANT'
                          ? 'bg-amber-950/60 text-amber-300 border-amber-800'
                          : 'bg-emerald-950/60 text-emerald-300 border-emerald-800'
                      }`}
                    >
                      {selectedFlatModal.residentType || 'OWNER'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono">
                    {getTowerLabel(selectedFlatModal.buildingId)} • Floor {selectedFlatModal.floor} • {selectedFlatModal.carpetAreaSqFt} sq.ft
                  </p>
                </div>
              </div>

              <button
                id="btn-close-flat-modal"
                onClick={() => setSelectedFlatModal(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Occupants / Family Members List */}
            <div className="space-y-3">
              <h4 className="font-bold text-sm text-white flex items-center space-x-2">
                <Users className="w-4 h-4 text-emerald-400" />
                <span>All Living Members & Occupants ({selectedFlatModal.occupants?.length || 0})</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {selectedFlatModal.occupants?.map((occ) => (
                  <div
                    key={occ.id}
                    className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 space-y-2 shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        {occ.avatarUrl ? (
                          <img
                            src={occ.avatarUrl}
                            alt={occ.name}
                            className="w-8 h-8 rounded-full object-cover border border-slate-700"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-xs text-white">
                            {occ.name.charAt(0)}
                          </div>
                        )}
                        <div>
                          <h5 className="font-bold text-xs text-white">{occ.name}</h5>
                          <span className="text-[10px] text-slate-400 font-mono block">
                            {getRelationLabel(occ.relation)} • {occ.age} yrs ({occ.gender})
                          </span>
                        </div>
                      </div>

                      <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-800">
                        {occ.kycStatus || 'VERIFIED'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 pt-2 border-t border-slate-850">
                      <div>
                        <span className="text-slate-500 block">Occupation</span>
                        <span className="text-slate-300 font-medium truncate block">{occ.occupation || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Blood Group</span>
                        <span className="text-rose-400 font-bold font-mono">{occ.bloodGroup || 'O+'}</span>
                      </div>
                      {occ.phone && (
                        <div className="col-span-2">
                          <span className="text-slate-500 block">Contact Phone</span>
                          <span className="text-slate-300 font-mono">{occ.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Domestic Staff Passes */}
            {selectedFlatModal.domesticStaff && selectedFlatModal.domesticStaff.length > 0 && (
              <div className="space-y-3 pt-3 border-t border-slate-800">
                <h4 className="font-bold text-sm text-white flex items-center space-x-2">
                  <HeartHandshake className="w-4 h-4 text-purple-400" />
                  <span>Verified Domestic Staff Passes ({selectedFlatModal.domesticStaff.length})</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedFlatModal.domesticStaff.map((staff) => (
                    <div key={staff.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-3 flex items-center justify-between">
                      <div>
                        <h5 className="font-bold text-xs text-white">{staff.name}</h5>
                        <span className="text-[10px] text-purple-400 font-mono block uppercase">{staff.role}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{staff.workingHours}</span>
                      </div>
                      <div className="text-right">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-950 text-purple-300 border border-purple-800 font-bold block">
                          Pass: {staff.passCode}
                        </span>
                        <span className="text-[9px] text-emerald-400 font-mono mt-1 block">KYC Verified ✓</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Registered Vehicles */}
            {selectedFlatModal.vehicles && selectedFlatModal.vehicles.length > 0 && (
              <div className="space-y-3 pt-3 border-t border-slate-800">
                <h4 className="font-bold text-sm text-white flex items-center space-x-2">
                  <Car className="w-4 h-4 text-amber-400" />
                  <span>Registered Vehicles ({selectedFlatModal.vehicles.length})</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {selectedFlatModal.vehicles.map((veh) => (
                    <div key={veh.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-3 flex items-center justify-between">
                      <div>
                        <h5 className="font-bold text-xs text-white">{veh.makeModel}</h5>
                        <span className="text-[11px] text-amber-400 font-mono font-bold block">{veh.plateNumber}</span>
                        <span className="text-[10px] text-slate-400 font-mono">Slot: {veh.parkingSlotNumber}</span>
                      </div>
                      {veh.evChargingActive && (
                        <span className="px-2 py-1 rounded-lg text-[9px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
                          ⚡ EV Active
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedFlatModal(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
