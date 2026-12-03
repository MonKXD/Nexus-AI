import React, { useState } from 'react';
import {
  Building,
  Flat,
  Complaint,
  AmenityBooking,
  UserRole
} from '../../types';
import {
  Users,
  Home,
  Building2,
  Calendar,
  AlertCircle,
  Plus,
  CheckCircle2,
  Clock,
  Car,
  FileText,
  Search,
  Filter,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  MapPin,
  ArrowRight
} from 'lucide-react';
import { AmenityReservationView } from '../AmenityReservationView';
import { FlatResidentsExplorer } from '../FlatResidentsExplorer';

interface SocietyManagementProps {
  buildings: Building[];
  flats: Flat[];
  complaints: Complaint[];
  amenities: AmenityBooking[];
  userRole: UserRole;
  onAddComplaint: (c: Partial<Complaint>) => void;
  onBookAmenity: (a: Partial<AmenityBooking>) => void;
}

export const SocietyManagement: React.FC<SocietyManagementProps> = ({
  buildings,
  flats,
  complaints,
  amenities,
  userRole,
  onAddComplaint,
  onBookAmenity,
}) => {
  const [subTab, setSubTab] = useState<'FLATS' | 'COMPLAINTS' | 'AMENITIES' | 'NOTICES' | 'PARKING'>('FLATS');
  const [searchFilter, setSearchFilter] = useState('');
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const [activeReservingAmenity, setActiveReservingAmenity] = useState<AmenityBooking['amenityName'] | null>(null);

  // Complaint Form State
  const [cmpTitle, setCmpTitle] = useState('');
  const [cmpCategory, setCmpCategory] = useState<Complaint['category']>('PLUMBING');
  const [cmpFlat, setCmpFlat] = useState('A-101');
  const [cmpDesc, setCmpDesc] = useState('');

  const filteredFlats = flats.filter(
    (f) =>
      f.flatNumber.toLowerCase().includes(searchFilter.toLowerCase()) ||
      f.residentName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      f.ownerName.toLowerCase().includes(searchFilter.toLowerCase())
  );

  // If user has selected an amenity to reserve, show the dedicated reservation experience
  if (activeReservingAmenity) {
    return (
      <AmenityReservationView
        selectedAmenityKey={activeReservingAmenity}
        onBack={() => setActiveReservingAmenity(null)}
        onBookAmenity={onBookAmenity}
        flats={flats}
        existingBookings={amenities}
      />
    );
  }

  return (
    <div id="society-management-container" className="p-6 space-y-6 text-slate-200">
      {/* Module Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Building2 className="w-6 h-6 text-blue-400" />
            <span>Smart Society Management</span>
          </h2>
          <p className="text-xs text-slate-400">
            Residences, Occupants, Maintenance Workflows, Amenity Reservations & Complaints
          </p>
        </div>

        {/* Sub-tab Navigation */}
        <div className="flex items-center space-x-1 bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-medium">
          <button
            id="subtab-flats"
            onClick={() => setSubTab('FLATS')}
            className={`px-3 py-1.5 rounded-lg transition ${
              subTab === 'FLATS' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Flats & Residents
          </button>
          <button
            id="subtab-complaints"
            onClick={() => setSubTab('COMPLAINTS')}
            className={`px-3 py-1.5 rounded-lg transition ${
              subTab === 'COMPLAINTS' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Complaints ({complaints.length})
          </button>
          <button
            id="subtab-amenities"
            onClick={() => setSubTab('AMENITIES')}
            className={`px-3 py-1.5 rounded-lg transition ${
              subTab === 'AMENITIES' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Amenity Bookings
          </button>
          <button
            id="subtab-notices"
            onClick={() => setSubTab('NOTICES')}
            className={`px-3 py-1.5 rounded-lg transition ${
              subTab === 'NOTICES' ? 'bg-blue-600 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Notice Board
          </button>
        </div>
      </div>

      {/* SUBTAB CONTENT: FLATS & RESIDENTS */}
      {subTab === 'FLATS' && (
        <FlatResidentsExplorer
          flats={flats}
          buildings={buildings}
          userRole={userRole}
        />
      )}

      {/* SUBTAB CONTENT: COMPLAINTS */}
      {subTab === 'COMPLAINTS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-white">Active Complaints & Maintenance Requests</h3>
            <button
              id="btn-open-complaint-modal"
              onClick={() => setShowComplaintModal(true)}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-md shadow-blue-950/40"
            >
              <Plus className="w-4 h-4" />
              <span>Log New Complaint</span>
            </button>
          </div>

          <div className="space-y-3">
            {complaints.map((c) => (
              <div key={c.id} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-sm text-white">{c.title}</span>
                    <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-800 text-slate-300">
                      Flat {c.flatNumber}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-mono rounded font-bold ${
                        c.priority === 'URGENT'
                          ? 'bg-red-950 text-red-400 border border-red-800'
                          : c.priority === 'HIGH'
                          ? 'bg-amber-950 text-amber-400 border border-amber-800'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {c.priority}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{c.description}</p>
                  <p className="text-[10px] font-mono text-slate-500">
                    Category: {c.category} | Created: {c.createdAt}
                  </p>
                </div>

                <div className="flex items-center space-x-3 text-xs">
                  {c.assignedStaff && (
                    <span className="text-slate-400 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                      Assigned: {c.assignedStaff}
                    </span>
                  )}
                  <span
                    className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold ${
                      c.status === 'RESOLVED'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                        : 'bg-blue-950 text-blue-400 border border-blue-800'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: AMENITIES */}
      {subTab === 'AMENITIES' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
            <div>
              <h3 className="font-bold text-base text-white flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-cyan-400" />
                <span>Community Amenities & Architectural Facilities</span>
              </h3>
              <p className="text-xs text-slate-400">
                Select a facility below to initialize the temporal slot reservation sequence.
              </p>
            </div>

            <button
              id="btn-open-amenity-modal"
              onClick={() => setActiveReservingAmenity('CLUBHOUSE')}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-mono font-bold flex items-center space-x-2 shadow-lg shadow-cyan-950/50 transition tracking-wider uppercase"
            >
              <span>Reserve Facility Sequence</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Facility Showcase Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                key: 'CLUBHOUSE' as const,
                code: 'THE_CLUBHOUSE',
                title: 'The Clubhouse',
                capacity: '40 PAX',
                rate: '₹1,250 / hr',
                timing: '06:00 - 23:00',
                busyTag: '🔥 Peak: 16:00 - 22:00',
                image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop&q=80',
                desc: 'Atmospheric lounge, private acoustic pods & synthetic terrace.',
              },
              {
                key: 'SWIMMING_POOL' as const,
                code: 'SKY_SWIMMING_POOL',
                title: 'Sky Swimming Pool',
                capacity: '25 PAX',
                rate: '₹400 / hr',
                timing: '06:00 - 21:00',
                busyTag: '🔥 Peak: 06:00 - 10:00 & 16:00 - 20:00',
                image: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=1200&auto=format&fit=crop&q=80',
                desc: 'Ozone-filtered temperature-controlled infinity pool with city view.',
              },
              {
                key: 'GYMNASIUM' as const,
                code: 'OLYMPIC_FITNESS_HUB',
                title: 'Olympic Gymnasium',
                capacity: '30 PAX',
                rate: '₹350 / hr',
                timing: '05:30 - 23:00',
                busyTag: '🔥 Peak: 06:00 - 10:00 & 18:00 - 22:00',
                image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&auto=format&fit=crop&q=80',
                desc: 'Technogym cardio suites, Olympic lifting platforms & cross-training.',
              },
              {
                key: 'TENNIS_COURT' as const,
                code: 'INFINITY_TENNIS_COURT',
                title: 'Infinity Tennis Court',
                capacity: '4 PAX',
                rate: '₹500 / hr',
                timing: '06:00 - 22:00',
                busyTag: '🔥 Peak: 06:00 - 08:00 & 18:00 - 20:00',
                image: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=1200&auto=format&fit=crop&q=80',
                desc: 'Championship-grade acrylic surface with LED floodlighting.',
              },
              {
                key: 'COMMUNITY_HALL' as const,
                code: 'GRAND_COMMUNITY_HALL',
                title: 'Grand Community Hall',
                capacity: '120 PAX',
                rate: '₹2,000 / hr',
                timing: '08:00 - 23:00',
                busyTag: '🔥 Peak: 18:00 - 22:00',
                image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&auto=format&fit=crop&q=80',
                desc: 'Acoustically treated multi-purpose ballroom with laser projection.',
              },
              {
                key: 'BBQ_ZONE' as const,
                code: 'ROOFTOP_BBQ_ZONE',
                title: 'Rooftop BBQ Zone',
                capacity: '18 PAX',
                rate: '₹600 / hr',
                timing: '16:00 - 23:00',
                busyTag: '🔥 Peak: 18:00 - 22:00',
                image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1200&auto=format&fit=crop&q=80',
                desc: 'Open-air pergola with infrared grills & teakwood lounge.',
              },
            ].map((facility) => (
              <div
                key={facility.key}
                onClick={() => setActiveReservingAmenity(facility.key)}
                className="bg-slate-900 border border-slate-800 hover:border-cyan-500/60 rounded-2xl overflow-hidden group cursor-pointer transition flex flex-col justify-between shadow-xl hover:shadow-cyan-950/30"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-black">
                  <img
                    src={facility.image}
                    alt={facility.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                  <div className="absolute top-3 right-3 px-2.5 py-1 bg-black/80 backdrop-blur-sm border border-slate-700/80 rounded font-mono text-[10px] text-slate-200 uppercase tracking-wider">
                    {facility.capacity}
                  </div>
                  <div className="absolute top-3 left-3 px-2 py-0.5 bg-amber-950/90 backdrop-blur-sm border border-amber-600/70 rounded font-mono text-[9px] text-amber-300 font-bold uppercase tracking-wider shadow-[0_0_8px_rgba(245,158,11,0.4)]">
                    {facility.busyTag}
                  </div>
                  <div className="absolute bottom-3 left-3 right-3">
                    <span className="font-mono text-[10px] text-cyan-400 uppercase tracking-widest block">
                      {facility.code}
                    </span>
                    <h4 className="font-serif text-lg font-bold text-white tracking-wide">
                      {facility.title}
                    </h4>
                  </div>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {facility.desc}
                  </p>

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="font-mono text-emerald-400 font-semibold">{facility.rate}</span>
                    {userRole !== 'RESIDENT' && (
                      <span className="font-mono text-slate-500 text-[11px]">{facility.timing}</span>
                    )}
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveReservingAmenity(facility.key);
                    }}
                    className="w-full py-2 bg-slate-950 group-hover:bg-cyan-600 border border-slate-800 group-hover:border-cyan-500 text-slate-300 group-hover:text-white rounded-xl text-xs font-mono font-semibold transition flex items-center justify-center space-x-2 tracking-wider"
                  >
                    <span>INITIALIZE RESERVATION</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Active Bookings Log */}
          <div className="space-y-3 pt-4">
            <h4 className="font-mono text-xs text-slate-400 tracking-widest uppercase font-bold">
              EXISTING_SOCIETY_RESERVATIONS ({amenities.length})
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {amenities.map((a, idx) => (
                <div
                  key={a.id ? `amenity-${a.id}` : `amenity-idx-${idx}`}
                  className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2 flex items-center justify-between"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-white">{a.amenityName.replace('_', ' ')}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono text-[10px]">
                        {a.status}
                      </span>
                    </div>
                    <p className="text-slate-300">
                      Resident: {a.residentName} (Flat {a.flatNumber})
                    </p>
                    <p className="font-mono text-[11px] text-slate-400">
                      Date: {a.date} | Slot: {a.timeSlot} | Fee: ₹{a.amountPaid}
                    </p>
                  </div>

                  <button
                    onClick={() => setActiveReservingAmenity(a.amenityName)}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono transition"
                  >
                    View Slot
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB CONTENT: NOTICES */}
      {subTab === 'NOTICES' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center space-x-2">
            <FileText className="w-4 h-4 text-cyan-400" />
            <span>Digital Society Notice Board</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
              <div className="flex justify-between font-bold text-cyan-300">
                <span>Annual General Meeting (AGM) 2026</span>
                <span className="font-mono text-slate-500">Posted Aug 01</span>
              </div>
              <p className="text-slate-300">
                All residents are requested to attend the Annual Society Meeting at the Clubhouse on August 15 at 10:00 AM.
              </p>
            </div>

            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
              <div className="flex justify-between font-bold text-amber-300">
                <span>Scheduled Overhead Tank Cleaning</span>
                <span className="font-mono text-slate-500">Posted Yesterday</span>
              </div>
              <p className="text-slate-300">
                Overhead water tanks will undergo annual descaling on Thursday 10:00 AM - 02:00 PM. Water supply will be temporarily paused.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modal: New Complaint */}
      {showComplaintModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e1626] border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 text-slate-200">
            <h3 className="font-bold text-base text-white">Log Maintenance Complaint</h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Title</label>
                <input
                  type="text"
                  value={cmpTitle}
                  onChange={(e) => setCmpTitle(e.target.value)}
                  placeholder="e.g. Corridor LED light broken"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Category</label>
                <select
                  value={cmpCategory}
                  onChange={(e) => setCmpCategory(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                >
                  <option value="PLUMBING">Plumbing</option>
                  <option value="ELECTRICAL">Electrical</option>
                  <option value="SECURITY">Security</option>
                  <option value="ELEVATOR">Elevator</option>
                  <option value="CLEANLINESS">Cleanliness</option>
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Flat Number</label>
                <input
                  type="text"
                  value={cmpFlat}
                  onChange={(e) => setCmpFlat(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Description</label>
                <textarea
                  value={cmpDesc}
                  onChange={(e) => setCmpDesc(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setShowComplaintModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (cmpTitle) {
                    onAddComplaint({
                      title: cmpTitle,
                      category: cmpCategory,
                      flatNumber: cmpFlat,
                      description: cmpDesc,
                      priority: 'MEDIUM',
                      status: 'OPEN',
                      createdAt: 'Just now',
                    });
                    setShowComplaintModal(false);
                  }
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs"
              >
                Submit Complaint
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
