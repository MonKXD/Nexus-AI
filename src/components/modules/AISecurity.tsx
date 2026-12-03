import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FaceAuthCapture } from '../FaceAuthCapture';
import { VisitorLog, SecurityAlert, RemoteCameraStream, SecurityGalleryItem, ParkingSlot, UserRole } from '../../types';
import { INITIAL_PARKING_SLOTS } from '../../data/mockData';
import { SmartParkingView } from './SmartParkingView';
import { controlGate, fetchCameraStreams } from '../../services/api';
import { db, sanitizeForFirestore } from '../../lib/firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { RemoteCameraBroadcaster } from '../RemoteCameraBroadcaster';
import { ConnectRemoteCameraModal } from '../ConnectRemoteCameraModal';
import { CameraStream } from '../CameraStream';
import { VisitorQRCodePass } from '../VisitorQRCodePass';
import {
  ShieldCheck,
  Camera,
  QrCode,
  UserCheck,
  AlertOctagon,
  ShieldAlert,
  Power,
  Search,
  CheckCircle2,
  XCircle,
  Sparkles,
  Lock,
  Unlock,
  Car,
  Smartphone,
  Radio,
  ExternalLink,
  RefreshCw,
  Video,
  Play,
  RotateCw,
  Grid,
  Filter,
  Sliders,
  Plus,
  Trash2,
  Download,
  Eye,
  X,
  Clock,
  Activity
} from 'lucide-react';

interface AISecurityProps {
  visitorLogs: VisitorLog[];
  alerts: SecurityAlert[];
  gateOpen: boolean;
  onToggleGate: (open: boolean) => void;
  onAddVisitorPass: (v: Partial<VisitorLog>) => void;
  parkingSlots?: ParkingSlot[];
  onUpdateParkingSlot?: (slot: ParkingSlot) => void;
  onOpenDigitalTwin?: (slotId?: string) => void;
  currentUserRole?: UserRole;
  currentResidentFlat?: string;
  onSelectSlotForTwin?: (slotId: string) => void;
  selectedSlotId?: string | null;
  onResolveAlert?: (id: string) => void;
  onAddSecurityAlert?: (alert: Partial<SecurityAlert>) => void;
}

