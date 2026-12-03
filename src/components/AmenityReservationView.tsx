import React, { useState, useEffect } from 'react';
import { AmenityBooking, Flat } from '../types';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  CheckCircle2,
  Calendar as CalendarIcon,
  Clock,
  Users,
  Shield,
  X,
  Sparkles,
  MapPin,
  QrCode,
  Download,
  Copy,
  Check,
  Flame,
  Lock,
  Zap,
  Activity,
  Info,
  Dumbbell,
} from 'lucide-react';

export interface AmenityReservationViewProps {
  selectedAmenityKey?: AmenityBooking['amenityName'];
  onBack: () => void;
  onBookAmenity: (booking: Partial<AmenityBooking>) => void;
  flats?: Flat[];
  existingBookings?: AmenityBooking[];
}

interface AmenityFacilityMeta {
  key: AmenityBooking['amenityName'];
  codeName: string;
  displayTitleFirst: string;
  displayTitleSecond: string;
  capacityText: string;
  maxPax: number;
  hourlyRate: number;
  imageUrl: string;
  description: string;
  operatingHours: string;
  location: string;
  busyHoursDescription: string;
}

const AMENITIES_CATALOG: Record<AmenityBooking['amenityName'], AmenityFacilityMeta> = {
  CLUBHOUSE: {
    key: 'CLUBHOUSE',
    codeName: 'THE_CLUBHOUSE',
    displayTitleFirst: 'THE',
    displayTitleSecond: 'CLUBHOUSE',
    capacityText: 'CAPACITY: 40 PAX',
    maxPax: 40,
    hourlyRate: 1250,
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop&q=80',
    description:
      'Exclusive access to the primary social infrastructure. Features include a fully equipped atmospheric lounge, private acoustic pods, and a zero-edge synthetic terrace. Calibration requires a minimum 2-hour reservation block.',
    operatingHours: '06:00 - 23:00',
    location: 'Central Pavilion • Level 1',
    busyHoursDescription: 'Peak traffic: 16:00 - 22:00 (Social evening rush & board games)',
  },
  SWIMMING_POOL: {
    key: 'SWIMMING_POOL',
    codeName: 'SKY_SWIMMING_POOL',
    displayTitleFirst: 'SKY',
    displayTitleSecond: 'SWIMMING POOL',
    capacityText: 'CAPACITY: 25 PAX',
    maxPax: 25,
    hourlyRate: 400,
    imageUrl: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=1200&auto=format&fit=crop&q=80',
    description:
      'Ozone-filtered temperature-controlled infinity pool with panoramic cityscape horizons, underwater acoustic system, and dedicated hydrotherapy lounge bays.',
    operatingHours: '06:00 - 21:00',
    location: 'Tower B Rooftop Deck',
    busyHoursDescription: 'Peak traffic: 06:00 - 10:00 (Morning laps) & 16:00 - 20:00 (Sunset swim)',
  },
  GYMNASIUM: {
    key: 'GYMNASIUM',
    codeName: 'OLYMPIC_FITNESS_HUB',
    displayTitleFirst: 'OLYMPIC',
    displayTitleSecond: 'GYMNASIUM',
    capacityText: 'CAPACITY: 30 PAX',
    maxPax: 30,
    hourlyRate: 350,
    imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&auto=format&fit=crop&q=80',
    description:
      'High-performance biomechanical conditioning facility with Technogym cardio suites, Olympic free weights, power racks, and dedicated cross-training bays.',
    operatingHours: '05:30 - 23:00',
    location: 'Central Pavilion • Level 2',
    busyHoursDescription: 'Peak traffic: 06:00 - 10:00 (Morning workout) & 18:00 - 22:00 (Evening rush)',
  },
  TENNIS_COURT: {
    key: 'TENNIS_COURT',
    codeName: 'INFINITY_TENNIS_COURT',
    displayTitleFirst: 'INFINITY',
    displayTitleSecond: 'TENNIS COURT',
    capacityText: 'CAPACITY: 4 PAX',
    maxPax: 4,
    hourlyRate: 500,
    imageUrl: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=1200&auto=format&fit=crop&q=80',
    description:
      'Championship-grade US Open cushioned acrylic surface with automated smart hawk-eye trajectory tracking, LED anti-glare mast floodlighting, and electronic ball feeding.',
    operatingHours: '06:00 - 22:00',
    location: 'Sports Promenade • Court 01',
    busyHoursDescription: 'Peak traffic: 06:00 - 08:00 & 18:00 - 20:00 (Cool outdoor hours)',
  },
  COMMUNITY_HALL: {
    key: 'COMMUNITY_HALL',
    codeName: 'GRAND_COMMUNITY_HALL',
    displayTitleFirst: 'GRAND',
    displayTitleSecond: 'COMMUNITY HALL',
    capacityText: 'CAPACITY: 120 PAX',
    maxPax: 120,
    hourlyRate: 2000,
    imageUrl: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&auto=format&fit=crop&q=80',
    description:
      'Acoustically treated multi-purpose ballroom with modular partition walls, 4K spatial laser projectors, motorized ambient mood lighting, and full banquet pantry staging.',
    operatingHours: '08:00 - 23:00',
    location: 'Civic Hub • Main Atrium',
    busyHoursDescription: 'Peak traffic: 18:00 - 22:00 (Evening events & banquets)',
  },
  BBQ_ZONE: {
    key: 'BBQ_ZONE',
    codeName: 'ROOFTOP_BBQ_ZONE',
    displayTitleFirst: 'ROOFTOP',
    displayTitleSecond: 'BBQ ZONE',
    capacityText: 'CAPACITY: 18 PAX',
    maxPax: 18,
    hourlyRate: 600,
    imageUrl: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1200&auto=format&fit=crop&q=80',
    description:
      'Open-air pergola with volcanic stone infrared grills, smokeless extraction canopy, teakwood dining setups, and integrated cocktail service counter.',
    operatingHours: '16:00 - 23:00',
    location: 'Tower D Sky Terrace',
    busyHoursDescription: 'Peak traffic: 18:00 - 22:00 (Dinner & weekend grill slots)',
  },
};

