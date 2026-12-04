import React, { useState, useEffect } from 'react';
import { apiUrl } from '../platform/apiBase';
import {
  Building,
  Flat,
  PaymentInvoice,
  VisitorLog,
  SecurityAlert,
  Complaint,
  AmenityBooking,
} from '../types';
import { DemoAccount } from '../data/demoAccounts';
import { VisitorQRCodePass } from './VisitorQRCodePass';
import {
  Sun,
  Moon,
  CloudSun,
  Droplets,
  Zap,
  Users,
  Calendar,
  AlertCircle,
  Wrench,
  Sparkles,
  QrCode,
  Plus,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Building2,
  Boxes,
  Bell,
  Check,
  ChevronRight,
  Power,
  Lock,
  Unlock,
  Home,
  MessageSquare,
  Compass,
  FileText,
  Activity,
  X,
  Share2,
  RefreshCw,
  Radio,
  Wifi,
  Flame,
  Gauge,
  Layers,
  Copy,
  Key,
  Code2,
} from 'lucide-react';
import {
  fetchLatestEsp32Reading,
  sendTestEsp32Reading,
  fetchLivePackets,
  toggleTelemetrySimulation,
} from '../services/esp32Api';
import { ESP32SensorReading } from '../types';

interface ResidentTodayViewProps {
  buildings: Building[];
  flats: Flat[];
  invoices: PaymentInvoice[];
  visitors: VisitorLog[];
  alerts: SecurityAlert[];
  complaints: Complaint[];
  amenities: AmenityBooking[];
  onTabChange: (tab: any) => void;
  onPayInvoice?: (id: string, method: PaymentInvoice['paymentMethod']) => void;
  onAddComplaint: (c: Partial<Complaint>) => void;
  onBookAmenity: (a: Partial<AmenityBooking>) => void;
  activeSessionUser?: DemoAccount | null;
}