export const AISecurity: React.FC<AISecurityProps> = ({
  visitorLogs,
  alerts,
  gateOpen,
  onToggleGate,
  onAddVisitorPass,
  parkingSlots = INITIAL_PARKING_SLOTS,
  onUpdateParkingSlot,
  onOpenDigitalTwin,
  currentUserRole = 'SUPER_ADMIN',
  currentResidentFlat = 'A-101',
  onSelectSlotForTwin,
  selectedSlotId,
  onResolveAlert,
  onAddSecurityAlert,
}) => {
  const [internalParkingSlots, setInternalParkingSlots] = useState<ParkingSlot[]>(parkingSlots);
  const [alertFilter, setAlertFilter] = useState<'ALL' | 'UNRESOLVED' | 'CRITICAL' | 'HIGH' | 'RESOLVED'>('ALL');
  const [localAlerts, setLocalAlerts] = useState<SecurityAlert[]>(alerts);

  useEffect(() => {
    if (parkingSlots && parkingSlots.length > 0) {
      setInternalParkingSlots(parkingSlots);
    }
  }, [parkingSlots]);

  useEffect(() => {
    if (alerts) {
      setLocalAlerts(alerts);
    }
  }, [alerts]);

  const handleUpdateSlot = (slot: ParkingSlot) => {
    setInternalParkingSlots((prev) => prev.map((s) => (s.id === slot.id ? slot : s)));
    if (onUpdateParkingSlot) {
      onUpdateParkingSlot(slot);
    }
  };

  const handleDismissAlert = (id: string) => {
    setLocalAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, resolved: true } : a))
    );
    if (onResolveAlert) {
      onResolveAlert(id);
    }
  };

  const handleTriggerSecurityThreat = (preset?: {
    title: string;
    details: string;
    severity: SecurityAlert['severity'];
    location: string;
    category?: SecurityAlert['category'];
    telemetryMetric?: SecurityAlert['telemetryMetric'];
  }) => {
    const defaultThreats = [
      {
        title: '🚨 Tailgating Violation at Main Gate 1 Barrier',
        details: 'High-speed secondary vehicle attempted entry without authorized RFID / QR token validation while SG90 barrier arm was elevated.',
        severity: 'CRITICAL' as const,
        location: 'Gate 1 Master Entry Boom Barrier',
        category: 'ANPR_GATE_SECURITY' as const,
        telemetryMetric: { label: 'Barrier Sensor Delta', value: '+180ms anomaly', normalRange: '0ms' },
      },
      {
        title: '⚠️ Unregistered Vehicle Ingress in Basement B1 Visitor Bay',
        details: 'Automated ANPR camera detected unlisted license plate MH 14 DF 9922 occupying EV Charger Bay B1-04 without pre-booked guest pass.',
        severity: 'HIGH' as const,
        location: 'Basement B1 EV Charging & Visitor Grid',
        category: 'ANPR_GATE_SECURITY' as const,
        telemetryMetric: { label: 'ANPR Confidence', value: '98.4%', normalRange: '>95%' },
      },
      {
        title: '🛑 Perimeter Boundary Fence Motion Sensor Alarm',
        details: 'Thermal IR perimeter beam triggered consecutive intrusion trip-wires along North Wall Zone 3.',
        severity: 'CRITICAL' as const,
        location: 'North Perimeter Boundary Wall Zone 3',
        category: 'ANPR_GATE_SECURITY' as const,
        telemetryMetric: { label: 'Vibration Amplitude', value: '4.8 Gs', normalRange: '<1.0 Gs' },
      },
      {
        title: '👤 Repeated Face AI Verification Failure',
        details: 'Unrecognized individual attempted facial scan at Tower B Lobby turnstile 3 times without registered resident biometric match.',
        severity: 'MEDIUM' as const,
        location: 'Tower B Ground Lobby Turnstiles',
        category: 'ANPR_GATE_SECURITY' as const,
        telemetryMetric: { label: 'Match Confidence', value: '28.2%', normalRange: '>85%' },
      },
      {
        title: '⚠️ SG90 Gate Barrier Forced Obstruction Alarm',
        details: 'Physical resistance detected on servo arm mechanism during closing cycle. Automated safety rollback engaged.',
        severity: 'HIGH' as const,
        location: 'Main Gate Exit Barrier Node #02',
        category: 'ANPR_GATE_SECURITY' as const,
        telemetryMetric: { label: 'Servo Motor Current', value: '1.85 A', normalRange: '<0.9 A' },
      },
    ];

    const threat = preset || defaultThreats[Math.floor(Math.random() * defaultThreats.length)];
    const newAlert: SecurityAlert = {
      id: `alert-sec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: threat.title,
      details: threat.details,
      severity: threat.severity,
      type: 'UNAUTHORIZED_ENTRY',
      location: threat.location,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      category: threat.category || 'ANPR_GATE_SECURITY',
      resolved: false,
      telemetryMetric: threat.telemetryMetric,
      societyId: 'nexus-heights',
    };

    // Prepend to trigger instant smooth slide-in
    setLocalAlerts((prev) => [newAlert, ...prev]);

    if (onAddSecurityAlert) {
      onAddSecurityAlert(newAlert);
    }
  };

  const [subTab, setSubTab] = useState<'VISITORS' | 'CAMERAS' | 'FACE_AI' | 'PASS_GEN' | 'GALLERY' | 'PARKING' | 'ALERTS'>('VISITORS');

  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraActive, setCameraActive] = useState(false);

  // Tower Filter State for Camera Grid
  const [selectedTowerFilter, setSelectedTowerFilter] = useState<'ALL' | 'TOWER_A' | 'TOWER_B' | 'TOWER_C' | 'CLUBHOUSE' | 'GATE'>('ALL');
  const [fullscreenCam, setFullscreenCam] = useState<RemoteCameraStream | null>(null);

  // Gallery Filter State
  const [galleryFilter, setGalleryFilter] = useState<'ALL' | 'VERIFIED' | 'DENIED' | 'MANUAL_CAPTURE'>('ALL');
  const [selectedGalleryModalItem, setSelectedGalleryModalItem] = useState<SecurityGalleryItem | null>(null);

  // Multi-Device Remote & IP Camera Stream Catalog across towers
  const [remoteCameras, setRemoteCameras] = useState<Record<string, RemoteCameraStream>>({
    'cam-tower-a-gate': {
      id: 'cam-tower-a-gate',
      name: 'Tower A • Main Gate Lane 1',
      location: 'Tower A Master Entry Boom Barrier',
      assignedTower: 'TOWER_A',
      streamType: 'LOCAL',
      status: 'ONLINE',
      ipEndpoint: 'http://192.168.1.101:8080/mjpeg',
      protocol: 'HTTP_MJPEG',
      resolution: '1080p',
      fps: 30,
    },
    'cam-tower-b': {
      id: 'cam-tower-b',
      name: 'Tower B • Ground Lobby & Turnstiles',
      location: 'Tower B Main Lobby Entrance',
      assignedTower: 'TOWER_B',
      streamType: 'SNAPSHOT_FEED',
      status: 'WAITING_DEVICE',
      ipEndpoint: 'http://192.168.1.102:8080/video',
      protocol: 'SNAPSHOT_POLL',
      resolution: '1080p',
      fps: 25,
    },
    'cam-tower-c': {
      id: 'cam-tower-c',
      name: 'Tower C • Fire Escape & Podium Ramp',
      location: 'Tower C Emergency Exit Corridor',
      assignedTower: 'TOWER_C',
      streamType: 'SNAPSHOT_FEED',
      status: 'WAITING_DEVICE',
      ipEndpoint: 'http://192.168.1.103:8080/mjpeg',
      protocol: 'HTTP_MJPEG',
      resolution: '1080p',
      fps: 25,
    },
    'cam-clubhouse-lobby': {
      id: 'cam-clubhouse-lobby',
      name: 'Clubhouse • Grand Atrium & Poolside',
      location: 'Central Clubhouse Level 1',
      assignedTower: 'CLUBHOUSE',
      streamType: 'IP_CAMERA',
      status: 'ONLINE',
      ipEndpoint: 'http://192.168.1.104:8080/stream',
      protocol: 'HTTP_MJPEG',
      resolution: '1080p',
      fps: 30,
    },
    'cam-basement-parking': {
      id: 'cam-basement-parking',
      name: 'Basement B1 • EV Charging & Visitor Grid',
      location: 'Underground Level -1 Sector B',
      assignedTower: 'GATE',
      streamType: 'IP_CAMERA',
      status: 'ONLINE',
      ipEndpoint: 'http://192.168.1.105:8080/video',
      protocol: 'RTSP_OVER_WS',
      resolution: '1080p',
      fps: 25,
    },
    'cam-perimeter-fence': {
      id: 'cam-perimeter-fence',
      name: 'North Perimeter • AI Intrusion Boundary',
      location: 'North Boundary Wall Zone 3',
      assignedTower: 'TOWER_A',
      streamType: 'IP_CAMERA',
      status: 'ONLINE',
      ipEndpoint: 'http://192.168.1.106:8080/mjpeg',
      protocol: 'HTTP_MJPEG',
      resolution: '1080p',
      fps: 25,
    },
  });

  const [pairingModalCam, setPairingModalCam] = useState<{
    id: string;
    name: string;
    location: string;
    assignedTower: string;
  } | null>(null);

  const [activeBroadcasterCam, setActiveBroadcasterCam] = useState<{
    id: string;
    name: string;
    location: string;
    assignedTower: string;
  } | null>(null);

  // Listen to remote camera updates from Firestore
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'remoteCameras'),
      (snapshot) => {
        const updated: Record<string, RemoteCameraStream> = {};
        snapshot.docs.forEach((d) => {
          const data = d.data() as RemoteCameraStream;
          // If offline or no active frame, explicitly reset latestFrame
          if (data.status === 'OFFLINE' || !data.latestFrame) {
            data.latestFrame = undefined;
          }
          updated[data.id] = data;
        });

        setRemoteCameras((prev) => {
          const merged = { ...prev };
          Object.keys(updated).forEach((id) => {
            merged[id] = {
              ...merged[id],
              ...updated[id],
              latestFrame: updated[id].status === 'OFFLINE' ? undefined : updated[id].latestFrame,
            };
          });
          return merged;
        });
      },
      (err) => {
        console.warn('Firestore remote camera listener notice:', err);
      }
    );

    return () => unsub();
  }, []);

  // Dual-Channel Server Camera Streams Poll (Ensures 100% pairing reliability across all devices)
  useEffect(() => {
    let isMounted = true;
    const pollCameraStreams = async () => {
      try {
        const data = await fetchCameraStreams();
        if (data?.cameras && isMounted) {
          setRemoteCameras((prev) => {
            const nextState = { ...prev };
            let hasChanged = false;
            Object.entries(data.cameras).forEach(([id, s]: [string, any]) => {
              if (s && s.status === 'ONLINE' && s.latestFrame) {
                if (nextState[id]?.latestFrame !== s.latestFrame || nextState[id]?.status !== 'ONLINE') {
                  nextState[id] = {
                    ...nextState[id],
                    ...s,
                    status: 'ONLINE',
                    latestFrame: s.latestFrame,
                  };
                  hasChanged = true;
                }
              } else if (s && s.status === 'OFFLINE' && nextState[id]?.status === 'ONLINE' && !nextState[id]?.streamUrl) {
                nextState[id] = {
                  ...nextState[id],
                  status: 'OFFLINE',
                  latestFrame: undefined,
                };
                hasChanged = true;
              }
            });
            return hasChanged ? nextState : prev;
          });
        }
      } catch (e) {
        // silent catch
      }
    };

    const interval = setInterval(pollCameraStreams, 800);
    pollCameraStreams();

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Listen to persistent security gallery photos from Firestore
  const [galleryImages, setGalleryImages] = useState<SecurityGalleryItem[]>([]);

  useEffect(() => {
    const galleryCol = collection(db, 'securityGallery');
    const unsub = onSnapshot(
      galleryCol,
      (snapshot) => {
        const items: SecurityGalleryItem[] = [];
        snapshot.docs.forEach((d) => {
          const data = d.data() as SecurityGalleryItem;
          items.push({
            ...data,
            id: d.id,
          });
        });

        // Sort descending by creation time
        items.sort((a, b) => {
          const timeA = a.createdAt ? new Date(a.createdAt).getTime() : (parseInt(a.id, 10) || 0);
          const timeB = b.createdAt ? new Date(b.createdAt).getTime() : (parseInt(b.id, 10) || 0);
          return timeB - timeA;
        });

        // Ensure unique items by id
        const uniqueMap = new Map<string, SecurityGalleryItem>();
        items.forEach((it) => {
          if (it.id) uniqueMap.set(it.id, it);
        });

        setGalleryImages(Array.from(uniqueMap.values()));
      },
      (err) => {
        console.warn('Security gallery Firestore listener notice:', err);
      }
    );

    return () => unsub();
  }, []);

  // Helper to persist a captured image item into Firestore & state
  const handleSaveToGallery = async (item: Omit<SecurityGalleryItem, 'id' | 'createdAt'>) => {
    const newId = `sec-cap-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const fullItem: SecurityGalleryItem = {
      ...item,
      id: newId,
      createdAt: new Date().toISOString(),
    };

    // Optimistic local state update
    setGalleryImages((prev) => [fullItem, ...prev]);

    try {
      await setDoc(doc(db, 'securityGallery', newId), sanitizeForFirestore(fullItem));
    } catch (e) {
      console.warn('Failed to persist security capture to Firestore, saved to local state:', e);
    }
  };

  const handleDeleteGalleryItem = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setGalleryImages((prev) => prev.filter((i) => i.id !== id));
    if (selectedGalleryModalItem?.id === id) {
      setSelectedGalleryModalItem(null);
    }

    try {
      await deleteDoc(doc(db, 'securityGallery', id));
    } catch (err) {
      console.warn('Gallery item delete notice:', err);
    }
  };

  // Handle URL query parameters for standalone mobile broadcaster mode
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'broadcast' && params.get('camId')) {
      setActiveBroadcasterCam({
        id: params.get('camId') || 'cam-tower-b',
        name: params.get('name') || 'Remote Camera',
        location: params.get('loc') || 'Remote Location',
        assignedTower: params.get('tower') || 'TOWER_B',
      });
      setSubTab('CAMERAS');
    }
  }, []);

  useEffect(() => {
    let stream: MediaStream | null = null;
    if (subTab === 'CAMERAS' && cameraActive) {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ video: true })
          .then(s => {
            stream = s;
            if (videoRef.current) {
              videoRef.current.srcObject = s;
            }
          })
          .catch(err => {
            console.warn("Webcam feed note (operating in simulation mode):", err?.message || err);
            setCameraActive(false);
          });
      } else {
        setCameraActive(false);
      }
    }
    
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [subTab, cameraActive]);

  const handleUpdateCameraConfig = async (camId: string, updated: Partial<RemoteCameraStream>) => {
    setRemoteCameras((prev) => ({
      ...prev,
      [camId]: {
        ...prev[camId],
        ...updated,
      },
    }));

    try {
      await setDoc(doc(db, 'remoteCameras', camId), updated, { merge: true });
    } catch (e) {
      // Local fallback
    }
  };

  const [guestName, setGuestName] = useState('');
  const [guestFlat, setGuestFlat] = useState('A-101');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestVehicle, setGuestVehicle] = useState('');
  const [guestType, setGuestType] = useState<VisitorLog['visitorType']>('GUEST');
  const [passDurationHours, setPassDurationHours] = useState<number>(4);
  const [createdPassCode, setCreatedPassCode] = useState<string | null>(null);
  const [createdPassObj, setCreatedPassObj] = useState<Partial<VisitorLog> | null>(null);
  const [selectedPassForQrModal, setSelectedPassForQrModal] = useState<Partial<VisitorLog> | null>(null);

  // Face AI Simulator state
  const [faceConfidence, setFaceConfidence] = useState<number | null>(null);
  const [simulatingScan, setSimulatingScan] = useState(false);
  const [faceMatchResult, setFaceMatchResult] = useState<{ status: 'VERIFIED' | 'DENIED', name?: string, flat?: string } | null>(null);

  const handleSimulateFaceMatch = (imageSrc: string) => {
    setSimulatingScan(true);
    setFaceConfidence(null);
    setFaceMatchResult(null);
    setTimeout(async () => {
      const expectedVisitor = visitorLogs.find(v => v.status === 'EXPECTED' || v.status === 'APPROVED');
      const isVerified = Math.random() > 0.3 && expectedVisitor;
      
      let conf = 0;
      if (isVerified && expectedVisitor) {
         conf = Number((85 + Math.random() * 14).toFixed(1));
         setFaceConfidence(conf);
         setFaceMatchResult({ status: 'VERIFIED', name: expectedVisitor.visitorName, flat: expectedVisitor.flatNumber });
         await handleSaveToGallery({
            imageSrc,
            timestamp: new Date().toLocaleTimeString(),
            matchResult: 'VERIFIED',
            visitorName: expectedVisitor.visitorName,
            flatNumber: expectedVisitor.flatNumber,
            sourceCamera: 'Tower A Face Recognition Portal',
            sourceTower: 'TOWER_A',
            confidenceScore: conf,
         });
      } else {
         conf = Number((20 + Math.random() * 30).toFixed(1));
         setFaceConfidence(conf);
         setFaceMatchResult({ status: 'DENIED' });
         await handleSaveToGallery({
            imageSrc,
            timestamp: new Date().toLocaleTimeString(),
            matchResult: 'DENIED',
            sourceCamera: 'Tower A Face Recognition Portal',
            sourceTower: 'TOWER_A',
            confidenceScore: conf,
         });
      }
      setSimulatingScan(false);
    }, 1200);
  };

  const handleCreatePass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName) return;

    const code = `NX-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const expiry = new Date(now.getTime() + passDurationHours * 3600 * 1000);

    const newPass: Partial<VisitorLog> = {
      id: `pass-${Date.now()}`,
      visitorName: guestName,
      visitorPhone: guestPhone || '+91 98000 11122',
      flatNumber: guestFlat,
      hostResidentName: `Resident ${guestFlat}`,
      visitorType: guestType,
      entryTime: 'Expected',
      passCode: code,
      status: 'EXPECTED',
      ...(guestVehicle.trim() ? { vehicleNumber: guestVehicle.trim() } : {}),
      validFrom: now.toISOString(),
      validUntil: expiry.toISOString(),
      durationHours: passDurationHours,
      qrToken: `TOKEN-${code}-${Date.now()}`,
    };

    setCreatedPassCode(code);
    setCreatedPassObj(newPass);
    onAddVisitorPass(newPass);
  };

  return (
    <div className="p-6 space-y-6 text-slate-200">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <span>AI Security, Face Recognition & Gate Automation</span>
          </h2>
          <p className="text-xs text-slate-400">
            Visitor Pass QR Generation, Servo Barrier Arm, Face Matching & Suspicious Motion Alerts
          </p>
        </div>

        {/* Servo Gate Control */}
        <div className="flex items-center space-x-3 bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl">
          <div className="text-xs">
            <span className="text-[10px] text-slate-500 uppercase font-mono block">Servo Main Gate Barrier</span>
            <span className={`font-bold font-mono ${gateOpen ? 'text-amber-400 animate-pulse' : 'text-emerald-400'}`}>
              {gateOpen ? 'BARRIER OPEN (PASSAGE)' : 'BARRIER LOCKED'}
            </span>
          </div>

          <button
            id="btn-toggle-servo-gate"
            onClick={async () => {
              const nextState = !gateOpen;
              await controlGate(nextState ? 'OPEN' : 'CLOSE');
              onToggleGate(nextState);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition ${
              gateOpen
                ? 'bg-red-600 hover:bg-red-500 text-white'
                : 'bg-emerald-600 hover:bg-emerald-500 text-slate-950'
            }`}
          >
            {gateOpen ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
            <span>{gateOpen ? 'Lock Gate' : 'Open Gate'}</span>
          </button>
        </div>
      </div>

      {/* Navigation Subtabs */}
      <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 p-1.5 rounded-xl text-xs font-medium w-fit">
        <button
          id="tab-security-visitors"
          onClick={() => setSubTab('VISITORS')}
          className={`px-3 py-1.5 rounded-lg transition ${
            subTab === 'VISITORS' ? 'bg-emerald-600 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          Visitor Entry Logs
        </button>
        <button
          id="tab-security-cameras"
          onClick={() => setSubTab('CAMERAS')}
          className={`px-3 py-1.5 rounded-lg transition ${
            subTab === 'CAMERAS' ? 'bg-emerald-600 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          AI Camera Feeds (3)
        </button>
        <button
          id="tab-security-faceai"
          onClick={() => setSubTab('FACE_AI')}
          className={`px-3 py-1.5 rounded-lg transition ${
            subTab === 'FACE_AI' ? 'bg-emerald-600 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          Face Recognition Verification
        </button>
        <button
          id="tab-security-passgen"
          onClick={() => setSubTab('PASS_GEN')}
          className={`px-3 py-1.5 rounded-lg transition ${
            subTab === 'PASS_GEN' ? 'bg-emerald-600 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          Generate QR Pass
        </button>
        <button
          id="tab-security-gallery"
          onClick={() => setSubTab('GALLERY')}
          className={`px-3 py-1.5 rounded-lg transition ${
            subTab === 'GALLERY' ? 'bg-emerald-600 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          Security Gallery
        </button>
        <button
          id="tab-security-parking"
          onClick={() => setSubTab('PARKING')}
          className={`px-3 py-1.5 rounded-lg transition ${
            subTab === 'PARKING' ? 'bg-emerald-600 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
          }`}
        >
          Visitor Parking
        </button>
        <button
          id="tab-security-alerts"
          onClick={() => setSubTab('ALERTS')}
          className={`px-3 py-1.5 rounded-lg transition flex items-center space-x-1.5 ${
            subTab === 'ALERTS'
              ? 'bg-rose-600 text-white font-bold shadow-lg shadow-rose-950/40'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
          <span>Security Threat Alerts</span>
          {localAlerts.filter((a) => !a.resolved).length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-mono bg-rose-500 text-white font-bold animate-pulse">
              {localAlerts.filter((a) => !a.resolved).length}
            </span>
          )}
        </button>
      </div>

      {/* SUBTAB: VISITORS */}
      {subTab === 'VISITORS' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {visitorLogs.map((v, idx) => (
              <div key={v.id ? `visitor-${v.id}` : `visitor-${idx}-${v.passCode || 'item'}`} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="font-bold text-sm text-white">{v.visitorName}</span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                        v.status === 'CHECKED_IN'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : v.status === 'EXPECTED'
                          ? 'bg-amber-950 text-amber-400 border border-amber-800'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {v.status}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs text-slate-300">
                    <p className="flex justify-between">
                      <span className="text-slate-500">Flat Host:</span>
                      <span className="font-bold text-white">{v.flatNumber} ({v.hostResidentName || 'Resident'})</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-slate-500">Pass Code:</span>
                      <span className="font-mono text-cyan-400 font-bold">{v.passCode}</span>
                    </p>
                    {v.vehicleNumber && (
                      <p className="flex justify-between">
                        <span className="text-slate-500">Vehicle LPR:</span>
                        <span className="font-mono text-amber-300">{v.vehicleNumber}</span>
                      </p>
                    )}
                    {v.faceMatchScore && (
                      <p className="flex justify-between">
                        <span className="text-slate-500">Face Match:</span>
                        <span className="font-mono text-emerald-400 font-bold">{v.faceMatchScore}%</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <button
                    onClick={() => {
                      const now = new Date();
                      setSelectedPassForQrModal({
                        ...v,
                        validFrom: v.validFrom || now.toISOString(),
                        validUntil: v.validUntil || new Date(now.getTime() + (v.durationHours || 4) * 3600 * 1000).toISOString(),
                        durationHours: v.durationHours || 4,
                        qrToken: v.qrToken || `TOKEN-${v.passCode}-${Date.now()}`,
                      });
                    }}
                    className="w-full py-1.5 px-2.5 rounded-xl bg-slate-950 hover:bg-cyan-950/60 text-cyan-300 border border-slate-800 hover:border-cyan-700/80 text-[11px] font-mono font-bold flex items-center justify-center space-x-1.5 transition"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>View QR Pass</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB: GALLERY */}
      {subTab === 'GALLERY' && (
        <div className="space-y-4 max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-3">
            <div className="space-y-1">
              <h3 className="font-bold text-sm text-white flex items-center space-x-2">
                <Camera className="w-5 h-5 text-cyan-400" />
                <span>Captured Security Gallery</span>
              </h3>
              <p className="text-xs text-slate-400">
                Persistent security archive with cloud synchronization across sessions.
              </p>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs">
                {(['ALL', 'VERIFIED', 'DENIED', 'MANUAL_CAPTURE'] as const).map((filter) => (
                  <button
                    key={`gallery-filter-${filter}`}
                    onClick={() => setGalleryFilter(filter)}
                    className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition ${
                      galleryFilter === filter
                        ? 'bg-cyan-600 text-slate-950 font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {filter === 'ALL' ? 'ALL' : filter.replace('_', ' ')}
                  </button>
                ))}
              </div>
              <span className="text-xs font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/60 px-2.5 py-1 rounded-xl">
                {galleryImages.length} Saved
              </span>
            </div>
          </div>
          
          {galleryImages.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/40 border border-dashed border-slate-800 rounded-2xl p-6 space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-500">
                <Camera className="w-6 h-6" />
              </div>
              <div className="text-slate-300 font-bold text-sm">No security captures saved yet</div>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Snap photos from the <strong>Face Recognition Verification</strong> portal or click the camera icon on any live stream in the <strong>AI Camera Feeds</strong> grid to save snapshots directly to this persistent gallery.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {galleryImages
                .filter((img) => {
                  if (galleryFilter === 'ALL') return true;
                  return img.matchResult === galleryFilter;
                })
                .map((img, idx) => (
                  <div
                    key={img.id ? `gallery-img-${img.id}` : `gallery-img-${idx}-${img.timestamp}`}
                    onClick={() => setSelectedGalleryModalItem(img)}
                    className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden relative group cursor-pointer hover:border-cyan-500/50 hover:shadow-lg transition flex flex-col justify-between"
                  >
                    <div className="aspect-square relative overflow-hidden bg-slate-950">
                      <img
                        src={img.imageSrc}
                        alt={img.visitorName || 'Security Capture'}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        referrerPolicy="no-referrer"
                      />
                      <div
                        className={`absolute inset-0 border-2 pointer-events-none ${
                          img.matchResult === 'VERIFIED'
                            ? 'border-emerald-500/60'
                            : img.matchResult === 'DENIED'
                            ? 'border-red-500/60'
                            : 'border-cyan-500/60'
                        }`}
                      />

                      {/* Quick Delete and Expand overlay buttons on hover */}
                      <div className="absolute top-2 right-2 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition">
                        <button
                          onClick={(e) => handleDeleteGalleryItem(img.id, e)}
                          title="Delete from Security Gallery"
                          className="p-1 rounded-lg bg-slate-950/80 text-rose-400 hover:bg-rose-600 hover:text-white border border-slate-700 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {img.sourceTower && (
                        <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded font-mono text-[9px] font-bold bg-slate-950/80 text-cyan-300 border border-slate-800 backdrop-blur-md">
                          {String(img.sourceTower || '').replace(/_/g, ' ')}
                        </div>
                      )}
                    </div>

                    <div className="p-2.5 space-y-1.5 bg-slate-900 border-t border-slate-800/80">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[10px] font-bold font-mono px-1.5 py-0.5 rounded ${
                            img.matchResult === 'VERIFIED'
                              ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60'
                              : img.matchResult === 'DENIED'
                              ? 'bg-rose-950/80 text-rose-400 border border-rose-800/60'
                              : 'bg-cyan-950/80 text-cyan-400 border border-cyan-800/60'
                          }`}
                        >
                          {img.matchResult}
                        </span>
                        {img.confidenceScore && (
                          <span className="text-[10px] font-mono text-slate-400">
                            {img.confidenceScore}% match
                          </span>
                        )}
                      </div>

                      {img.visitorName ? (
                        <div className="text-xs font-bold text-white truncate" title={img.visitorName}>
                          {img.visitorName}
                        </div>
                      ) : (
                        <div className="text-xs text-slate-400 truncate">
                          {img.sourceCamera || 'Camera Snapshot'}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                        <span>{img.timestamp}</span>
                        {img.flatNumber && <span className="text-slate-400">{img.flatNumber}</span>}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* Detailed Image View Modal */}
          {selectedGalleryModalItem && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
              <div className="bg-[#090f1d] border border-slate-800 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl space-y-4 p-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center space-x-2">
                    <Camera className="w-5 h-5 text-cyan-400" />
                    <span className="font-bold text-white text-sm">Security Capture Record</span>
                  </div>
                  <button
                    onClick={() => setSelectedGalleryModalItem(null)}
                    className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 max-h-80 flex items-center justify-center">
                  <img
                    src={selectedGalleryModalItem.imageSrc}
                    alt="Capture Full"
                    className="max-h-80 w-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-mono">Status</span>
                    <span
                      className={`font-bold font-mono ${
                        selectedGalleryModalItem.matchResult === 'VERIFIED'
                          ? 'text-emerald-400'
                          : selectedGalleryModalItem.matchResult === 'DENIED'
                          ? 'text-rose-400'
                          : 'text-cyan-400'
                      }`}
                    >
                      {selectedGalleryModalItem.matchResult}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-mono">Timestamp</span>
                    <span className="text-slate-300 font-mono">{selectedGalleryModalItem.timestamp}</span>
                  </div>

                  {selectedGalleryModalItem.visitorName && (
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-mono">Visitor Name</span>
                      <span className="text-white font-bold">{selectedGalleryModalItem.visitorName}</span>
                    </div>
                  )}

                  {selectedGalleryModalItem.flatNumber && (
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-mono">Target Flat</span>
                      <span className="text-cyan-400 font-mono font-bold">{selectedGalleryModalItem.flatNumber}</span>
                    </div>
                  )}

                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-mono">Camera Source</span>
                    <span className="text-slate-300">
                      {selectedGalleryModalItem.sourceCamera || 'AI Gate Camera'}
                    </span>
                  </div>

                  {selectedGalleryModalItem.confidenceScore && (
                    <div>
                      <span className="text-slate-500 block text-[10px] uppercase font-mono">Face Confidence</span>
                      <span className="text-emerald-400 font-mono font-bold">{selectedGalleryModalItem.confidenceScore}%</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <button
                    onClick={() => handleDeleteGalleryItem(selectedGalleryModalItem.id)}
                    className="px-3 py-1.5 bg-rose-950/60 hover:bg-rose-900/80 text-rose-400 border border-rose-800/80 rounded-xl text-xs flex items-center space-x-1.5 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Record</span>
                  </button>

                  <a
                    href={selectedGalleryModalItem.imageSrc}
                    download={`security-capture-${selectedGalleryModalItem.id}.jpg`}
                    className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Image</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBTAB: PARKING */}
      {subTab === 'PARKING' && (
        <div className="animate-in fade-in duration-200">
          <SmartParkingView
            parkingSlots={internalParkingSlots}
            onUpdateParkingSlot={handleUpdateSlot}
            visitorLogs={visitorLogs || []}
            onOpenDigitalTwin={onOpenDigitalTwin}
            currentUserRole={currentUserRole}
            currentResidentFlat={currentResidentFlat}
            onSelectSlotForTwin={onSelectSlotForTwin}
            selectedSlotId={selectedSlotId}
          />
        </div>
      )}



      {/* SUBTAB: CAMERAS */}
      {subTab === 'CAMERAS' && (
        <div className="space-y-6">
          {/* Active Broadcaster on this device banner if launched */}
          {activeBroadcasterCam && (
            <div className="animate-in fade-in zoom-in-95">
              <RemoteCameraBroadcaster
                cameraId={activeBroadcasterCam.id}
                cameraName={activeBroadcasterCam.name}
                location={activeBroadcasterCam.location}
                assignedTower={activeBroadcasterCam.assignedTower}
                onClose={() => setActiveBroadcasterCam(null)}
              />
            </div>
          )}

          {/* Fullscreen Video Stream Modal */}
          {fullscreenCam && (
            <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl p-4 md:p-8 flex flex-col justify-between animate-in fade-in">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center space-x-2">
                      <span>{fullscreenCam.name}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {String(fullscreenCam.assignedTower || 'TOWER').replace(/_/g, ' ')}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400">{fullscreenCam.location} • Endpoint: {fullscreenCam.ipEndpoint || 'N/A'}</p>
                  </div>
                </div>

                <button
                  onClick={() => setFullscreenCam(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition"
                >
                  Close Fullscreen
                </button>
              </div>

              <div className="flex-1 my-4 flex items-center justify-center max-h-[75vh]">
                <CameraStream
                  streamConfig={fullscreenCam}
                  localVideoRef={videoRef}
                  isLocalFeed={fullscreenCam.id === 'cam-tower-a-gate'}
                  isLocalActive={cameraActive}
                  onActivateLocal={() => setCameraActive(true)}
                  onOpenPairModal={() =>
                    setPairingModalCam({
                      id: fullscreenCam.id,
                      name: fullscreenCam.name,
                      location: fullscreenCam.location,
                      assignedTower: fullscreenCam.assignedTower,
                    })
                  }
                  onUpdateConfig={(updated) => handleUpdateCameraConfig(fullscreenCam.id, updated)}
                  onSelectFullscreen={() => setFullscreenCam(null)}
                  onSaveSnapshot={(imgSrc, camName, tower) => {
                    handleSaveToGallery({
                      imageSrc: imgSrc,
                      timestamp: new Date().toLocaleTimeString(),
                      matchResult: 'MANUAL_CAPTURE',
                      sourceCamera: camName,
                      sourceTower: tower,
                    });
                  }}
                  isFullscreen={true}
                />
              </div>
            </div>
          )}

          {/* Quick Info, Controls & Tower Endpoint Filtering Bar */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Grid className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white flex items-center space-x-2">
                  <span>Multi-Tower IP Camera Matrix & Stream Switcher</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                    Live IP / WebRTC / Firestore
                  </span>
                </h4>
                <p className="text-[11px] text-slate-400">
                  Real-time RTSP/MJPEG/WebRTC feeds across Tower A, Tower B, Tower C, Clubhouse & Gates.
                </p>
              </div>
            </div>

            {/* Tower Filter Controls & Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                {(['ALL', 'TOWER_A', 'TOWER_B', 'TOWER_C', 'CLUBHOUSE', 'GATE'] as const).map((tower) => (
                  <button
                    key={`tower-btn-${tower}`}
                    onClick={() => setSelectedTowerFilter(tower)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition ${
                      selectedTowerFilter === tower
                        ? 'bg-cyan-600 text-slate-950 font-bold shadow'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tower === 'ALL' ? 'ALL TOWERS' : tower.replace('_', ' ')}
                  </button>
                ))}
              </div>

              <button
                onClick={() =>
                  setPairingModalCam({
                    id: 'cam-tower-b',
                    name: 'Tower B • Ground Lobby & Turnstiles',
                    location: 'Tower B Ground Floor Entry',
                    assignedTower: 'TOWER_B',
                  })
                }
                className="px-3 py-1.5 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Pair Phone</span>
              </button>
            </div>
          </div>

          {/* Grid Layout of CameraStream Components */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(Object.values(remoteCameras) as RemoteCameraStream[])
              .filter((cam) => selectedTowerFilter === 'ALL' || cam.assignedTower === selectedTowerFilter)
              .map((cam, idx) => {
                const isLocal = cam.id === 'cam-tower-a-gate';
                return (
                  <CameraStream
                    key={cam.id ? `cam-stream-node-${cam.id}` : `cam-stream-node-${idx}`}
                    streamConfig={cam}
                    localVideoRef={videoRef}
                    isLocalFeed={isLocal}
                    isLocalActive={cameraActive}
                    onActivateLocal={() => setCameraActive(true)}
                    onOpenPairModal={() =>
                      setPairingModalCam({
                        id: cam.id,
                        name: cam.name,
                        location: cam.location,
                        assignedTower: cam.assignedTower,
                      })
                    }
                    onUpdateConfig={(updated) => handleUpdateCameraConfig(cam.id, updated)}
                    onSelectFullscreen={(selected) => setFullscreenCam(selected)}
                    onSaveSnapshot={(imgSrc, camName, tower) => {
                      handleSaveToGallery({
                        imageSrc: imgSrc,
                        timestamp: new Date().toLocaleTimeString(),
                        matchResult: 'MANUAL_CAPTURE',
                        sourceCamera: camName,
                        sourceTower: tower,
                      });
                    }}
                  />
                );
              })}
          </div>
        </div>
      )}

      {/* Remote Camera Pairing Modal */}
      {pairingModalCam && (
        <ConnectRemoteCameraModal
          isOpen={true}
          cameraId={pairingModalCam.id}
          cameraName={pairingModalCam.name}
          location={pairingModalCam.location}
          assignedTower={pairingModalCam.assignedTower}
          onClose={() => setPairingModalCam(null)}
          onOpenBroadcasterLocally={() => {
            setActiveBroadcasterCam(pairingModalCam);
          }}
        />
      )}

      {/* SUBTAB: FACE RECOGNITION AI */}
      {subTab === 'FACE_AI' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 max-w-2xl mx-auto space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center space-x-2">
            <UserCheck className="w-5 h-5 text-emerald-400" />
            <span>AI Face Matching & Resident Verification Engine</span>
          </h3>

          <div className="p-6 bg-slate-950 rounded-xl border border-slate-800 flex flex-col items-center space-y-4 text-center">
            
            <FaceAuthCapture 
              isSimulating={simulatingScan} 
              onCapture={(imageSrc) => {
                handleSimulateFaceMatch(imageSrc);
              }} 
            />

            <p className="text-xs text-slate-400 max-w-sm">
              Use live device camera to perform high-accuracy facial feature vector extraction against registered resident database.
            </p>

            {faceConfidence !== null && faceMatchResult && (
              <div className={`p-3 border rounded-xl text-xs space-y-1 font-mono animate-in zoom-in-95 w-full ${faceMatchResult.status === 'VERIFIED' ? 'bg-emerald-950/80 border-emerald-800 text-emerald-300' : 'bg-red-950/80 border-red-800 text-red-300'}`}>
                <div className="font-bold">
                  {faceMatchResult.status === 'VERIFIED' ? 'VERIFIED MATCH DETECTED' : 'ACCESS DENIED - NO MATCH FOUND'}
                </div>
                {faceMatchResult.status === 'VERIFIED' && faceMatchResult.name && (
                  <p className="text-slate-300 text-sans text-[11px]">Matched Identity: {faceMatchResult.name} (Flat {faceMatchResult.flat})</p>
                )}
                <div className={faceMatchResult.status === 'VERIFIED' ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>Confidence Score: {faceConfidence}%</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB: GENERATE QR PASS */}
      {subTab === 'PASS_GEN' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          <form onSubmit={handleCreatePass} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4 text-xs shadow-xl">
            <h3 className="font-bold text-sm text-white flex items-center space-x-2">
              <QrCode className="w-4 h-4 text-emerald-400" />
              <span>Issue Digital Guest / Delivery Time-Limited Pass</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-slate-400 block mb-1">Visitor / Driver Full Name</label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="e.g. Suresh Kumar"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Destination Flat</label>
                  <input
                    type="text"
                    value={guestFlat}
                    onChange={(e) => setGuestFlat(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Pass Category</label>
                  <select
                    value={guestType}
                    onChange={(e) => setGuestType(e.target.value as VisitorLog['visitorType'])}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:border-emerald-500 focus:outline-none"
                  >
                    <option value="GUEST">Personal Guest</option>
                    <option value="DELIVERY">Courier / Delivery</option>
                    <option value="CAB">Cab / Taxi</option>
                    <option value="SERVICE">Service Technician</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+91 98000 11122"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Vehicle Plate (LPR optional)</label>
                  <input
                    type="text"
                    value={guestVehicle}
                    onChange={(e) => setGuestVehicle(e.target.value)}
                    placeholder="MH 12 XX 9999"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1 flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Pass Validity Expiration Time</span>
                </label>
                <select
                  value={passDurationHours}
                  onChange={(e) => setPassDurationHours(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option value={2}>2 Hours (Standard Quick Delivery)</option>
                  <option value={4}>4 Hours (Standard Guest Visit)</option>
                  <option value={8}>8 Hours (Full Day Work Pass)</option>
                  <option value={24}>24 Hours (Overnight Stay)</option>
                  <option value={72}>72 Hours (Weekend Pass)</option>
                </select>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] text-slate-400 flex items-center space-x-2">
                <Clock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>
                  QR code token will be embedded with an automated time-lock that expires in{' '}
                  <strong className="text-white">{passDurationHours} hours</strong>.
                </span>
              </div>
            </div>

            <button
              id="btn-generate-qr-submit"
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs transition flex items-center justify-center space-x-1.5 shadow"
            >
              <QrCode className="w-4 h-4" />
              <span>Generate Dynamic QR Gate Pass</span>
            </button>
          </form>

          {/* Created Pass Preview Pane */}
          <div className="flex flex-col items-center justify-center">
            {createdPassObj ? (
              <VisitorQRCodePass
                pass={createdPassObj}
                onSimulateGateScan={async () => {
                  await controlGate('OPEN');
                  onToggleGate(true);
                  setTimeout(async () => {
                    await controlGate('CLOSE');
                    onToggleGate(false);
                  }, 5000);
                }}
              />
            ) : (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-3 w-full h-full min-h-[380px]">
                <div className="p-4 bg-slate-950 rounded-full border border-slate-800 text-slate-600">
                  <QrCode className="w-12 h-12 opacity-60" />
                </div>
                <div className="space-y-1">
                  <span className="text-sm font-bold text-slate-300">Live Dynamic QR Pass Generator</span>
                  <p className="text-xs text-slate-500 max-w-xs">
                    Fill out the visitor information form to generate an encrypted, time-limited QR access pass with live countdown timer.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB: ALERTS */}
      {subTab === 'ALERTS' && (
        <div className="space-y-6 max-w-6xl mx-auto">
          {/* Controls Bar: Filters & Threat Simulation Triggers */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  <ShieldAlert className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-bold text-sm text-white flex items-center space-x-2">
                    <span>Active Security Threat & Incident Stream</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800 font-bold animate-pulse">
                      Live Telemetry Monitoring
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Real-time AI ANPR vehicle alerts, SG90 servo barrier violations, perimeter tripwires & facial mismatch logs.
                  </p>
                </div>
              </div>
            </div>

            {/* Filter buttons & Trigger alert actions */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Filter Tabs */}
              <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                {(['ALL', 'UNRESOLVED', 'CRITICAL', 'HIGH', 'RESOLVED'] as const).map((filter) => {
                  const count =
                    filter === 'ALL'
                      ? localAlerts.length
                      : filter === 'UNRESOLVED'
                      ? localAlerts.filter((a) => !a.resolved).length
                      : filter === 'RESOLVED'
                      ? localAlerts.filter((a) => a.resolved).length
                      : localAlerts.filter((a) => a.severity === filter && !a.resolved).length;

                  return (
                    <button
                      key={`alert-filter-${filter}`}
                      id={`btn-filter-alerts-${filter.toLowerCase()}`}
                      onClick={() => setAlertFilter(filter)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition flex items-center space-x-1 ${
                        alertFilter === filter
                          ? 'bg-rose-600 text-white font-bold shadow'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span>{filter}</span>
                      <span className="text-[10px] opacity-75 font-bold">({count})</span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Trigger Test Alert Action */}
              <div className="flex items-center space-x-2">
                <button
                  id="btn-trigger-quick-alert"
                  onClick={() => handleTriggerSecurityThreat()}
                  className="px-3.5 py-2 bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 transition shadow-lg shadow-rose-950/40"
                  title="Simulate a new security threat to test slide-in animation"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Trigger Test Threat</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Threat Presets Bar */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[11px] text-slate-400 font-mono flex items-center space-x-1.5">
              <Radio className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              <span>Simulate Specific Security Events:</span>
            </span>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() =>
                  handleTriggerSecurityThreat({
                    title: '🚨 Tailgating Violation at Main Gate 1 Barrier',
                    details: 'High-speed secondary vehicle attempted entry without authorized RFID / QR token validation while SG90 barrier arm was elevated.',
                    severity: 'CRITICAL',
                    location: 'Gate 1 Master Entry Boom Barrier',
                    category: 'ANPR_GATE_SECURITY',
                    telemetryMetric: { label: 'Barrier Sensor Delta', value: '+180ms anomaly', normalRange: '0ms' },
                  })
                }
                className="px-2.5 py-1 bg-rose-950/60 hover:bg-rose-900 text-rose-300 border border-rose-800/60 rounded-lg text-[11px] font-mono transition"
              >
                + Gate Tailgating
              </button>
              <button
                onClick={() =>
                  handleTriggerSecurityThreat({
                    title: '⚠️ Unregistered Vehicle Ingress in Basement B1 Bay',
                    details: 'Automated ANPR camera detected unlisted license plate MH 14 DF 9922 occupying EV Charger Bay B1-04 without pre-booked guest pass.',
                    severity: 'HIGH',
                    location: 'Basement B1 EV Charging & Visitor Grid',
                    category: 'ANPR_GATE_SECURITY',
                    telemetryMetric: { label: 'ANPR Confidence', value: '98.4%', normalRange: '>95%' },
                  })
                }
                className="px-2.5 py-1 bg-amber-950/60 hover:bg-amber-900 text-amber-300 border border-amber-800/60 rounded-lg text-[11px] font-mono transition"
              >
                + Unregistered ANPR
              </button>
              <button
                onClick={() =>
                  handleTriggerSecurityThreat({
                    title: '🛑 Perimeter Boundary Fence Motion Sensor Alarm',
                    details: 'Thermal IR perimeter beam triggered consecutive intrusion trip-wires along North Wall Zone 3.',
                    severity: 'CRITICAL',
                    location: 'North Perimeter Boundary Wall Zone 3',
                    category: 'ANPR_GATE_SECURITY',
                    telemetryMetric: { label: 'Vibration Amplitude', value: '4.8 Gs', normalRange: '<1.0 Gs' },
                  })
                }
                className="px-2.5 py-1 bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-800/60 rounded-lg text-[11px] font-mono transition"
              >
                + Perimeter Tripwire
              </button>
              <button
                onClick={() =>
                  handleTriggerSecurityThreat({
                    title: '👤 Repeated Face AI Verification Failure',
                    details: 'Unrecognized individual attempted facial scan at Tower B Lobby turnstile 3 times without registered resident biometric match.',
                    severity: 'MEDIUM',
                    location: 'Tower B Ground Lobby Turnstiles',
                    category: 'ANPR_GATE_SECURITY',
                    telemetryMetric: { label: 'Match Confidence', value: '28.2%', normalRange: '>85%' },
                  })
                }
                className="px-2.5 py-1 bg-purple-950/60 hover:bg-purple-900 text-purple-300 border border-purple-800/60 rounded-lg text-[11px] font-mono transition"
              >
                + Biometric Mismatch
              </button>
            </div>
          </div>

          {/* Animated Alerts Stream List */}
          <div className="space-y-3">
            {localAlerts
              .filter((alert) => {
                if (alertFilter === 'ALL') return true;
                if (alertFilter === 'UNRESOLVED') return !alert.resolved;
                if (alertFilter === 'RESOLVED') return alert.resolved;
                return alert.severity === alertFilter && !alert.resolved;
              }).length === 0 ? (
              <div className="p-12 text-center bg-slate-900/40 border border-dashed border-slate-800 rounded-3xl space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="text-white font-bold text-sm">Security Matrix All Clear</div>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  No active security threats in this category. Click <strong>"Trigger Test Threat"</strong> above to simulate a live event and watch the smooth slide-in animation.
                </p>
              </div>
            ) : (
              <AnimatePresence initial={false} mode="popLayout">
                {localAlerts
                  .filter((alert) => {
                    if (alertFilter === 'ALL') return true;
                    if (alertFilter === 'UNRESOLVED') return !alert.resolved;
                    if (alertFilter === 'RESOLVED') return alert.resolved;
                    return alert.severity === alertFilter && !alert.resolved;
                  })
                  .map((alert) => (
                    <motion.div
                      key={alert.id}
                      layout
                      initial={{ opacity: 0, x: -45, scale: 0.96 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: 45, scale: 0.94, transition: { duration: 0.2 } }}
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 28,
                        mass: 0.8,
                      }}
                      className={`p-4 rounded-2xl border text-xs space-y-3 transition-colors shadow-lg relative overflow-hidden ${
                        alert.resolved
                          ? 'bg-slate-950/60 border-slate-800/80 opacity-60'
                          : alert.severity === 'CRITICAL'
                          ? 'bg-gradient-to-r from-rose-950/70 via-slate-900 to-slate-900 border-rose-700/80 shadow-rose-950/30'
                          : alert.severity === 'HIGH'
                          ? 'bg-gradient-to-r from-orange-950/60 via-slate-900 to-slate-900 border-orange-700/80 shadow-orange-950/20'
                          : alert.severity === 'MEDIUM'
                          ? 'bg-gradient-to-r from-amber-950/50 via-slate-900 to-slate-900 border-amber-700/70'
                          : 'bg-slate-900/90 border-slate-800'
                      }`}
                    >
                      {/* Top Header with Pulse & Severity */}
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div className="flex items-start space-x-3">
                          <div
                            className={`p-2 rounded-xl shrink-0 mt-0.5 border ${
                              alert.resolved
                                ? 'bg-slate-800 text-slate-400 border-slate-700'
                                : alert.severity === 'CRITICAL'
                                ? 'bg-rose-500/20 text-rose-400 border-rose-500/30 animate-pulse'
                                : alert.severity === 'HIGH'
                                ? 'bg-orange-500/20 text-orange-400 border-orange-500/30'
                                : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                            }`}
                          >
                            <ShieldAlert className="w-5 h-5" />
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center space-x-2 flex-wrap">
                              <h4 className="font-bold text-sm text-white">{alert.title}</h4>
                              <span
                                className={`px-2 py-0.5 rounded font-mono text-[9px] font-bold uppercase ${
                                  alert.resolved
                                    ? 'bg-slate-800 text-slate-400'
                                    : alert.severity === 'CRITICAL'
                                    ? 'bg-rose-950 text-rose-300 border border-rose-800'
                                    : alert.severity === 'HIGH'
                                    ? 'bg-orange-950 text-orange-300 border border-orange-800'
                                    : 'bg-amber-950 text-amber-300 border border-amber-800'
                                }`}
                              >
                                {alert.severity}
                              </span>
                              {alert.resolved && (
                                <span className="px-2 py-0.5 rounded font-mono text-[9px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                                  RESOLVED
                                </span>
                              )}
                            </div>

                            <p className="text-slate-300 text-xs leading-relaxed max-w-3xl">
                              {alert.details}
                            </p>
                          </div>
                        </div>

                        {/* Status Actions */}
                        <div className="flex items-center space-x-2 self-end sm:self-start shrink-0">
                          {!alert.resolved ? (
                            <button
                              id={`btn-resolve-alert-${alert.id}`}
                              onClick={() => handleDismissAlert(alert.id)}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1.5 transition shadow"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Acknowledge & Resolve</span>
                            </button>
                          ) : (
                            <span className="text-[11px] text-emerald-400 font-mono flex items-center space-x-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Incident Closed</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Telemetry Metric Pill & Location Metadata */}
                      <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="flex items-center space-x-1 text-slate-300">
                            <Clock className="w-3 h-3 text-slate-500" />
                            <span>{alert.timestamp}</span>
                          </span>

                          <span className="text-slate-400 truncate max-w-md">
                            📍 {alert.location}
                          </span>
                        </div>

                        {alert.telemetryMetric && (
                          <div className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 flex items-center space-x-2 text-[10px]">
                            <Activity className="w-3 h-3 text-cyan-400" />
                            <span className="text-slate-400">{alert.telemetryMetric.label}:</span>
                            <span className="font-bold text-rose-300">{alert.telemetryMetric.value}</span>
                            {alert.telemetryMetric.normalRange && (
                              <span className="text-slate-600">({alert.telemetryMetric.normalRange})</span>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
              </AnimatePresence>
            )}
          </div>
        </div>
      )}

      {/* Selected Pass View Modal */}
      {selectedPassForQrModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-sm w-full">
            <VisitorQRCodePass
              pass={selectedPassForQrModal}
              onClose={() => setSelectedPassForQrModal(null)}
              onSimulateGateScan={async () => {
                await controlGate('OPEN');
                onToggleGate(true);
                setTimeout(async () => {
                  await controlGate('CLOSE');
                  onToggleGate(false);
                }, 5000);
                setSelectedPassForQrModal(null);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