const TIME_SLOTS = [
  { id: 'slot-1', label: '06:00 - 08:00', durationHours: 2.0, timeRange: 'Early Morning' },
  { id: 'slot-2', label: '08:00 - 10:00', durationHours: 2.0, timeRange: 'Morning' },
  { id: 'slot-3', label: '10:00 - 12:00', durationHours: 2.0, timeRange: 'Late Morning' },
  { id: 'slot-4', label: '12:00 - 14:00', durationHours: 2.0, timeRange: 'Afternoon' },
  { id: 'slot-5', label: '14:00 - 16:00', durationHours: 2.0, timeRange: 'Late Afternoon' },
  { id: 'slot-6', label: '16:00 - 18:00', durationHours: 2.0, timeRange: 'Evening' },
  { id: 'slot-7', label: '18:00 - 20:00', durationHours: 2.0, timeRange: 'Prime Evening' },
  { id: 'slot-8', label: '20:00 - 22:00', durationHours: 2.0, timeRange: 'Night' },
];

/** Helper function to determine if a slot is a designated busy hour with color demarcation */
export const getFacilityBusyHourDetails = (
  amenity: AmenityBooking['amenityName'],
  slotLabel: string
): { isBusy: boolean; tag: string; occupancyLoad: number } => {
  if (amenity === 'SWIMMING_POOL') {
    if (slotLabel === '06:00 - 08:00' || slotLabel === '08:00 - 10:00') {
      return { isBusy: true, tag: 'MORNING SWIM PEAK', occupancyLoad: 90 };
    }
    if (slotLabel === '16:00 - 18:00' || slotLabel === '18:00 - 20:00') {
      return { isBusy: true, tag: 'SUNSET RUSH', occupancyLoad: 95 };
    }
  } else if (amenity === 'GYMNASIUM') {
    if (slotLabel === '06:00 - 08:00' || slotLabel === '08:00 - 10:00') {
      return { isBusy: true, tag: 'MORNING WORKOUT', occupancyLoad: 92 };
    }
    if (slotLabel === '18:00 - 20:00' || slotLabel === '20:00 - 22:00') {
      return { isBusy: true, tag: 'EVENING PRIME GYM', occupancyLoad: 96 };
    }
  } else if (amenity === 'CLUBHOUSE') {
    if (slotLabel === '16:00 - 18:00' || slotLabel === '18:00 - 20:00' || slotLabel === '20:00 - 22:00') {
      return { isBusy: true, tag: 'EVENING SOCIAL PEAK', occupancyLoad: 88 };
    }
  } else if (amenity === 'TENNIS_COURT') {
    if (slotLabel === '06:00 - 08:00' || slotLabel === '18:00 - 20:00') {
      return { isBusy: true, tag: 'COURT PRIME HOUR', occupancyLoad: 85 };
    }
  } else if (amenity === 'BBQ_ZONE') {
    if (slotLabel === '18:00 - 20:00' || slotLabel === '20:00 - 22:00') {
      return { isBusy: true, tag: 'DINNER GRILL PEAK', occupancyLoad: 90 };
    }
  }
  return { isBusy: false, tag: 'STANDARD', occupancyLoad: 35 };
};

const MONTH_NAMES = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
];