export const ResidentTodayView: React.FC<ResidentTodayViewProps> = ({
  buildings,
  flats,
  invoices,
  visitors,
  alerts,
  complaints,
  amenities,
  onTabChange,
  onPayInvoice,
  onAddComplaint,
  onBookAmenity,
  activeSessionUser,
}) => {
  // Target flat details for resident
  const targetFlatNumber = activeSessionUser?.flatNumber || 'A-101';
  const isTenant = activeSessionUser?.designation?.toLowerCase().includes('tenant');
  const myFlat = flats.find((f) => f.flatNumber === targetFlatNumber) || {
    ...flats[0],
    flatNumber: targetFlatNumber,
    residentName: activeSessionUser?.name || 'Vikram Sharma',
    residentType: isTenant ? ('TENANT' as const) : ('OWNER' as const),
    waterUsageToday: 142,
    powerUsageToday: 6.4,
  };
  const myInvoice = invoices.find((i) => i.flatNumber === targetFlatNumber) || invoices[0];

  // Telemetry loading states
  const [isSocietyLoading, setIsSocietyLoading] = useState(true);
  const [isTelemetryLoading, setIsTelemetryLoading] = useState(true);
  const [lastSyncTime, setLastSyncTime] = useState('Just now');

  useEffect(() => {
    // Initial fetch simulation
    const timer1 = setTimeout(() => setIsSocietyLoading(false), 900);
    const timer2 = setTimeout(() => setIsTelemetryLoading(false), 1200);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  const [esp32Data, setEsp32Data] = useState<{
    isLive: boolean;
    reading: ESP32SensorReading | null;
  }>({ isLive: true, reading: null });

  const [showCredentialsModal, setShowCredentialsModal] = useState(false);
  const [credentialsTab, setCredentialsTab] = useState<'SKETCH' | 'CREDENTIALS'>('SKETCH');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedSketch, setCopiedSketch] = useState(false);

  const [ingestUrl, setIngestUrl] = useState<string>(
    'https://ais-dev-rqkqgca7msicfhkaptrifn-351242937224.asia-southeast1.run.app/api/esp32/telemetry'
  );
  const espApiKey = 'esp32_harsh_sec_9941a87b';
  const espDeviceId = 'ESP32-HARSH-001';

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location?.origin) {
      setIngestUrl(`${window.location.origin}/api/esp32/telemetry`);
    }
  }, []);

  const [syncingTurbidity, setSyncingTurbidity] = useState(false);
  const [syncSuccessMessage, setSyncSuccessMessage] = useState<string | null>(null);
  const [isSimulationActive, setIsSimulationActive] = useState(false);
  const [sseConnected, setSseConnected] = useState(false);
  const [lastPacketTime, setLastPacketTime] = useState<string | null>(null);
  const [livePackets, setLivePackets] = useState<any[]>([]);
  const [showLiveFeedDrawer, setShowLiveFeedDrawer] = useState(false);

  const fetchReadingData = () => {
    fetchLatestEsp32Reading('ESP32-HARSH-001').then((res) => {
      if (res && res.success) {
        setEsp32Data({
          isLive: res.device.isLive,
          reading: res.latestReading,
        });
        if (res.isSimulationActive !== undefined) {
          setIsSimulationActive(res.isSimulationActive);
        }
      }
    });
  };

  const refreshLivePackets = async () => {
    const data = await fetchLivePackets();
    if (data && data.success) {
      setLivePackets(data.packets || []);
      setIsSimulationActive(!!data.isSimulationActive);
    }
  };

  useEffect(() => {
    fetchReadingData();
    refreshLivePackets();
    // 2-second fallback polling for ultra-responsive live display
    const interval = setInterval(() => {
      fetchReadingData();
    }, 2000);

    // Real-Time Server-Sent Events (SSE) Stream
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource(apiUrl('/api/esp32/stream'));
      eventSource.onopen = () => {
        setSseConnected(true);
      };
      eventSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === 'TELEMETRY_UPDATE' && payload.reading) {
            setEsp32Data({
              isLive: true,
              reading: payload.reading,
            });
            setLastPacketTime(new Date().toLocaleTimeString());
          }
        } catch {
          // ignore parse errors
        }
      };
      eventSource.onerror = () => {
        setSseConnected(false);
      };
    } catch (e) {
      console.warn('SSE not initialized:', e);
    }

    return () => {
      clearInterval(interval);
      if (eventSource) {
        eventSource.close();
      }
    };
  }, []);

  const handleToggleSimulation = async () => {
    const nextState = !isSimulationActive;
    const res = await toggleTelemetrySimulation(nextState, 2500);
    if (res && res.success) {
      setIsSimulationActive(nextState);
      setSyncSuccessMessage(
        nextState
          ? 'Continuous 2.5s live data feed activated! Watch numbers update in real-time.'
          : 'Continuous live data feed stopped.'
      );
      fetchReadingData();
      refreshLivePackets();
      setTimeout(() => setSyncSuccessMessage(null), 4000);
    }
  };

  const handleSyncLiveTurbidity = async () => {
    setSyncingTurbidity(true);
    try {
      const res = await sendTestEsp32Reading({
        deviceId: 'ESP32-HARSH-001',
        turbidityRaw: 1698,
        turbidityVoltage: 1.368,
        turbidityNTU: 1405.8,
        waterQualityText: 'Dirty',
      });
      if (res && res.success) {
        setSyncSuccessMessage('Telemetry synced! 1698 ADC / 1.368 V / Water Quality: Dirty is now live.');
        fetchReadingData();
        setTimeout(() => setSyncSuccessMessage(null), 4000);
      }
    } catch (err) {
      console.error('Sync failed:', err);
    } finally {
      setSyncingTurbidity(false);
    }
  };

  const handleRefreshTelemetry = () => {
    setIsTelemetryLoading(true);
    setIsSocietyLoading(true);
    fetchReadingData();
    setTimeout(() => {
      setIsSocietyLoading(false);
    }, 500);
    setTimeout(() => {
      setIsTelemetryLoading(false);
      setLastSyncTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 800);
  };

  // Smart flat controls
  const [flatLights, setFlatLights] = useState(true);
  const [solenoidOpen, setSolenoidOpen] = useState(true);

  // Modals state
  const [showVisitorModal, setShowVisitorModal] = useState(false);
  const [showAmenityModal, setShowAmenityModal] = useState(false);
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const [showNoticesModal, setShowNoticesModal] = useState(false);
  const [activeViewPass, setActiveViewPass] = useState<Partial<VisitorLog> | null>(null);

  // Visitor Form State
  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitorVehicle, setVisitorVehicle] = useState('');
  const [visitorPurpose, setVisitorPurpose] = useState<'GUEST' | 'DELIVERY' | 'CAB' | 'SERVICE'>('GUEST');
  const [durationHours, setDurationHours] = useState(4);
  const [createdPass, setCreatedPass] = useState<Partial<VisitorLog> | null>(null);

  // Amenity Booking Form State
  const [selectedAmenity, setSelectedAmenity] = useState('Gym & Fitness Center');
  const [bookingDate, setBookingDate] = useState('Today (7:00 PM - 9:00 PM)');
  const [amenityBookedSuccess, setAmenityBookedSuccess] = useState(false);

  // Complaint Form State
  const [complaintCategory, setComplaintCategory] = useState('PLUMBING');
  const [complaintTitle, setComplaintTitle] = useState('');
  const [complaintDescription, setComplaintDescription] = useState('');
  const [complaintSuccess, setComplaintSuccess] = useState(false);

  // Time Greeting determination
  const currentHour = new Date().getHours();
  const greetingTime =
    currentHour < 12
      ? { text: 'Good morning', icon: <Sun className="w-5 h-5 text-amber-400" /> }
      : currentHour < 17
      ? { text: 'Good afternoon', icon: <CloudSun className="w-5 h-5 text-amber-400" /> }
      : { text: 'Good evening', icon: <Moon className="w-5 h-5 text-indigo-400" /> };

  const handleCreateVisitorPass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim()) return;

    const code = 'NX-' + Math.floor(1000 + Math.random() * 9000);
    const now = new Date();
    const expiry = new Date(now.getTime() + durationHours * 3600 * 1000);

    const newPass: Partial<VisitorLog> = {
      id: `pass-${Date.now()}`,
      visitorName: visitorName.trim(),
      visitorPhone: visitorPhone || '+91 98765 43210',
      flatNumber: myFlat.flatNumber,
      hostResidentName: myFlat.residentName,
      visitorType: visitorPurpose,
      entryTime: 'Expected Today',
      passCode: code,
      status: 'EXPECTED',
      vehicleNumber: visitorVehicle || undefined,
      validFrom: now.toISOString(),
      validUntil: expiry.toISOString(),
      durationHours: durationHours,
      qrToken: `TOKEN-${code}-${Date.now()}`,
    };

    setCreatedPass(newPass);
  };

  const handleAmenitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onBookAmenity({
      amenityName: selectedAmenity,
      flatNumber: myFlat.flatNumber,
      residentName: myFlat.residentName,
      timeSlot: bookingDate,
      status: 'CONFIRMED',
    });
    setAmenityBookedSuccess(true);
    setTimeout(() => {
      setAmenityBookedSuccess(false);
      setShowAmenityModal(false);
    }, 2000);
  };

  const handleComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintTitle.trim()) return;

    onAddComplaint({
      title: complaintTitle.trim(),
      category: complaintCategory as any,
      flatNumber: myFlat.flatNumber,
      residentName: myFlat.residentName,
      description: complaintDescription.trim() || 'Resident logged service request from Today portal.',
      priority: 'MEDIUM',
    });

    setComplaintSuccess(true);
    setComplaintTitle('');
    setComplaintDescription('');
    setTimeout(() => {
      setComplaintSuccess(false);
      setShowComplaintModal(false);
    }, 2000);
  };

  // Static/dynamic Notices for society
  const notices = [
    {
      id: 'n1',
      title: 'Lift #2 Preventive Maintenance Scheduled',
      date: 'Tomorrow, 10:00 AM – 12:00 PM',
      tower: `Tower ${myFlat.flatNumber.charAt(0)}`,
      important: true,
      category: 'MAINTENANCE',
      content:
        'Quarterly safety inspection and cable lubrication for Passenger Lift #2. Service lift remains fully operational.',
    },
    {
      id: 'n2',
      title: 'Rooftop Solar Substation Cleaning Complete',
      date: 'Yesterday',
      tower: 'All Towers',
      important: false,
      category: 'ENERGY',
      content:
        'Bi-monthly de-dusting of 120kW rooftop solar array completed. Solar generation is currently operating at 98.4% peak efficiency.',
    },
    {
      id: 'n3',
      title: 'Monsoon Rainwater Harvesting Tank Inspection',
      date: '3 days ago',
      tower: 'Central Garden',
      important: false,
      category: 'WATER',
      content:
        'Dual underground storage tanks reached 82% capacity. Multi-stage filtration backwash complete and water is ready for landscape reuse.',
    },
  ];

  // AI Personalized Insights List
  const aiInsights = [
    {
      icon: '💧',
      title: 'Water Insight',
      text: 'Water consumption is 8% lower than last week. Great conservation!',
      badge: 'Eco Friendly',
      badgeColor: 'text-sky-400 bg-sky-950/60 border-sky-800',
    },
    {
      icon: '🚗',
      title: 'Visitor Insight',
      text: 'Your visitor Rahul is arriving at 6:30 PM. Gate 1 has been pre-notified.',
      badge: 'Gate Sync',
      badgeColor: 'text-emerald-400 bg-emerald-950/60 border-emerald-800',
    },
    {
      icon: '🏋️',
      title: 'Amenity Insight',
      text: 'Gym booking today, 7:00–9:00 PM. Clubhouse peak crowd is usually after 8:15 PM.',
      badge: 'Clubhouse',
      badgeColor: 'text-purple-400 bg-purple-950/60 border-purple-800',
    },
    {
      icon: '🛠️',
      title: 'Building Notice',
      text: `Lift #2 maintenance scheduled tomorrow 10:00 AM – 12:00 PM in Tower ${myFlat.flatNumber.charAt(0)}.`,
      badge: 'Notice',
      badgeColor: 'text-amber-400 bg-amber-950/60 border-amber-800',
    },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 text-slate-200">
      {/* 1. GREETING & SOCIETY STATUS HEADER */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800/90 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800/80 font-bold">
                {greetingTime.icon}
                <span>Today's Briefing</span>
              </span>
              <span className="text-slate-400">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {greetingTime.text},{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-emerald-300">
                {activeSessionUser?.name || myFlat.residentName}
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-400 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-slate-500" />
              <span>
                Tower {myFlat.flatNumber.charAt(0)} • Flat {myFlat.flatNumber} ({isTenant ? 'Tenant' : 'Owner'}) • Green Valley Heights
              </span>
            </p>
          </div>

          {/* Society Status Banner */}
          <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl flex flex-col gap-2.5 md:min-w-[300px]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                Society Status
              </span>
              {isSocietyLoading ? (
                <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800 text-[10px] font-bold font-mono animate-pulse">
                  <RefreshCw className="w-2.5 h-2.5 animate-spin text-indigo-400" />
                  <span>Syncing Live...</span>
                </span>
              ) : (
                <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-bold font-mono transition-all duration-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  All Systems Normal
                </span>
              )}
            </div>

            {isSocietyLoading ? (
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-800/80">
                <div className="flex items-center gap-1.5 text-slate-500 animate-pulse">
                  <div className="w-3 h-3 rounded-full bg-slate-800 animate-pulse" />
                  <div className="h-3 w-20 bg-slate-800/80 rounded animate-pulse" />
                </div>
                <div className="flex items-center gap-1.5 text-slate-500 animate-pulse">
                  <div className="w-3 h-3 rounded-full bg-slate-800 animate-pulse" />
                  <div className="h-3 w-16 bg-slate-800/80 rounded animate-pulse" />
                </div>
                <div className="flex items-center gap-1.5 text-slate-500 animate-pulse">
                  <div className="w-3 h-3 rounded-full bg-slate-800 animate-pulse" />
                  <div className="h-3 w-22 bg-slate-800/80 rounded animate-pulse" />
                </div>
                <div className="flex items-center gap-1.5 text-slate-500 animate-pulse">
                  <div className="w-3 h-3 rounded-full bg-slate-800 animate-pulse" />
                  <div className="h-3 w-18 bg-slate-800/80 rounded animate-pulse" />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300 pt-1 border-t border-slate-800/80 animate-in fade-in duration-300">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  <span>Water Supply Active</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  <span>2/2 Lifts Online</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  <span>Gate Security Manned</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span>Solar Grid Active</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. PERSONALIZED AI INSIGHTS ("WHAT DO I NEED TO KNOW TODAY?") */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <h2 className="text-sm font-bold text-white tracking-wide uppercase font-mono">
              What you need to know today
            </h2>
          </div>
          <span className="text-[11px] text-indigo-400 font-mono">Nexus AI Personalized Daily Digest</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {aiInsights.map((insight, idx) => (
            <div
              key={idx}
              className="bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 transition-all duration-200 shadow-md flex flex-col justify-between space-y-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xl">{insight.icon}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border font-mono ${insight.badgeColor}`}
                  >
                    {insight.badge}
                  </span>
                </div>
                <h3 className="text-xs font-bold text-white">{insight.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{insight.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. QUICK ACTIONS BAR (WARM & ACCESSIBLE) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-lg">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-indigo-400" />
            Quick Actions
          </span>
          <span className="text-[11px] text-slate-500 font-mono">1-Tap Resident Services</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          <button
            id="btn-quick-approve-visitor"
            onClick={() => setShowVisitorModal(true)}
            className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950 hover:bg-indigo-950/60 border border-slate-800 hover:border-indigo-700/80 text-slate-200 hover:text-white transition group shadow-sm text-center"
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-1.5 group-hover:scale-110 transition">
              <QrCode className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold">Approve Visitor</span>
            <span className="text-[10px] text-slate-500 font-mono">Pass / QR</span>
          </button>

          <button
            id="btn-quick-book-amenity"
            onClick={() => setShowAmenityModal(true)}
            className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950 hover:bg-emerald-950/60 border border-slate-800 hover:border-emerald-700/80 text-slate-200 hover:text-white transition group shadow-sm text-center"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-1.5 group-hover:scale-110 transition">
              <Calendar className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold">Book Amenity</span>
            <span className="text-[10px] text-slate-500 font-mono">Gym / Pool</span>
          </button>

          <button
            id="btn-quick-submit-complaint"
            onClick={() => setShowComplaintModal(true)}
            className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950 hover:bg-amber-950/60 border border-slate-800 hover:border-amber-700/80 text-slate-200 hover:text-white transition group shadow-sm text-center"
          >
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center mb-1.5 group-hover:scale-110 transition">
              <Wrench className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold">Submit Complaint</span>
            <span className="text-[10px] text-slate-500 font-mono">Service Desk</span>
          </button>

          <button
            id="btn-quick-view-utilities"
            onClick={() => onTabChange('WATER_MANAGEMENT')}
            className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950 hover:bg-sky-950/60 border border-slate-800 hover:border-sky-700/80 text-slate-200 hover:text-white transition group shadow-sm text-center"
          >
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center mb-1.5 group-hover:scale-110 transition">
              <Droplets className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold">View Utilities</span>
            <span className="text-[10px] text-slate-500 font-mono">Water & Power</span>
          </button>

          <button
            id="btn-quick-view-notices"
            onClick={() => setShowNoticesModal(true)}
            className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950 hover:bg-purple-950/60 border border-slate-800 hover:border-purple-700/80 text-slate-200 hover:text-white transition group shadow-sm text-center"
          >
            <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center mb-1.5 group-hover:scale-110 transition">
              <Bell className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold">View Notices</span>
            <span className="text-[10px] text-slate-500 font-mono">RWA Board</span>
          </button>
        </div>
      </div>

      {/* ESP32 HARDWARE TELEMETRY SPOTLIGHT (Flat B-201 / Harsh Gosalia) */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/50 border border-emerald-500/30 hover:border-emerald-500/60 rounded-3xl p-5 sm:p-6 shadow-xl transition space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">
                  ESP32 Real-Time Sensor Node
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono font-bold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  {sseConnected ? 'SSE Live Stream Active' : esp32Data.isLive ? 'Online • 2s Polling' : 'Offline'}
                </span>
                <span className="text-[10px] text-slate-400 font-mono hidden md:inline">
                  Device: ESP32-HARSH-001 (Flat B-201)
                </span>
                {isSimulationActive && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono font-bold animate-pulse">
                    Continuous Feed (2.5s)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                PZEM Power • Water Flow • Water Pressure • Fire Detection • Storage Level • Turbidity
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            <button
              id="btn-toggle-live-feed"
              onClick={handleToggleSimulation}
              className={`px-3.5 py-2 font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-md ${
                isSimulationActive
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 border border-amber-400'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
              }`}
              title="Continuously simulate real-time sensor jitter stream (2.5s interval)"
            >
              <Activity className={`w-3.5 h-3.5 ${isSimulationActive ? 'animate-spin' : 'text-amber-400'}`} />
              <span>{isSimulationActive ? 'Stop Continuous Stream' : 'Start Continuous Live Feed'}</span>
            </button>

            <button
              id="btn-show-esp-credentials"
              onClick={() => setShowCredentialsModal(true)}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/40 font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-md"
            >
              <Key className="w-3.5 h-3.5 text-emerald-400" />
              <span>Upload ESP Data / API Key</span>
            </button>

            <button
              id="btn-goto-esp32-monitor"
              onClick={() => onTabChange('ESP32_SENSOR_MONITOR')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-md"
            >
              <span>Open ESP32 Live Telemetry Hub</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live snapshot pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-amber-400/90 font-semibold block flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" /> Power This Month
            </span>
            <span className="font-extrabold text-amber-300 text-sm">
              {esp32Data.reading ? `${esp32Data.reading.energy.toFixed(2)} kWh` : '42.70 kWh'}
            </span>
            <span className="text-[10px] text-slate-500 block">
              {esp32Data.reading ? `${esp32Data.reading.power.toFixed(0)} W inst.` : '1,244 W'}
            </span>
          </div>

          <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-sky-400/90 font-semibold block flex items-center gap-1">
              <Droplets className="w-3 h-3 text-sky-400" /> Total Water
            </span>
            <span className="font-extrabold text-sky-300 text-sm">
              {esp32Data.reading ? `${esp32Data.reading.totalWater.toFixed(1)} L` : '128.4 L'}
            </span>
            <span className="text-[10px] text-slate-500 block">
              {esp32Data.reading ? `${esp32Data.reading.flowRate.toFixed(1)} L/min` : '4.8 L/min'}
            </span>
          </div>

          <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-cyan-400/90 font-semibold block flex items-center gap-1">
              <Gauge className="w-3 h-3 text-cyan-400" /> Line Pressure
            </span>
            <span className="font-extrabold text-cyan-300 text-sm">
              {esp32Data.reading ? `${esp32Data.reading.pressure.toFixed(2)} bar` : '2.80 bar'}
            </span>
            <span className="text-[10px] text-slate-500 block">
              Nominal Range
            </span>
          </div>

          <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 font-semibold block flex items-center gap-1">
              <Flame className={`w-3 h-3 ${esp32Data.reading?.fireDetected ? 'text-rose-500 animate-bounce' : 'text-emerald-400'}`} /> Fire State
            </span>
            <span className={`font-extrabold text-sm ${esp32Data.reading?.fireDetected ? 'text-rose-400' : 'text-emerald-400'}`}>
              {esp32Data.reading?.fireDetected ? '🔥 FIRE DETECTED' : 'SAFE (Normal)'}
            </span>
            <span className="text-[10px] text-slate-500 block">
              Thermal Profile OK
            </span>
          </div>

          <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-sky-400/90 font-semibold block flex items-center gap-1">
              <Layers className="w-3 h-3 text-sky-400" /> Water Storage
            </span>
            <span className="font-extrabold text-white text-sm">
              {esp32Data.reading ? `${esp32Data.reading.waterStoragePercentage}%` : '78%'}
            </span>
            <span className="text-[10px] text-slate-500 block">
              {esp32Data.reading ? `${esp32Data.reading.waterLevel} L / 1000 L` : '780 L'}
            </span>
          </div>

          {/* Turbidity Pill with dynamic dirty/clean hardware indicators */}
          {(() => {
            const isDirty = esp32Data.reading?.waterQualityText?.toLowerCase().includes('dirty') ||
              (esp32Data.reading?.turbidityVoltage !== undefined && esp32Data.reading.turbidityVoltage < 2.0);
            return (
              <div className={`p-2.5 rounded-xl border transition ${isDirty ? 'bg-rose-950/40 border-rose-800/80 shadow-rose-950/30' : 'bg-slate-950/70 border-slate-800'}`}>
                <span className={`text-[10px] font-semibold block flex items-center gap-1 ${isDirty ? 'text-rose-400' : 'text-emerald-400/90'}`}>
                  <Droplets className={`w-3 h-3 ${isDirty ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`} /> Turbidity Quality
                </span>
                <span className={`font-extrabold text-sm ${isDirty ? 'text-rose-300' : 'text-emerald-300'}`}>
                  {esp32Data.reading?.waterQualityText ? (
                    `${esp32Data.reading.waterQualityText.toUpperCase()} (${esp32Data.reading.turbidityVoltage?.toFixed(3) || '1.368'} V)`
                  ) : esp32Data.reading?.turbidityNTU ? (
                    `${esp32Data.reading.turbidityNTU.toFixed(1)} NTU`
                  ) : (
                    'DIRTY (1.368 V)'
                  )}
                </span>
                <span className={`text-[10px] block ${isDirty ? 'text-rose-400/90 font-semibold' : 'text-slate-500'}`}>
                  {esp32Data.reading?.turbidityRaw ? `Raw ADC: ${esp32Data.reading.turbidityRaw}` : 'Raw ADC: 1698'}
                </span>
              </div>
            );
          })()}
        </div>

        {/* Real-time Hardware Stream Banner */}
        <div className="p-3 bg-slate-950/90 rounded-2xl border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
            </span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-white">
                  ESP32 Turbidity Transducer Stream:
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono font-bold">
                  LIVE READY
                </span>
                {lastPacketTime && (
                  <span className="text-[10px] text-slate-400 font-mono">
                    Last sync: {lastPacketTime}
                  </span>
                )}
              </div>
              <div className="font-mono text-slate-300 text-[11px] mt-0.5 flex items-center gap-2 flex-wrap">
                <span>Raw ADC: <strong className="text-cyan-300">{esp32Data.reading?.turbidityRaw ?? 1698}</strong></span>
                <span>•</span>
                <span>Transducer Voltage: <strong className="text-amber-300">{esp32Data.reading ? esp32Data.reading.turbidityVoltage.toFixed(3) : '1.368'} V</strong></span>
                <span>•</span>
                <span>Water Quality: <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 font-bold border border-rose-800 text-[10px]">{esp32Data.reading?.waterQualityText ?? 'Dirty'}</span></span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto flex-wrap">
            <button
              onClick={handleSyncLiveTurbidity}
              disabled={syncingTurbidity}
              className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/50 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
              title="Click to force immediate sync of 1698 ADC / 1.368 V"
            >
              <Radio className={`w-3.5 h-3.5 text-emerald-400 ${syncingTurbidity ? 'animate-spin' : ''}`} />
              <span>{syncingTurbidity ? 'Syncing...' : 'Sync Sensor Now'}</span>
            </button>
            <button
              onClick={() => {
                setShowLiveFeedDrawer(!showLiveFeedDrawer);
                if (!showLiveFeedDrawer) refreshLivePackets();
              }}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-sky-400 border border-sky-500/40 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            >
              <Activity className="w-3.5 h-3.5 text-sky-400" />
              <span>{showLiveFeedDrawer ? 'Hide Live Inspector' : 'Live Ingestion Logs'}</span>
            </button>
            <button
              onClick={() => setShowCredentialsModal(true)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            >
              <Key className="w-3.5 h-3.5 text-amber-400" />
              <span>Copy ESP32 Sketch</span>
            </button>
          </div>
        </div>

        {/* Real-time Ingestion Inspector & Diagnostic Console */}
        {showLiveFeedDrawer && (
          <div className="p-4 bg-slate-950 rounded-2xl border border-sky-500/40 space-y-3 animate-in fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-sky-400 animate-pulse" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Live Telemetry Ingestion Inspector & Hardware Feed Status
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={refreshLivePackets}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] rounded-lg border border-slate-700 font-mono flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3 text-sky-400" />
                  <span>Refresh Logs</span>
                </button>
                <button
                  onClick={() => setShowLiveFeedDrawer(false)}
                  className="text-slate-400 hover:text-white text-xs p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">SSE Stream Connection</span>
                <span className={`font-bold flex items-center gap-1.5 ${sseConnected ? 'text-emerald-400' : 'text-amber-400'}`}>
                  <span className={`w-2 h-2 rounded-full ${sseConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
                  {sseConnected ? 'Connected (0ms SSE Stream)' : 'Polling (2s Fallback)'}
                </span>
              </div>
              <div className="p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Live Feed Simulation</span>
                <span className={`font-bold flex items-center gap-1.5 ${isSimulationActive ? 'text-indigo-400' : 'text-slate-400'}`}>
                  <span className={`w-2 h-2 rounded-full ${isSimulationActive ? 'bg-indigo-400 animate-ping' : 'bg-slate-600'}`}></span>
                  {isSimulationActive ? 'Active (Tick every 2.5s)' : 'Inactive (Awaiting Hardware)'}
                </span>
              </div>
              <div className="p-2.5 bg-slate-900/80 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Received Packets Count</span>
                <span className="font-bold text-amber-300 font-mono">
                  {livePackets.length} recent packets
                </span>
              </div>
            </div>

            {/* Hardware troubleshooting warning */}
            <div className="p-2.5 bg-amber-950/40 rounded-xl border border-amber-800/60 text-amber-300 text-[11px] space-y-1">
              <span className="font-bold block flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                ESP32 Hardware Connection Note (Cloud Run HTTPS):
              </span>
              <p className="text-slate-300 text-[10px] leading-relaxed">
                Because this cloud server uses HTTPS, standard <code className="text-amber-300">http.begin(url)</code> will fail with SSL verification errors.
                Ensure your Arduino sketch uses <code className="text-amber-300">WiFiClientSecure client; client.setInsecure(); http.begin(client, url);</code> (already updated in the &quot;Copy ESP32 Sketch&quot; modal).
              </p>
            </div>

            {/* Recent packets list */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Last Telemetry Packets Received by Server
              </span>
              {livePackets.length === 0 ? (
                <div className="p-3 bg-slate-900/60 rounded-xl text-center text-slate-500 text-xs">
                  No incoming hardware packets yet. Click &quot;Start Continuous Live Feed&quot; above or flash your ESP32 to begin streaming.
                </div>
              ) : (
                <div className="max-h-40 overflow-y-auto space-y-1 font-mono text-[10px]">
                  {livePackets.slice(-6).reverse().map((pkt: any, idx: number) => (
                    <div key={idx} className="p-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-emerald-400 font-bold">{pkt.method}</span>
                        <span className="text-slate-400">{new Date(pkt.timestamp).toLocaleTimeString()}</span>
                        <span className="text-cyan-300">ADC: {pkt.turbidityRaw ?? 'N/A'}</span>
                        <span className="text-amber-300">{pkt.turbidityVoltage ? `${pkt.turbidityVoltage}V` : ''}</span>
                        <span className="text-rose-400 font-semibold">{pkt.waterQuality ?? ''}</span>
                      </div>
                      <span className="text-slate-500 text-[9px] shrink-0">IP: {pkt.ip}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {syncSuccessMessage && (
          <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{syncSuccessMessage}</span>
          </div>
        )}
      </div>

      {/* 4. MAIN ESSENTIALS GRID (MY UTILITIES, VISITORS, AMENITIES, COMPLAINTS, NOTICES) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* BLOCK 1: MY UTILITIES (WATER & ELECTRICITY USAGE + HOME CONTROLS) */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Droplets className="w-5 h-5 text-sky-400" />
                <h3 className="text-base font-bold text-white">My Daily Utilities</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                  Flat {myFlat.flatNumber} Live Telemetry
                </span>
                <button
                  id="btn-refresh-telemetry"
                  onClick={handleRefreshTelemetry}
                  disabled={isTelemetryLoading}
                  className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-indigo-300 transition flex items-center gap-1 text-[10px] font-mono"
                  title="Poll latest IoT meter telemetry"
                >
                  <RefreshCw
                    className={`w-3 h-3 text-indigo-400 ${isTelemetryLoading ? 'animate-spin' : ''}`}
                  />
                  <span className="hidden sm:inline">{isTelemetryLoading ? 'Polling...' : 'Sync'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Water Card */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/90 space-y-2 relative overflow-hidden transition-all duration-300">
                {isTelemetryLoading && (
                  <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-sky-500/20 via-sky-400 to-sky-500/20 animate-pulse" />
                )}

                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="font-semibold flex items-center gap-1.5">
                    <Droplets className="w-4 h-4 text-sky-400" />
                    Water Usage Today
                  </span>
                  {isTelemetryLoading ? (
                    <span className="text-[10px] font-mono text-sky-400/80 bg-sky-950/60 px-2 py-0.5 rounded border border-sky-900 animate-pulse flex items-center gap-1">
                      <Radio className="w-2.5 h-2.5 animate-spin" />
                      <span>Syncing...</span>
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/80">
                      8% Lower
                    </span>
                  )}
                </div>

                {isTelemetryLoading ? (
                  <div className="space-y-2 py-1">
                    <div className="flex items-baseline gap-2">
                      <div className="h-8 w-24 bg-slate-800/80 rounded-lg animate-pulse" />
                      <div className="h-4 w-12 bg-slate-800/50 rounded animate-pulse" />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-baseline gap-2 animate-in fade-in duration-300">
                    <span className="text-2xl sm:text-3xl font-extrabold font-mono text-white">
                      {myFlat.waterUsageToday}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">Litres</span>
                  </div>
                )}

                <div className="text-[11px] text-slate-400 font-mono flex items-center justify-between pt-1 border-t border-slate-900">
                  {isTelemetryLoading ? (
                    <>
                      <span className="text-slate-500 animate-pulse">Calculating cost...</span>
                      <span className="text-sky-400 text-[10px] animate-pulse">ESP32 Flow Pulse</span>
                    </>
                  ) : (
                    <>
                      <span>Est. Cost: ~₹14</span>
                      <span className="text-emerald-400">No Leaks Detected</span>
                    </>
                  )}
                </div>
              </div>

              {/* Electricity Card */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/90 space-y-2 relative overflow-hidden transition-all duration-300">
                {isTelemetryLoading && (
                  <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-amber-500/20 via-amber-400 to-amber-500/20 animate-pulse" />
                )}

                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="font-semibold flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-400" />
                    Electricity Today
                  </span>
                  {isTelemetryLoading ? (
                    <span className="text-[10px] font-mono text-amber-400/80 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-900 animate-pulse flex items-center gap-1">
                      <Radio className="w-2.5 h-2.5 animate-spin" />
                      <span>Syncing...</span>
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-amber-400 font-bold bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/80">
                      Standard Slab
                    </span>
                  )}
                </div>

                {isTelemetryLoading ? (
                  <div className="space-y-2 py-1">
                    <div className="flex items-baseline gap-2">
                      <div className="h-8 w-20 bg-slate-800/80 rounded-lg animate-pulse" />
                      <div className="h-4 w-10 bg-slate-800/50 rounded animate-pulse" />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-baseline gap-2 animate-in fade-in duration-300">
                    <span className="text-2xl sm:text-3xl font-extrabold font-mono text-white">
                      {myFlat.powerUsageToday}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">kWh</span>
                  </div>
                )}

                <div className="text-[11px] text-slate-400 font-mono flex items-center justify-between pt-1 border-t border-slate-900">
                  {isTelemetryLoading ? (
                    <>
                      <span className="text-slate-500 animate-pulse">Calculating cost...</span>
                      <span className="text-amber-400 text-[10px] animate-pulse">Smart Meter Sync</span>
                    </>
                  ) : (
                    <>
                      <span>Est. Cost: ~₹51</span>
                      <span className="text-emerald-400">Solar Offset Active</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Smart Home Quick Controls */}
            <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-slate-300">Quick Home Control</span>
                <span className="text-[10px] font-mono text-slate-500">Connected IoT Relays</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => setFlatLights(!flatLights)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 ${
                    flatLights
                      ? 'bg-amber-950/80 text-amber-300 border-amber-700/80'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{flatLights ? 'Living Lights: ON' : 'Living Lights: OFF'}</span>
                </button>

                <button
                  onClick={() => setSolenoidOpen(!solenoidOpen)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-2 ${
                    solenoidOpen
                      ? 'bg-sky-950/80 text-sky-300 border-sky-700/80'
                      : 'bg-rose-950/80 text-rose-300 border-rose-700/80'
                  }`}
                >
                  {solenoidOpen ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  <span>{solenoidOpen ? 'Water Main: OPEN' : 'Water Main: LOCKED'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-between items-center">
            <span className="text-[11px] text-slate-400">
              Maintenance Bill:{' '}
              <strong className="text-emerald-400 font-mono">
                ₹{myInvoice.amount.toLocaleString('en-IN')} (Paid)
              </strong>
            </span>
            <button
              onClick={() => onTabChange('PAYMENTS')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition"
            >
              <span>View Invoice</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* BLOCK 2: VISITOR STATUS & GATE PASSES */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Visitor & Delivery Status</h3>
              </div>
              <button
                onClick={() => setShowVisitorModal(true)}
                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1 transition shadow"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Pass</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {/* Expected Guest (Rahul) */}
              <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800/90 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-white">Rahul Sharma</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-mono font-bold">
                      Arriving 6:30 PM
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Personal Guest • Pass: <strong className="text-white">NX-8821</strong>
                  </p>
                </div>

                <button
                  onClick={() => {
                    const now = new Date();
                    setActiveViewPass({
                      visitorName: 'Rahul Sharma',
                      flatNumber: myFlat.flatNumber,
                      hostResidentName: myFlat.residentName,
                      visitorType: 'GUEST',
                      passCode: 'NX-8821',
                      status: 'EXPECTED',
                      validFrom: now.toISOString(),
                      validUntil: new Date(now.getTime() + 4 * 3600 * 1000).toISOString(),
                      durationHours: 4,
                      qrToken: 'TOKEN-NX-8821-RAHUL',
                    });
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-indigo-300 border border-indigo-900/60 text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Show QR</span>
                </button>
              </div>

              {/* Swiggy Delivery Status */}
              <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800/90 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-white">Swiggy Food Delivery</span>
                    <span className="px-2 py-0.5 rounded-full bg-sky-950 text-sky-300 border border-sky-800 text-[10px] font-mono font-bold">
                      Inside Campus
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Bike: MH 12 PQ 4821 • Gate 1 Verified at 7:42 PM
                  </p>
                </div>
                <span className="text-[11px] text-emerald-400 font-mono font-bold">Cleared</span>
              </div>

              {/* Dynamic Created Pass if any */}
              {createdPass && (
                <div className="bg-emerald-950/30 p-3.5 rounded-2xl border border-emerald-800/80 flex items-center justify-between gap-3 animate-in fade-in">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-emerald-300">{createdPass.visitorName}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700 text-[10px] font-mono font-bold">
                        Active Passcode
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-mono">
                      Code: <strong className="text-white">{createdPass.passCode}</strong> • {createdPass.durationHours}h Validity
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveViewPass(createdPass)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition shadow"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>View Pass</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="pt-2 flex justify-between items-center text-xs text-slate-400">
            <span>2 total entries logged for Flat {myFlat.flatNumber} today</span>
            <button
              id="btn-resident-create-pass-footer"
              onClick={() => setShowVisitorModal(true)}
              className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 transition"
            >
              <span>Create Visitor Pass</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* BLOCK 3: UPCOMING AMENITY BOOKINGS */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-purple-400" />
                <h3 className="text-base font-bold text-white">Upcoming Amenity Bookings</h3>
              </div>
              <button
                onClick={() => setShowAmenityModal(true)}
                className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg text-xs flex items-center gap-1 transition shadow"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Book Slot</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {/* Gym Booking */}
              <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800/90 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-white">Gym & Fitness Center</span>
                    <span className="px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800 text-[10px] font-mono font-bold">
                      Today • 7:00 – 9:00 PM
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">Clubhouse 2nd Floor • Slot Confirmed</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-purple-950/60 border border-purple-800 text-[11px] font-bold text-purple-300 font-mono">
                  Ready
                </span>
              </div>

              {/* Swimming Pool Booking */}
              <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800/90 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-white">Infinity Swimming Pool</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-900 text-slate-300 border border-slate-800 text-[10px] font-mono font-bold">
                      Tomorrow • 6:30 – 7:30 AM
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">Clubhouse Ground Floor • Morning Session</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-bold text-slate-400 font-mono">
                  Upcoming
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-between items-center text-xs text-slate-400">
            <span>Free community access included in monthly dues</span>
            <button
              onClick={() => onTabChange('SOCIETY_MANAGEMENT')}
              className="text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1 transition"
            >
              <span>Explore All Amenities</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* BLOCK 4: IMPORTANT NOTICES & MAINTENANCE / COMPLAINT STATUS */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">Notices & Service Tickets</h3>
              </div>
              <button
                onClick={() => setShowComplaintModal(true)}
                className="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1 transition shadow"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Ticket</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {/* Highlight Notice */}
              <div className="bg-amber-950/20 p-3.5 rounded-2xl border border-amber-800/60 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                    Important Notice
                  </span>
                  <span className="text-[10px] text-amber-400 font-mono">Tomorrow</span>
                </div>
                <p className="text-xs text-slate-200">
                  <strong>Lift #2 maintenance</strong> scheduled tomorrow 10:00 AM – 12:00 PM in Tower {myFlat.flatNumber.charAt(0)}.
                </p>
              </div>

              {/* Maintenance / Complaint Status */}
              <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800/90 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5 text-indigo-400" />
                    Water Purifier Filter Replacement
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-950 text-amber-400 border border-amber-800 text-[10px] font-mono font-bold">
                    In Progress
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Assigned to <strong className="text-slate-200">Raju Mechanic (Utility Tech)</strong> • Expected visit today 4:30 PM.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-between items-center text-xs text-slate-400">
            <button
              onClick={() => setShowNoticesModal(true)}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 transition"
            >
              <span>View All 3 Notices</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onTabChange('SOCIETY_MANAGEMENT')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition"
            >
              <span>Helpdesk Records</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: GENERATE / APPROVE VISITOR QR PASS */}
      {/* ========================================================================= */}
      {showVisitorModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d1526] border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 text-slate-200 shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <QrCode className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-base text-white">Approve / Invite Visitor</h3>
              </div>
              <button
                onClick={() => {
                  setShowVisitorModal(false);
                  setCreatedPass(null);
                }}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!createdPass ? (
              <form onSubmit={handleCreateVisitorPass} className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Visitor / Delivery Person Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma / Swiggy Delivery"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Phone Number</label>
                    <input
                      type="text"
                      placeholder="+91 98000 11122"
                      value={visitorPhone}
                      onChange={(e) => setVisitorPhone(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Vehicle Plate (Optional)</label>
                    <input
                      type="text"
                      placeholder="MH 12 XX 9999"
                      value={visitorVehicle}
                      onChange={(e) => setVisitorVehicle(e.target.value.toUpperCase())}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none uppercase"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Visit Purpose</label>
                    <select
                      value={visitorPurpose}
                      onChange={(e) => setVisitorPurpose(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="GUEST">Personal Guest</option>
                      <option value="DELIVERY">Courier / Food</option>
                      <option value="CAB">Uber / Cab</option>
                      <option value="SERVICE">Service Tech</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Pass Duration</label>
                    <select
                      value={durationHours}
                      onChange={(e) => setDurationHours(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    >
                      <option value={2}>2 Hours</option>
                      <option value={4}>4 Hours (Standard)</option>
                      <option value={8}>8 Hours</option>
                      <option value={24}>24 Hours</option>
                    </select>
                  </div>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-slate-400 flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>
                    Generates a verified QR pass granting automated SG90 barrier access at Gate 1.
                  </span>
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowVisitorModal(false)}
                    className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs transition flex items-center space-x-1.5 shadow-lg shadow-emerald-950/60"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Generate Pass</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <VisitorQRCodePass
                  pass={createdPass}
                  onClose={() => {
                    setShowVisitorModal(false);
                    setCreatedPass(null);
                  }}
                  onSimulateGateScan={() => {
                    setShowVisitorModal(false);
                    setCreatedPass(null);
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: BOOK AMENITY */}
      {/* ========================================================================= */}
      {showAmenityModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d1526] border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 text-slate-200 shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-purple-400" />
                <h3 className="font-bold text-base text-white">Book Community Amenity</h3>
              </div>
              <button
                onClick={() => setShowAmenityModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {amenityBookedSuccess ? (
              <div className="p-6 text-center space-y-3 bg-purple-950/40 rounded-2xl border border-purple-800">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                <h4 className="text-base font-bold text-white">Amenity Confirmed!</h4>
                <p className="text-xs text-slate-300">
                  Slot for <strong>{selectedAmenity}</strong> ({bookingDate}) has been reserved for Flat {myFlat.flatNumber}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleAmenitySubmit} className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Select Amenity</label>
                  <select
                    value={selectedAmenity}
                    onChange={(e) => setSelectedAmenity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-purple-500 focus:outline-none"
                  >
                    <option value="Gym & Fitness Center">🏋️ Gym & Fitness Center (Clubhouse 2F)</option>
                    <option value="Infinity Swimming Pool">🏊 Infinity Swimming Pool (Ground Floor)</option>
                    <option value="Badminton Court">🏸 Badminton Court A (Sports Complex)</option>
                    <option value="Rooftop Banquet Hall">🎉 Rooftop Community Banquet Hall</option>
                    <option value="Co-Working Lounge">💻 Resident Co-Working Hub</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Select Time Slot</label>
                  <select
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-purple-500 focus:outline-none"
                  >
                    <option value="Today (7:00 PM - 9:00 PM)">Today (7:00 PM – 9:00 PM)</option>
                    <option value="Tomorrow (6:30 AM - 7:30 AM)">Tomorrow (6:30 AM – 7:30 AM)</option>
                    <option value="Tomorrow (7:00 PM - 8:30 PM)">Tomorrow (7:00 PM – 8:30 PM)</option>
                    <option value="This Weekend (10:00 AM - 12:00 PM)">This Weekend (10:00 AM – 12:00 PM)</option>
                  </select>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-slate-400 flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Complimentary booking with automated biometric door access sync.</span>
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAmenityModal(false)}
                    className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs transition flex items-center space-x-1.5 shadow-lg shadow-purple-950/60"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Confirm Booking</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: SUBMIT COMPLAINT / SERVICE REQUEST */}
      {/* ========================================================================= */}
      {showComplaintModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d1526] border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 text-slate-200 shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Wrench className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-base text-white">Submit Maintenance Request</h3>
              </div>
              <button
                onClick={() => setShowComplaintModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {complaintSuccess ? (
              <div className="p-6 text-center space-y-3 bg-amber-950/40 rounded-2xl border border-amber-800">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                <h4 className="text-base font-bold text-white">Service Ticket Logged!</h4>
                <p className="text-xs text-slate-300">
                  Assigned to duty facility technicians. You will receive an SMS and app alert when technician is dispatched.
                </p>
              </div>
            ) : (
              <form onSubmit={handleComplaintSubmit} className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Issue Category</label>
                  <select
                    value={complaintCategory}
                    onChange={(e) => setComplaintCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                  >
                    <option value="PLUMBING">🚰 Plumbing & Water Leakage</option>
                    <option value="ELECTRICAL">⚡ Electrical & Power Outage</option>
                    <option value="ELEVATOR">🛗 Elevator / Lift Issue</option>
                    <option value="HOUSEKEEPING">🧹 Housekeeping & Waste</option>
                    <option value="SECURITY">🛡️ Security & Access Control</option>
                    <option value="OTHER">📋 General Society Inquiry</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Issue Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Water valve leaking under sink"
                    value={complaintTitle}
                    onChange={(e) => setComplaintTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-1">Additional Details</label>
                  <textarea
                    rows={3}
                    placeholder="Describe the issue and preferred technician inspection timings..."
                    value={complaintDescription}
                    onChange={(e) => setComplaintDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-500 focus:outline-none resize-none"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowComplaintModal(false)}
                    className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-xl text-xs transition flex items-center space-x-1.5 shadow-lg shadow-amber-950/60"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>Submit Ticket</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: VIEW NOTICES */}
      {/* ========================================================================= */}
      {showNoticesModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d1526] border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 text-slate-200 shadow-2xl animate-in zoom-in-95 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Bell className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-base text-white">Society Bulletin & Announcements</h3>
              </div>
              <button
                onClick={() => setShowNoticesModal(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {notices.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 rounded-2xl border space-y-2 ${
                    n.important
                      ? 'bg-amber-950/20 border-amber-800/80'
                      : 'bg-slate-950 border-slate-800/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-sm text-white">{n.title}</h4>
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                        n.important
                          ? 'bg-amber-950 text-amber-400 border border-amber-800'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {n.tower}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{n.content}</p>
                  <div className="text-[10px] text-slate-500 font-mono pt-1 flex items-center justify-between">
                    <span>Category: {n.category}</span>
                    <span>{n.date}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 text-center">
              <button
                onClick={() => setShowNoticesModal(false)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold"
              >
                Close Bulletin
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 5: VIEW ACTIVE QR CODE PASS */}
      {/* ========================================================================= */}
      {activeViewPass && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-sm w-full">
            <VisitorQRCodePass
              pass={activeViewPass}
              onClose={() => setActiveViewPass(null)}
              onSimulateGateScan={() => {
                setActiveViewPass(null);
              }}
            />
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 6: ESP32 DATA UPLOAD CREDENTIALS & SERVER URL (HARSH GOSALIA)       */}
      {/* ========================================================================= */}
      {showCredentialsModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full p-6 space-y-5 text-slate-200 shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                  <Radio className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">ESP32 Hardware Telemetry Ingestion</h3>
                  <p className="text-xs text-slate-400">
                    Assigned to Resident: <strong>Harsh Gosalia (Flat B-201)</strong> • Device: <code className="text-cyan-400 font-mono">ESP32-HARSH-001</code>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCredentialsModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
              <button
                onClick={() => setCredentialsTab('SKETCH')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  credentialsTab === 'SKETCH'
                    ? 'bg-emerald-600 text-slate-950 shadow-md'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Turbidity Sensor Arduino C++ Sketch</span>
              </button>
              <button
                onClick={() => setCredentialsTab('CREDENTIALS')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  credentialsTab === 'CREDENTIALS'
                    ? 'bg-emerald-600 text-slate-950 shadow-md'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Key className="w-3.5 h-3.5" />
                <span>API Keys & Ingestion URL</span>
              </button>
            </div>

            {/* Modal Tab Body */}
            <div className="overflow-y-auto pr-1 space-y-4 text-xs">
              {credentialsTab === 'SKETCH' ? (
                <div className="space-y-3">
                  {/* Status Banner */}
                  <div className="p-3 bg-slate-950 rounded-2xl border border-emerald-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
                      <div>
                        <div className="font-bold text-white text-xs">
                          Matching Your Live Transducer Setup:
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">
                          Raw ADC: <span className="text-cyan-300 font-bold">1698</span> • Voltage: <span className="text-amber-300 font-bold">1.368 V</span> • Quality: <span className="text-rose-400 font-bold">Dirty</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={handleSyncLiveTurbidity}
                      disabled={syncingTurbidity}
                      className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5 self-start sm:self-auto shrink-0 shadow"
                    >
                      <Radio className={`w-3.5 h-3.5 ${syncingTurbidity ? 'animate-spin' : ''}`} />
                      <span>{syncingTurbidity ? 'Syncing...' : 'Sync 1698 ADC / 1.368 V Now'}</span>
                    </button>
                  </div>

                  {/* Ready to flash Arduino Sketch */}
                  <div className="relative">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-slate-400 font-sans font-semibold">
                        ESP32 Arduino Code (Copy & Flash in Arduino IDE):
                      </span>
                      <button
                        onClick={() => {
                          const sketchCode = `/*
 * ESP32 Turbidity Sensor Telemetry Ingestion
 * Resident: Harsh Gosalia (Flat B-201, Nexus Heights)
 * Device ID: ESP32-HARSH-001
 */

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* serverUrl = "${ingestUrl}";
const char* apiKey = "${espApiKey}";
const char* deviceId = "${espDeviceId}";

#define TURBIDITY_PIN 35  // Analog pin connected to SEN0189 / sensor

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("\\nConnecting to WiFi...");

  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\\nWiFi Connected! IP: " + WiFi.localIP().toString());
}

void loop() {
  // 1. Read Analog Pin
  int rawADC = analogRead(TURBIDITY_PIN);
  float sensorVoltage = (rawADC / 4095.0) * 3.3; // 12-bit ADC conversion
  String quality = (sensorVoltage < 2.5) ? "Dirty" : "Clean";

  // 2. Print Serial Output
  Serial.println("================================");
  Serial.println("       TURBIDITY SENSOR");
  Serial.println("================================");
  Serial.print("Raw ADC Value: "); Serial.println(rawADC);
  Serial.print("Sensor Voltage: "); Serial.print(sensorVoltage, 3); Serial.println(" V");
  Serial.print("Water Quality: "); Serial.println(quality);

  // 3. Dispatch Telemetry to Harsh Gosalia's Resident Dashboard
  if (WiFi.status() == WL_CONNECTED) {
    WiFiClientSecure client;
    client.setInsecure(); // REQUIRED: Cloud Run HTTPS requires SSL bypass on ESP32

    HTTPClient http;
    http.begin(client, serverUrl);
    http.addHeader("Content-Type", "application/json");
    http.addHeader("x-api-key", apiKey);
    http.addHeader("x-device-id", deviceId);

    StaticJsonDocument<256> doc;
    doc["deviceId"] = deviceId;
    doc["rawADC"] = rawADC;
    doc["sensorVoltage"] = sensorVoltage;
    doc["waterQuality"] = quality;

    String jsonBody;
    serializeJson(doc, jsonBody);

    int httpResponseCode = http.POST(jsonBody);
    Serial.print("Server HTTP Status: ");
    Serial.println(httpResponseCode);
    if (httpResponseCode > 0) {
      String response = http.getString();
      Serial.println("Dashboard Response: " + response);
    } else {
      Serial.printf("HTTP Error: %s\\n", http.errorToString(httpResponseCode).c_str());
    }
    http.end();
  }

  delay(3000); // Send reading every 3 seconds for continuous live stream
}`;
                          navigator.clipboard.writeText(sketchCode);
                          setCopiedSketch(true);
                          setTimeout(() => setCopiedSketch(false), 2000);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center gap-1 shadow transition"
                      >
                        {copiedSketch ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedSketch ? 'Sketch Copied!' : 'Copy Arduino Sketch'}</span>
                      </button>
                    </div>

                    <pre className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 font-mono text-[11px] overflow-x-auto max-h-72 leading-relaxed">
{`/* ESP32 Turbidity Telemetry Ingestion (Harsh Gosalia) */
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* serverUrl = "${ingestUrl}";
const char* apiKey = "${espApiKey}";
const char* deviceId = "${espDeviceId}";

#define TURBIDITY_PIN 35  // Analog pin

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println("\\nWiFi Connected!");
}

void loop() {
  int rawADC = analogRead(TURBIDITY_PIN);
  float sensorVoltage = (rawADC / 4095.0) * 3.3;
  String quality = (sensorVoltage < 2.5) ? "Dirty" : "Clean";

  Serial.println("================================");
  Serial.println("       TURBIDITY SENSOR");
  Serial.println("================================");
  Serial.print("Raw ADC Value: "); Serial.println(rawADC);
  Serial.print("Sensor Voltage: "); Serial.print(sensorVoltage, 3); Serial.println(" V");
  Serial.print("Water Quality: "); Serial.println(quality);

  if (WiFi.status() == WL_CONNECTED) {
    WiFiClientSecure client;
    client.setInsecure(); // REQUIRED: Cloud Run HTTPS requires SSL bypass on ESP32

    HTTPClient http;
    http.begin(client, serverUrl);
    http.addHeader("Content-Type", "application/json");
    http.addHeader("x-api-key", apiKey);
    http.addHeader("x-device-id", deviceId);

    StaticJsonDocument<256> doc;
    doc["deviceId"] = deviceId;
    doc["rawADC"] = rawADC;
    doc["sensorVoltage"] = sensorVoltage;
    doc["waterQuality"] = quality;

    String jsonBody;
    serializeJson(doc, jsonBody);
    int httpCode = http.POST(jsonBody);
    Serial.print("HTTP Status Code: "); Serial.println(httpCode);
    if (httpCode > 0) {
      Serial.println(http.getString());
    }
    http.end();
  }
  delay(3000);
}`}
                    </pre>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 font-mono">
                  {/* Server URL */}
                  <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-slate-400 font-sans">
                      <span className="font-bold text-slate-300">1. Server Ingestion URL (POST)</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(ingestUrl);
                          setCopiedUrl(true);
                          setTimeout(() => setCopiedUrl(false), 2000);
                        }}
                        className="hover:text-white text-slate-400 flex items-center gap-1 font-mono text-[11px]"
                      >
                        {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-900 text-emerald-400 break-all select-all text-[11px]">
                      {ingestUrl}
                    </div>
                  </div>

                  {/* Web API Key */}
                  <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-slate-400 font-sans">
                      <span className="font-bold text-slate-300">2. Web API Key</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(espApiKey);
                          setCopiedKey(true);
                          setTimeout(() => setCopiedKey(false), 2000);
                        }}
                        className="hover:text-white text-slate-400 flex items-center gap-1 font-mono text-[11px]"
                      >
                        {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-900 text-amber-300 select-all text-[11px] flex justify-between items-center">
                      <span>{espApiKey}</span>
                      <span className="text-[10px] text-slate-500 font-sans">Header: x-api-key</span>
                    </div>
                  </div>

                  {/* Device ID */}
                  <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-slate-400 font-sans">
                      <span className="font-bold text-slate-300">3. Target Device ID</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(espDeviceId);
                          setCopiedId(true);
                          setTimeout(() => setCopiedId(false), 2000);
                        }}
                        className="hover:text-white text-slate-400 flex items-center gap-1 font-mono text-[11px]"
                      >
                        {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedId ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-900 text-cyan-300 select-all text-[11px] flex justify-between items-center">
                      <span>{espDeviceId}</span>
                      <span className="text-[10px] text-slate-500 font-sans">Header: x-device-id</span>
                    </div>
                  </div>

                  {/* cURL Command with real 1698 values */}
                  <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-slate-400 font-sans">
                      <span className="font-bold text-slate-300">Quick Test Command (cURL)</span>
                      <button
                        onClick={() => {
                          const curlCmd = `curl -X POST "${ingestUrl}" \\\n  -H "Content-Type: application/json" \\\n  -H "x-api-key: ${espApiKey}" \\\n  -H "x-device-id: ${espDeviceId}" \\\n  -d '{"rawADC":1698,"sensorVoltage":1.368,"waterQuality":"Dirty"}'`;
                          navigator.clipboard.writeText(curlCmd);
                          setCopiedCurl(true);
                          setTimeout(() => setCopiedCurl(false), 2000);
                        }}
                        className="hover:text-white text-slate-400 flex items-center gap-1 font-mono text-[11px]"
                      >
                        {copiedCurl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedCurl ? 'Copied' : 'Copy cURL'}</span>
                      </button>
                    </div>
                    <pre className="p-2 rounded-lg bg-slate-900 text-slate-300 text-[10px] overflow-x-auto">
                      {`curl -X POST "${ingestUrl}" -H "Content-Type: application/json" -H "x-api-key: ${espApiKey}" -H "x-device-id: ${espDeviceId}" -d '{"rawADC":1698,"sensorVoltage":1.368,"waterQuality":"Dirty"}'`}
                    </pre>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-800">
              <span className="text-[11px] text-slate-400">
                Uploaded data instantly reflects on this dashboard & the telemetry hub with live 3.5s polling.
              </span>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={() => setShowCredentialsModal(false)}
                  className="w-full sm:w-auto px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs hover:bg-slate-700"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowCredentialsModal(false);
                    onTabChange('ESP32_SENSOR_MONITOR');
                  }}
                  className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1"
                >
                  <span>Open ESP32 Hub</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