export const AmenityReservationView: React.FC<AmenityReservationViewProps> = ({
  selectedAmenityKey = 'CLUBHOUSE',
  onBack,
  onBookAmenity,
  flats = [],
  existingBookings = [],
}) => {
  const [activeAmenity, setActiveAmenity] = useState<AmenityBooking['amenityName']>(selectedAmenityKey);

  // Calendar State (Defaults to 2026 and supports forthcoming years)
  const [currentYear, setCurrentYear] = useState<number>(() => {
    const y = new Date().getFullYear();
    return y >= 2026 ? y : 2026;
  });
  const [currentMonthIndex, setCurrentMonthIndex] = useState<number>(() => new Date().getMonth()); // Default current month (e.g. August = 7)
  const [selectedDay, setSelectedDay] = useState<number>(() => new Date().getDate() || 17);

  // Time Slot Selection (Default 14:00 - 16:00)
  const [selectedSlot, setSelectedSlot] = useState<string>('14:00 - 16:00');

  // Flat & Resident Details for Booking
  const [selectedFlat, setSelectedFlat] = useState<string>('A-101');
  const [residentName, setResidentName] = useState<string>('Vikram Sharma');
  const [guestCount, setGuestCount] = useState<number>(4);

  // Telemetry Coordinates and Live Clock
  const [mouseCoords, setMouseCoords] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [liveTime, setLiveTime] = useState<string>('08:31:22');

  // Confirmation Flow Modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [modalState, setModalState] = useState<'FORM' | 'SUCCESS'>('FORM');
  const [bookingSuccess, setBookingSuccess] = useState<AmenityBooking | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Live Clock Interval
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, '0');
      const m = String(now.getMinutes()).padStart(2, '0');
      const s = String(now.getSeconds()).padStart(2, '0');
      setLiveTime(`${h}:${m}:${s}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Update mouse coordinates for the telemetry footer
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.floor(e.clientX - rect.left));
    const y = Math.max(0, Math.floor(e.clientY - rect.top));
    setMouseCoords({ x, y });
  };

  const facility = AMENITIES_CATALOG[activeAmenity] || AMENITIES_CATALOG.CLUBHOUSE;

  // Month navigation
  const handlePrevMonth = () => {
    if (currentMonthIndex === 0) {
      setCurrentMonthIndex(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonthIndex((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonthIndex === 11) {
      setCurrentMonthIndex(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonthIndex((m) => m + 1);
    }
  };

  // Generate Calendar Days for standard Monday-start grid
  const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate();
  const firstDayOfWeek = (new Date(currentYear, currentMonthIndex, 1).getDay() + 6) % 7; // Monday = 0

  // Days in previous month for leading cells
  const daysInPrevMonth = new Date(currentYear, currentMonthIndex, 0).getDate();
  const leadingDays: number[] = [];
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    leadingDays.push(daysInPrevMonth - i);
  }

  // Current month days (all days)
  const monthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Trailing days to fill standard grid row
  const totalGridCellsSoFar = leadingDays.length + monthDays.length;
  const trailingCount = (7 - (totalGridCellsSoFar % 7)) % 7;
  const trailingDays = Array.from({ length: trailingCount }, (_, i) => i + 1);

  // Selected Date string format
  const formattedDateStr = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;

  // Check if slot is booked on selected date
  const getSlotBookingInfo = (slotLabel: string): { residentName: string; flatNumber: string } | null => {
    // 1. Direct match in existing/real-time bookings
    const matched = existingBookings.find(
      (b) =>
        b.amenityName === activeAmenity &&
        b.date === formattedDateStr &&
        (b.timeSlot === slotLabel || b.timeSlot.includes(slotLabel.split(' - ')[0])) &&
        b.status === 'CONFIRMED'
    );
    if (matched) {
      return { residentName: matched.residentName, flatNumber: matched.flatNumber };
    }

    // 2. Realistic seed bookings across active facilities to illustrate booked slots
    if (activeAmenity === 'SWIMMING_POOL' && slotLabel === '06:00 - 08:00' && selectedDay % 2 === 0) {
      return { residentName: 'Rohit Kulkarni', flatNumber: 'A-201' };
    }
    if (activeAmenity === 'SWIMMING_POOL' && slotLabel === '18:00 - 20:00' && selectedDay === 17) {
      return { residentName: 'Sunita Mehra', flatNumber: 'B-104' };
    }
    if (activeAmenity === 'GYMNASIUM' && slotLabel === '18:00 - 20:00' && selectedDay % 2 !== 0) {
      return { residentName: 'Karan Singhania', flatNumber: 'C-402' };
    }
    if (activeAmenity === 'GYMNASIUM' && slotLabel === '06:00 - 08:00' && selectedDay === 18) {
      return { residentName: 'Vikram Sharma', flatNumber: 'A-101' };
    }
    if (
      activeAmenity === 'CLUBHOUSE' &&
      (slotLabel === '18:00 - 20:00' || slotLabel === '20:00 - 22:00') &&
      (selectedDay === 17 || selectedDay === 18)
    ) {
      return { residentName: 'Pooja Verma', flatNumber: 'D-301' };
    }
    if (activeAmenity === 'TENNIS_COURT' && slotLabel === '06:00 - 08:00' && selectedDay === 17) {
      return { residentName: 'Aditya Sen', flatNumber: 'B-202' };
    }
    if (activeAmenity === 'COMMUNITY_HALL' && slotLabel === '18:00 - 20:00' && selectedDay === 20) {
      return { residentName: 'Society Banquet', flatNumber: 'Admin' };
    }
    return null;
  };

  const isSlotBooked = (slotLabel: string) => {
    return getSlotBookingInfo(slotLabel) !== null;
  };

  // Duration & Fee
  const totalDurationHours = 2.0;
  const calculatedCost = facility.hourlyRate * totalDurationHours;

  const handleOpenBookingModal = () => {
    setModalState('FORM');
    setShowConfirmModal(true);
  };

  const handleExecuteBooking = async () => {
    setIsSubmitting(true);
    const passCode = `NX-AMN-${Math.floor(1000 + Math.random() * 9000)}`;

    const newBooking: Partial<AmenityBooking> = {
      id: `bk-${Date.now()}`,
      amenityName: activeAmenity,
      flatNumber: selectedFlat,
      residentName: residentName || 'Resident',
      date: formattedDateStr,
      timeSlot: selectedSlot,
      status: 'CONFIRMED',
      amountPaid: calculatedCost,
    };

    // Save through callback to Firestore & parent state
    onBookAmenity(newBooking);

    setTimeout(() => {
      setIsSubmitting(false);
      setBookingSuccess(newBooking as AmenityBooking);
      setModalState('SUCCESS'); // Transition to Booking Success state
    }, 700);
  };

  const handleCopyPass = (code: string) => {
    navigator.clipboard?.writeText?.(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="min-h-screen bg-[#070a0f] text-slate-200 font-sans selection:bg-cyan-500 selection:text-black flex justify-center p-2 sm:p-6"
    >
      {/* Outer Shell strictly modeled after the uploaded experience */}
      <div className="w-full max-w-xl bg-[#090d14] border border-slate-800/80 shadow-2xl flex flex-col justify-between overflow-hidden">
        {/* TOP BAR / NAVIGATION */}
        <div className="border-b border-slate-800/90 px-4 py-3 bg-[#080b11] flex items-center justify-between text-xs tracking-wider">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-slate-300 hover:text-cyan-400 font-mono font-semibold transition group uppercase"
          >
            <ChevronLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5 text-slate-400 group-hover:text-cyan-400" />
            <span className="text-[11px] font-bold tracking-widest">BACK TO DASHBOARD</span>
          </button>

          <div className="flex items-center space-x-2 font-mono text-[10px] text-slate-400">
            <span className="text-slate-600">|</span>
            <span className="text-slate-300 font-semibold tracking-wider">SYS.0</span>
            <span className="text-cyan-400 font-bold">[NEXUS.OS]</span>
            <span className="text-slate-500">[REQ_ID: 9942]</span>
          </div>
        </div>

        {/* FACILITY QUICK SWITCHER TABS */}
        <div className="bg-[#0b1018] px-4 py-2 border-b border-slate-800/70 flex items-center space-x-2 overflow-x-auto no-scrollbar">
          {(Object.keys(AMENITIES_CATALOG) as AmenityBooking['amenityName'][]).map((key) => {
            const isSelected = activeAmenity === key;
            return (
              <button
                key={key}
                onClick={() => {
                  setActiveAmenity(key);
                  setBookingSuccess(null);
                }}
                className={`px-2.5 py-1 rounded text-[10px] font-mono whitespace-nowrap transition uppercase tracking-wider ${
                  isSelected
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/60 font-bold shadow-[0_0_10px_rgba(6,182,212,0.2)]'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900 border border-transparent'
                }`}
              >
                {key.replace('_', ' ')}
              </button>
            );
          })}
        </div>

        {/* MAIN SCROLLABLE CONTENT BODY */}
        <div className="p-5 sm:p-7 space-y-6 flex-1">
          {/* Breadcrumb Tag */}
          <div className="flex items-center space-x-2 text-[11px] font-mono font-medium tracking-widest text-slate-400">
            <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)] animate-pulse inline-block" />
            <span className="text-slate-400">FACILITY_PREVIEW</span>
            <span className="text-slate-600">//</span>
            <span className="text-cyan-300 font-semibold">{facility.codeName}</span>
          </div>

          {/* HERO BANNER CARD */}
          <div className="relative rounded-none border border-slate-800/90 overflow-hidden bg-slate-950 shadow-2xl aspect-[16/9] flex flex-col justify-between p-5 sm:p-6 group">
            {/* Background Image with Dark Vignette Overlay */}
            <img
              src={facility.imageUrl}
              alt={facility.codeName}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-60 filter contrast-125 brightness-90 transition-transform duration-700 group-hover:scale-105"
            />
            {/* Vignette Gradients */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/60" />

            {/* TOP RIGHT: Capacity Badge */}
            <div className="relative z-10 flex justify-end">
              <div className="px-3 py-1 bg-black/80 backdrop-blur-md border border-slate-700/80 text-slate-200 font-mono text-[10px] sm:text-[11px] tracking-widest uppercase font-semibold">
                {facility.capacityText}
              </div>
            </div>

            {/* BOTTOM LEFT: Architectural Serif Display Title */}
            <div className="relative z-10 space-y-0">
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-white tracking-widest font-normal uppercase leading-tight drop-shadow-md">
                {facility.displayTitleFirst}
              </h1>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-white tracking-widest font-normal uppercase leading-tight drop-shadow-md">
                {facility.displayTitleSecond}
              </h1>
            </div>
          </div>

          {/* EDITORIAL DESCRIPTION PARAGRAPH */}
          <p className="text-xs sm:text-sm text-slate-400/90 leading-relaxed font-normal tracking-wide">
            {facility.description}
          </p>

          {/* SECTION 01: SELECT TEMPORAL WINDOW (CALENDAR) */}
          <div className="space-y-4 pt-2">
            {/* Section Header with hairline divider */}
            <div className="border-b border-slate-800/80 pb-2">
              <span className="font-mono text-[11px] tracking-widest text-slate-400 uppercase font-semibold">
                01 <span className="text-slate-600">//</span> SELECT_TEMPORAL_WINDOW
              </span>
            </div>

            {/* Month & Navigation Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex items-center space-x-3">
                <h2 className="font-serif text-2xl sm:text-3xl text-slate-200 uppercase tracking-widest font-light">
                  {MONTH_NAMES[currentMonthIndex]}
                </h2>
                
                {/* Year Selector Dropdown for 2026 and forthcoming years */}
                <div className="relative inline-block">
                  <select
                    id="select-calendar-year"
                    value={currentYear}
                    onChange={(e) => setCurrentYear(Number(e.target.value))}
                    aria-label="Select Year"
                    className="bg-slate-900/90 border border-slate-700/80 hover:border-cyan-400 text-cyan-400 font-mono text-sm px-2.5 py-1 rounded cursor-pointer focus:outline-none focus:border-cyan-300"
                  >
                    {[2026, 2027, 2028, 2029, 2030, 2031, 2032].map((yr) => (
                      <option key={yr} value={yr} className="bg-slate-950 text-white font-mono">
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center space-x-1.5 font-mono">
                <button
                  id="btn-calendar-prev-month"
                  onClick={handlePrevMonth}
                  className="h-8 px-2.5 flex items-center justify-center space-x-1 border border-slate-700/80 hover:border-cyan-400 bg-slate-900/60 hover:bg-cyan-950/40 text-slate-300 hover:text-cyan-300 transition text-xs"
                  title="Previous Month"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">PREV</span>
                </button>
                <button
                  id="btn-calendar-next-month"
                  onClick={handleNextMonth}
                  className="h-8 px-2.5 flex items-center justify-center space-x-1 border border-slate-700/80 hover:border-cyan-400 bg-slate-900/60 hover:bg-cyan-950/40 text-slate-300 hover:text-cyan-300 transition text-xs"
                  title="Next Month"
                >
                  <span className="hidden sm:inline">NEXT</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Complete Calendar Grid (Entire Month) */}
            <div className="space-y-2">
              {/* Day Name Columns */}
              <div className="grid grid-cols-7 gap-2 text-center">
                {['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'].map((d) => (
                  <span key={d} className="font-mono text-[11px] text-slate-500 font-semibold tracking-wider">
                    {d}
                  </span>
                ))}
              </div>

              {/* Days Numbers Grid */}
              <div className="grid grid-cols-7 gap-2">
                {/* Leading Days from Prev Month (muted) */}
                {leadingDays.map((d, idx) => (
                  <div
                    key={`lead-${idx}-${d}`}
                    className="aspect-square flex items-center justify-center text-slate-600/50 font-serif text-sm select-none"
                  >
                    {d}
                  </div>
                ))}

                {/* All Current Month Days */}
                {monthDays.map((d) => {
                  const isSelected = selectedDay === d;
                  return (
                    <button
                      key={`day-${d}`}
                      onClick={() => setSelectedDay(d)}
                      className={`aspect-square flex items-center justify-center font-serif text-sm sm:text-base transition ${
                        isSelected
                          ? 'border-2 border-cyan-400 text-cyan-300 bg-cyan-950/30 font-bold shadow-[0_0_14px_rgba(6,182,212,0.35)]'
                          : 'border border-slate-700/70 hover:border-slate-400 bg-[#090d14] text-slate-300 hover:text-white'
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}

                {/* Trailing Days for Next Month (muted) */}
                {trailingDays.map((d, idx) => (
                  <div
                    key={`trail-${idx}-${d}`}
                    className="aspect-square flex items-center justify-center text-slate-600/40 font-serif text-sm select-none"
                  >
                    {d}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 02: ALLOCATE BLOCK (TIME SLOTS) */}
          <div className="space-y-4 pt-2">
            {/* Section Header with hairline divider & Facility Busy Hours Note */}
            <div className="border-b border-slate-800/80 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="font-mono text-[11px] tracking-widest text-slate-400 uppercase font-semibold">
                02 <span className="text-slate-600">//</span> ALLOCATE_BLOCK & TRAFFIC DEMARCATION
              </span>
              <span className="text-[10px] font-mono text-amber-400 flex items-center gap-1">
                <Flame className="w-3 h-3 text-amber-400" />
                <span>{facility.busyHoursDescription}</span>
              </span>
            </div>

            {/* COLOR DEMARCATION LEGEND */}
            <div className="bg-slate-950/90 border border-slate-800/80 p-2.5 rounded flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span className="text-slate-300 font-semibold">AVAILABLE</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.8)]" />
                <span className="text-amber-300 font-semibold">BUSY / PEAK HOURS</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                <span className="text-rose-400 font-semibold">BOOKED / RESERVED</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                <span className="text-cyan-300 font-semibold">SELECTED</span>
              </div>
            </div>

            {/* Time Slot Grid (2 columns on mobile, 4 columns on desktop for spacious layout) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {TIME_SLOTS.map((slot) => {
                const bookingInfo = getSlotBookingInfo(slot.label);
                const booked = bookingInfo !== null;
                const isSelected = selectedSlot === slot.label;
                const busyInfo = getFacilityBusyHourDetails(activeAmenity, slot.label);

                // 1. BOOKED / RESERVED STATE
                if (booked) {
                  return (
                    <div
                      key={slot.id}
                      className="p-3 bg-rose-950/20 border-2 border-rose-900/60 rounded flex flex-col justify-between cursor-not-allowed select-none transition text-left relative overflow-hidden"
                    >
                      <div className="flex items-center justify-between pb-1">
                        <span className="font-mono text-xs text-rose-300 font-bold tracking-tight">
                          {slot.label}
                        </span>
                        <Lock className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      </div>
                      <div className="mt-1 space-y-1">
                        <span className="px-1.5 py-0.5 rounded bg-rose-900/60 text-rose-300 border border-rose-700/60 text-[9px] font-mono font-bold block truncate">
                          RESERVED
                        </span>
                        <p className="text-[9px] font-mono text-slate-400 truncate">
                          {bookingInfo.flatNumber ? `Flat ${bookingInfo.flatNumber}` : 'Occupied'}
                        </p>
                      </div>
                    </div>
                  );
                }

                // 2. BUSY / PEAK HOURS STATE (SWIMMING POOL, GYMNASIUM, CLUBHOUSE, ETC.)
                if (busyInfo.isBusy) {
                  return (
                    <button
                      key={slot.id}
                      onClick={() => setSelectedSlot(slot.label)}
                      className={`p-3 rounded text-left transition flex flex-col justify-between relative overflow-hidden ${
                        isSelected
                          ? 'border-2 border-cyan-400 text-cyan-300 bg-cyan-950/50 font-bold shadow-[0_0_16px_rgba(6,182,212,0.35)]'
                          : 'border-2 border-amber-500/80 bg-gradient-to-br from-amber-950/40 via-amber-950/20 to-[#090d14] text-amber-200 hover:border-amber-400 hover:shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                      }`}
                    >
                      <div className="flex items-center justify-between pb-1">
                        <span className="font-mono text-xs font-bold tracking-tight text-white">
                          {slot.label}
                        </span>
                        <Flame className={`w-3.5 h-3.5 ${isSelected ? 'text-cyan-400' : 'text-amber-400 animate-pulse'}`} />
                      </div>
                      <div className="mt-1.5 space-y-0.5">
                        <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold tracking-wider block uppercase truncate ${
                          isSelected
                            ? 'bg-cyan-900/60 text-cyan-300 border border-cyan-500/60'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                        }`}>
                          🔥 {busyInfo.tag}
                        </span>
                        <div className="flex items-center justify-between text-[9px] font-mono text-amber-300/80 pt-0.5">
                          <span>{busyInfo.occupancyLoad}% LOAD</span>
                          <span className="text-emerald-400 font-bold">AVAILABLE</span>
                        </div>
                      </div>
                    </button>
                  );
                }

                // 3. AVAILABLE REGULAR HOURS
                return (
                  <button
                    key={slot.id}
                    onClick={() => setSelectedSlot(slot.label)}
                    className={`p-3 rounded text-left transition flex flex-col justify-between ${
                      isSelected
                        ? 'border-2 border-cyan-400 text-cyan-300 bg-cyan-950/40 font-bold shadow-[0_0_16px_rgba(6,182,212,0.35)]'
                        : 'border border-slate-700/80 hover:border-slate-400 bg-slate-900/60 text-slate-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between pb-1">
                      <span className="font-mono text-xs font-bold tracking-tight text-slate-200">
                        {slot.label}
                      </span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                    </div>
                    <div className="mt-1.5 space-y-0.5">
                      <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold block uppercase truncate ${
                        isSelected
                          ? 'bg-cyan-900/60 text-cyan-300 border border-cyan-500/60'
                          : 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60'
                      }`}>
                        STANDARD HOURS
                      </span>
                      <div className="text-[9px] font-mono text-slate-400 pt-0.5">
                        {slot.timeRange}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* TOTAL DURATION & EXECUTION BAR */}
          <div className="space-y-5 pt-4 border-t border-slate-800/80">
            {/* Summary Row */}
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-xs tracking-widest text-slate-400 uppercase">
                TOTAL DURATION
              </span>
              <span className="font-serif text-2xl sm:text-3xl text-slate-200 uppercase tracking-wider font-light">
                {totalDurationHours.toFixed(1)} HRS
              </span>
            </div>

            {/* Success notification if booked */}
            {bookingSuccess && (
              <div className="p-3 bg-cyan-950/40 border border-cyan-500/50 rounded-none text-xs space-y-1">
                <div className="flex items-center space-x-2 text-cyan-300 font-mono font-bold">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>RESERVATION_CONFIRMED // ID: {bookingSuccess.id}</span>
                </div>
                <p className="text-[11px] font-mono text-slate-400">
                  {facility.displayTitleFirst} {facility.displayTitleSecond} • {bookingSuccess.date} • {bookingSuccess.timeSlot} • Flat {bookingSuccess.flatNumber}
                </p>
              </div>
            )}

            {/* Primary Action Button */}
            <button
              onClick={handleOpenBookingModal}
              className="w-full py-4 px-6 border border-slate-700 hover:border-cyan-400 bg-transparent hover:bg-cyan-950/30 text-slate-300 hover:text-cyan-300 font-mono text-xs sm:text-sm tracking-widest uppercase transition flex items-center justify-center space-x-3 group"
            >
              <span>INITIALIZE BOOKING SEQUENCE</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 text-slate-400 group-hover:text-cyan-300" />
            </button>
          </div>
        </div>

        {/* TELEMETRY FOOTER BAR */}
        <div className="border-t border-slate-800/90 px-4 py-2.5 bg-[#080b11] flex items-center justify-between font-mono text-[10px] text-slate-500 tracking-wider select-none">
          <div>
            [X:{mouseCoords.x} Y:{mouseCoords.y}]
          </div>
          <div className="text-slate-400 font-semibold">
            {liveTime}
          </div>
        </div>
      </div>

      {/* CONFIRMATION SEQUENCE / BOOKING SUCCESS MODAL */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          {modalState === 'FORM' ? (
            /* STATE 1: BOOKING VERIFICATION & ALLOCATION FORM */
            <div className="bg-[#090d14] border border-cyan-500/60 max-w-md w-full p-6 text-slate-200 space-y-5 shadow-[0_0_30px_rgba(6,182,212,0.2)] animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping inline-block" />
                  <h3 className="font-mono text-xs font-bold text-white uppercase tracking-widest">
                    CONFIRM_RESERVATION_SEQUENCE
                  </h3>
                </div>
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="text-slate-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className="p-3 bg-black border border-slate-800 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">FACILITY:</span>
                    <span className="text-cyan-300 font-bold">
                      {facility.displayTitleFirst} {facility.displayTitleSecond}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">DATE:</span>
                    <span className="text-white">{formattedDateStr}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">WINDOW:</span>
                    <span className="text-cyan-300">{selectedSlot} (2.0 HRS)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">ESTIMATED FEE:</span>
                    <span className="text-emerald-400 font-bold">₹{calculatedCost}</span>
                  </div>
                </div>

                {/* Resident Flat Verification */}
                <div className="space-y-2 pt-1">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">
                      ALLOCATED RESIDENT FLAT:
                    </label>
                    <select
                      value={selectedFlat}
                      onChange={(e) => {
                        setSelectedFlat(e.target.value);
                        const matched = flats.find((f) => f.flatNumber === e.target.value);
                        if (matched) setResidentName(matched.residentName);
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-none p-2.5 text-xs text-white focus:border-cyan-500 outline-none"
                    >
                      {flats.length > 0 ? (
                        flats.map((f) => (
                          <option key={f.id} value={f.flatNumber}>
                            {f.flatNumber} - {f.residentName} ({f.residentType})
                          </option>
                        ))
                      ) : (
                        <>
                          <option value="A-101">A-101 - Vikram Sharma</option>
                          <option value="A-202">A-202 - Priya Verma</option>
                          <option value="B-101">B-101 - Rajesh Kulkarni</option>
                          <option value="C-301">C-301 - Neha Deshmukh</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">
                      EXPECTED ATTENDEES (MAX {facility.maxPax}):
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={facility.maxPax}
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-none p-2.5 text-xs text-white focus:border-cyan-500 outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 py-2.5 border border-slate-800 hover:bg-slate-900 text-slate-400 text-xs font-mono uppercase tracking-wider transition"
                >
                  ABORT
                </button>
                <button
                  onClick={handleExecuteBooking}
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs uppercase tracking-wider transition flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(6,182,212,0.4)] disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>AUTHENTICATING...</span>
                  ) : (
                    <>
                      <span>CONFIRM & LOCK</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            /* STATE 2: BOOKING SUCCESS STATE TRANSITION */
            <div className="bg-[#090d14] border-2 border-cyan-400/80 max-w-lg w-full p-6 sm:p-7 text-slate-200 space-y-6 shadow-[0_0_40px_rgba(6,182,212,0.3)] animate-in fade-in zoom-in-95 duration-300 relative overflow-hidden">
              {/* Subtle architectural grid backdrop accent */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

              {/* Success Header with glowing badge */}
              <div className="flex items-start justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/80 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)]">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="font-mono text-[10px] text-cyan-400 uppercase tracking-widest font-semibold block">
                      RESERVATION SEQUENCE // COMPLETED
                    </span>
                    <h3 className="font-serif text-xl sm:text-2xl text-white font-normal uppercase tracking-wider">
                      BOOKING CONFIRMED
                    </h3>
                  </div>
                </div>

                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="text-slate-500 hover:text-white p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* RESERVATION DETAILS SUMMARY CARD */}
              <div className="bg-black/90 border border-slate-800/90 rounded-none p-4 sm:p-5 space-y-4 font-mono text-xs relative">
                {/* Top Reference Code and Timestamp */}
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest block">PASS ID:</span>
                    <span className="text-cyan-300 font-bold text-sm tracking-wider">
                      {bookingSuccess?.id || `NX-AMN-${Math.floor(1000 + Math.random() * 9000)}`}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopyPass(bookingSuccess?.id || 'NX-AMN-9942')}
                    className="flex items-center space-x-1.5 px-2.5 py-1 bg-slate-900 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 rounded text-[10px] transition"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">COPIED</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>COPY ID</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Facility & Location info */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest block">FACILITY:</span>
                  <div className="text-white text-sm font-bold flex items-center justify-between">
                    <span>{facility.displayTitleFirst} {facility.displayTitleSecond}</span>
                    <span className="text-[11px] font-normal text-cyan-400 font-mono">[{facility.codeName}]</span>
                  </div>
                  <div className="flex items-center space-x-1.5 text-slate-400 text-[11px] pt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>{facility.location}</span>
                  </div>
                </div>

                {/* Matrix Grid details */}
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800/80">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest block">SCHEDULED DATE:</span>
                    <span className="text-slate-200 font-semibold">{bookingSuccess?.date || formattedDateStr}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest block">ALLOCATED WINDOW:</span>
                    <span className="text-cyan-300 font-semibold">{bookingSuccess?.timeSlot || selectedSlot}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest block">RESIDENT ALLOCATION:</span>
                    <span className="text-slate-200">Flat {bookingSuccess?.flatNumber || selectedFlat} • {bookingSuccess?.residentName || residentName}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest block">TOTAL FEE (PAID):</span>
                    <span className="text-emerald-400 font-bold text-sm">₹{bookingSuccess?.amountPaid || calculatedCost}</span>
                  </div>
                </div>

                {/* Digital Access QR Token Indicator */}
                <div className="p-3 bg-slate-950 border border-slate-800 flex items-center justify-between mt-2">
                  <div className="flex items-center space-x-2.5">
                    <QrCode className="w-5 h-5 text-cyan-400" />
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">DIGITAL SMART-GATE PASS</span>
                      <span className="text-[9px] text-slate-500">Synced with AI Gate Trajectory & RFID Readers</span>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-bold">
                    ACTIVE
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  onClick={() => {
                    setModalState('FORM');
                    setShowConfirmModal(false);
                  }}
                  className="flex-1 py-3 border border-slate-700 hover:border-cyan-400 bg-slate-900/60 hover:bg-cyan-950/30 text-slate-300 hover:text-cyan-300 font-mono text-xs uppercase tracking-widest transition flex items-center justify-center space-x-2"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>RETURN TO CALENDAR</span>
                </button>

                <button
                  onClick={onBack}
                  className="flex-1 py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs uppercase tracking-widest transition flex items-center justify-center space-x-2 shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>BACK TO DASHBOARD</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

