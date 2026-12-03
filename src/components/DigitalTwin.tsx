import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { DigitalTwinObject, Building, Flat, SecurityAlert, ParkingSlot } from '../types';
import { INITIAL_PARKING_SLOTS } from '../data/mockData';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FloorPlanQuickAccess } from './FloorPlanQuickAccess';
import { getSynchronizedResidentForFlat, getRegisteredUsers } from '../data/demoAccounts';
import {
  Layers,
  RotateCcw,
  Sparkles,
  X,
  AlertTriangle,
  Shield,
  Eye,
  Activity,
  Cpu,
  Zap,
  Droplets,
  Sliders,
  Maximize2,
  Minimize2,
  Box,
  Terminal,
  Radio,
  BarChart2,
  Compass,
  Move,
  Info,
  Waves,
  SunMedium,
  Users,
  Search,
  CheckCircle,
  Clock,
  Phone,
  Home,
  ChevronRight,
  Filter,
  Grid,
  Building2,
  Gauge,
  HelpCircle,
  Power,
  Lock,
  Unlock,
  Wind,
  Sun,
  Moon,
  Sunset,
  Sunrise,
  Play,
  Pause,
  Lamp,
  Car,
  ChevronDown,
  ChevronUp,
  Maximize,
  Minimize
} from 'lucide-react';

interface DigitalTwinProps {
  objects: DigitalTwinObject[];
  onSelectObject: (obj: DigitalTwinObject | null) => void;
  selectedObject: DigitalTwinObject | null;
  gateOpen: boolean;
  waterLeakActive: boolean;
  buildings?: Building[];
  flats?: Flat[];
  alerts?: SecurityAlert[];
  parkingSlots?: ParkingSlot[];
  selectedParkingSlotId?: string | null;
  onSelectParkingSlot?: (slot: ParkingSlot | null) => void;
  societyId?: string;
}

interface HoveredFlatInfo {
  flat: Flat;
  buildingName: string;
  buildingId: string;
  screenX: number;
  screenY: number;
  livePowerRateKw: number;
}

export const DigitalTwin: React.FC<DigitalTwinProps> = ({
  objects,
  onSelectObject,
  selectedObject,
  gateOpen,
  waterLeakActive,
  buildings = [],
  flats = [],
  alerts = [],
  parkingSlots = INITIAL_PARKING_SLOTS,
  selectedParkingSlotId = null,
  onSelectParkingSlot,
  societyId = 'nexus-heights',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  // Fullscreen state & handler
  const [isFullscreen, setIsFullscreen] = useState(false);
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Responsive UI States (Anti-Overlap & Multi-Device Optimization)
  const [isControlsCollapsed, setIsControlsCollapsed] = useState(false);
  const [isDrawerMinimized, setIsDrawerMinimized] = useState(false);
  const [isLightingDockMinimized, setIsLightingDockMinimized] = useState(false);

  // View Mode: 'GLOBAL' (Whole site perspective) vs 'FLAT_LEVEL' (Exploded/Individual flat unit inspection)
  const [inspectionMode, setInspectionMode] = useState<'GLOBAL' | 'FLAT_LEVEL'>('GLOBAL');

  // Render Shading Mode
  const [renderMode, setRenderMode] = useState<'OMNIVERSE' | 'CYBERPUNK' | 'XCELERATOR' | 'THERMAL'>('OMNIVERSE');
  const [cameraPreset, setCameraPreset] = useState<'ISOMETRIC' | 'TOP_DOWN' | 'CLUBHOUSE' | 'TENNIS' | 'PARKING' | 'TOWER_FOCUS' | 'RWH_TANK' | 'GATE'>('ISOMETRIC');
  
  // Selected 3D Parking Slot HUD State
  const [activeParkingSlot, setActiveParkingSlot] = useState<ParkingSlot | null>(null);

  // Controls & overlays
  const [isRotating, setIsRotating] = useState(false);
  const [orbitSpeed] = useState(0.0015);
  const [showHoloOverlay, setShowHoloOverlay] = useState(true);
  const [quickAccessLayerActive, setQuickAccessLayerActive] = useState(true);
  const [showFloorPlanModal, setShowFloorPlanModal] = useState(false);
  const [quickAccessFlat, setQuickAccessFlat] = useState<Flat | null>(null);
  const [quickToast, setQuickToast] = useState<string | null>(null);

  // Quick Device States for each flat: lights, hvac, solenoid, doorLock
  const [quickDeviceStates, setQuickDeviceStates] = useState<
    Record<string, { lights: boolean; hvac: boolean; solenoid: boolean; doorLocked: boolean }>
  >({
    'A-101': { lights: true, hvac: true, solenoid: true, doorLocked: true },
    'A-102': { lights: false, hvac: true, solenoid: true, doorLocked: true },
    'A-201': { lights: true, hvac: false, solenoid: true, doorLocked: true },
    'A-301': { lights: true, hvac: true, solenoid: true, doorLocked: false },
    'B-101': { lights: true, hvac: true, solenoid: true, doorLocked: true },
    'C-101': { lights: false, hvac: false, solenoid: true, doorLocked: true },
  });

  const getFlatDeviceState = (flatNum: string) => {
    return (
      quickDeviceStates[flatNum] || {
        lights: true,
        hvac: true,
        solenoid: true,
        doorLocked: true,
      }
    );
  };

  const handleToggleQuickDevice = (
    flatNum: string,
    device: 'lights' | 'hvac' | 'solenoid' | 'doorLocked',
    e?: React.MouseEvent
  ) => {
    if (e) e.stopPropagation();
    setQuickDeviceStates((prev) => {
      const current = prev[flatNum] || {
        lights: true,
        hvac: true,
        solenoid: true,
        doorLocked: true,
      };
      const updated = {
        ...current,
        [device]: !current[device],
      };
      const label =
        device === 'lights'
          ? `Lighting: ${!current.lights ? 'ON' : 'OFF'}`
          : device === 'hvac'
          ? `HVAC Climate: ${!current.hvac ? 'ACTIVE (22°C)' : 'OFF'}`
          : device === 'solenoid'
          ? `Water Solenoid: ${!current.solenoid ? 'OPEN' : 'ISOLATED'}`
          : `Biometric Deadbolt: ${!current.doorLocked ? 'LOCKED' : 'UNLOCKED'}`;

      setQuickToast(`Flat ${flatNum} ${label}`);
      setTimeout(() => setQuickToast(null), 2500);

      return {
        ...prev,
        [flatNum]: updated,
      };
    });
  };

  // Hover Tooltip State for 3D Flat Objects
  const [hoveredFlat, setHoveredFlat] = useState<HoveredFlatInfo | null>(null);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Dynamic Day/Night & Ambient Lighting Simulation State
  const [timeOfDay, setTimeOfDay] = useState<number>(14.0); // 14:00 (Bright Sunny Afternoon)
  const [isTimeAutoCycle, setIsTimeAutoCycle] = useState<boolean>(false);
  const [autoCycleSpeed, setAutoCycleSpeed] = useState<number>(1.0); // 1x Speed
  const [ambientGlowMode, setAmbientGlowMode] = useState<boolean>(true); // Night window & lamp illumination

  // Flat-wise directory filters & selected flat drilldown
  const [floorFilter, setFloorFilter] = useState<number | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFlat, setSelectedFlat] = useState<Flat | null>(null);

  // 2D Screen Anchors for 3D Holographic UI Tags
  const [uiAnchors, setUiAnchors] = useState<{ id: string; label: string; sub: string; status: string; left: number; top: number; visible: boolean }[]>([]);

  // Three.js instances refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  // Lighting refs for smooth dynamic transitions
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const moonLightRef = useRef<THREE.DirectionalLight | null>(null);
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const fillLightRef = useRef<THREE.DirectionalLight | null>(null);
  const architecturalWindowMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const streetLightBulbsRef = useRef<THREE.Mesh[]>([]);
  const carHeadlightsRef = useRef<THREE.Mesh[]>([]);
  const interactiveMeshesRef = useRef<THREE.Object3D[]>([]);

  // Mesh Groups refs
  const globalTowerMeshesRef = useRef<THREE.Group[]>([]);
  const flatLevelTowerGroupsRef = useRef<THREE.Group[]>([]);
  const allFlatUnitMeshesRef = useRef<THREE.Mesh[]>([]);

  // Dynamic state refs (Prevents re-mounting WebGL context on state change)
  const isRotatingRef = useRef(isRotating);
  isRotatingRef.current = isRotating;

  const orbitSpeedRef = useRef(orbitSpeed);
  orbitSpeedRef.current = orbitSpeed;

  const timeOfDayRef = useRef(timeOfDay);
  timeOfDayRef.current = timeOfDay;

  const isTimeAutoCycleRef = useRef(isTimeAutoCycle);
  isTimeAutoCycleRef.current = isTimeAutoCycle;

  const autoCycleSpeedRef = useRef(autoCycleSpeed);
  autoCycleSpeedRef.current = autoCycleSpeed;

  const ambientGlowModeRef = useRef(ambientGlowMode);
  ambientGlowModeRef.current = ambientGlowMode;

  const gateOpenRef = useRef(gateOpen);
  gateOpenRef.current = gateOpen;

  const waterLeakActiveRef = useRef(waterLeakActive);
  waterLeakActiveRef.current = waterLeakActive;

  const showHoloOverlayRef = useRef(showHoloOverlay);
  showHoloOverlayRef.current = showHoloOverlay;

  const inspectionModeRef = useRef(inspectionMode);
  inspectionModeRef.current = inspectionMode;

  const objectsRef = useRef(objects);
  objectsRef.current = objects;

  const flatsRef = useRef(flats);
  flatsRef.current = flats;

  const buildingsRef = useRef(buildings);
  buildingsRef.current = buildings;

  const onSelectObjectRef = useRef(onSelectObject);
  onSelectObjectRef.current = onSelectObject;

  // Animation references
  const gateArmRef = useRef<THREE.Mesh | null>(null);
  const gateArm2Ref = useRef<THREE.Mesh | null>(null);
  const rwhWaterSurfaceRef = useRef<THREE.Mesh | null>(null);
  const riverWaterRef = useRef<THREE.Mesh | null>(null);
  const poolWaterRef = useRef<THREE.Mesh | null>(null);
  const redAlertBlocksRef = useRef<THREE.Mesh[]>([]);
  const highwayCarsRef = useRef<{ mesh: THREE.Group; speed: number; startX: number; endX: number; z: number }[]>([]);
  const pedestriansRef = useRef<{ mesh: THREE.Group; x: number; z: number; speedX: number; speedZ: number; minX: number; maxX: number; minZ: number; maxZ: number }[]>([]);
  const windTurbinePropsRef = useRef<THREE.Group[]>([]);
  const aviationBeaconsRef = useRef<THREE.Mesh[]>([]);
  const fountainParticlesRef = useRef<THREE.Points | null>(null);

  // Highlight mesh reference
  const hoveredMeshRef = useRef<THREE.Mesh | null>(null);

  // 3D Tag World Positions dynamically aligned with architectural placement
  const tagWorldPositions = useRef<
    { id: string; label: string; sub: string; status: string; pos: THREE.Vector3 }[]
  >([]);

  // Main Three.js Scene Setup (INITIALIZED ONCE to eliminate glitching & flickering)
  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // 1. Scene & Atmosphere
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x9bd4f5); // Warm sky blue
    scene.fog = new THREE.FogExp2(0xbfe3f7, 0.0045);

    // 2. Camera Setup (Perspective matching reference architectural image)
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 1000);
    camera.position.set(52, 48, 72);
    camera.lookAt(2, 2, 2);
    cameraRef.current = camera;

    // 3. High-Performance WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    rendererRef.current = renderer;

    mountRef.current.innerHTML = '';
    mountRef.current.appendChild(renderer.domElement);

    // 4. Lighting Setup (Dynamic Day/Night & Atmospheric Simulation)
    const ambientLight = new THREE.AmbientLight(0xfff5e6, 1.35);
    ambientLightRef.current = ambientLight;
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x2e6033, 0.75);
    hemiLightRef.current = hemiLight;
    scene.add(hemiLight);

    // Primary Celestial Sunlight
    const sunLight = new THREE.DirectionalLight(0xfffaed, 2.8);
    sunLight.position.set(65, 80, 50);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 250;
    const shadowBound = 75;
    sunLight.shadow.camera.left = -shadowBound;
    sunLight.shadow.camera.right = shadowBound;
    sunLight.shadow.camera.top = shadowBound;
    sunLight.shadow.camera.bottom = -shadowBound;
    sunLight.shadow.bias = -0.0005;
    sunLightRef.current = sunLight;
    scene.add(sunLight);

    // Secondary Lunar Light (Night Simulation)
    const moonLight = new THREE.DirectionalLight(0x93c5fd, 0.0);
    moonLight.position.set(-60, 50, -40);
    moonLight.castShadow = false;
    moonLightRef.current = moonLight;
    scene.add(moonLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.85);
    fillLight.position.set(-50, 40, -40);
    fillLightRef.current = fillLight;
    scene.add(fillLight);

    // Clear registry for dynamic lighting & raycasting
    architecturalWindowMaterialsRef.current = [];
    streetLightBulbsRef.current = [];
    carHeadlightsRef.current = [];
    interactiveMeshesRef.current = [];

    // ==========================================
    // PROCEDURAL TEXTURE GENERATORS
    // ==========================================
    const createBuildingFacadeTexture = (accentColor = '#d8c7a8') => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#eeddc4';
        ctx.fillRect(0, 0, 256, 256);

        ctx.fillStyle = accentColor;
        ctx.fillRect(0, 0, 256, 14);
        ctx.fillRect(0, 242, 256, 14);

        const winPositions = [28, 144];
        winPositions.forEach((wx) => {
          ctx.fillStyle = '#d4c2a3';
          ctx.fillRect(wx - 4, 30, 92, 190);

          ctx.fillStyle = '#1e293b';
          ctx.fillRect(wx, 34, 84, 182);

          const grad = ctx.createLinearGradient(wx, 34, wx + 84, 216);
          grad.addColorStop(0, '#1e3a5f');
          grad.addColorStop(0.5, '#0f172a');
          grad.addColorStop(1, '#2563eb');
          ctx.fillStyle = grad;
          ctx.fillRect(wx + 4, 38, 76, 174);

          ctx.fillStyle = '#334155';
          ctx.fillRect(wx + 40, 38, 4, 174);
          ctx.fillRect(wx + 4, 120, 76, 4);

          ctx.fillStyle = 'rgba(255,255,255,0.18)';
          ctx.beginPath();
          ctx.moveTo(wx + 4, 190);
          ctx.lineTo(wx + 70, 38);
          ctx.lineTo(wx + 80, 38);
          ctx.lineTo(wx + 14, 190);
          ctx.fill();
        });
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      return tex;
    };

    // Emissive Window Map for Photorealistic Night Room Illumination
    const createBuildingWindowEmissiveMap = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Concrete wall is black (zero emission)
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, 256, 256);

        const winPositions = [28, 144];
        winPositions.forEach((wx, i) => {
          // Warm glowing interior lighting
          const grad = ctx.createLinearGradient(wx + 4, 38, wx + 80, 212);
          grad.addColorStop(0, '#fff4cc');
          grad.addColorStop(0.4, '#ffdd80');
          grad.addColorStop(1, '#ffaa33');
          ctx.fillStyle = grad;
          ctx.fillRect(wx + 4, 38, 76, 174);

          // Window frame mullions block light
          ctx.fillStyle = '#000000';
          ctx.fillRect(wx + 40, 38, 4, 174);
          ctx.fillRect(wx + 4, 120, 76, 4);

          // Natural interior curtains & cozy partial room shades
          if (i % 2 === 0) {
            ctx.fillStyle = 'rgba(0,0,0,0.45)';
            ctx.fillRect(wx + 4, 38, 20, 174);
          }
        });
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      return tex;
    };

    const createGreenRoofTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(0, 0, 128, 128);
        ctx.fillStyle = '#22c55e';
        for (let i = 0; i < 200; i++) {
          ctx.fillRect(Math.random() * 128, Math.random() * 128, 3, 3);
        }
        ctx.fillStyle = '#16a34a';
        for (let i = 0; i < 150; i++) {
          ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
        }
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      return tex;
    };

    const createSolarPanelTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(0, 0, 128, 128);
        
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, 124, 124);

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1;
        for (let x = 16; x < 128; x += 16) {
          ctx.beginPath();
          ctx.moveTo(x, 4);
          ctx.lineTo(x, 124);
          ctx.stroke();
        }
        for (let y = 16; y < 128; y += 16) {
          ctx.beginPath();
          ctx.moveTo(4, y);
          ctx.lineTo(124, y);
          ctx.stroke();
        }
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      return tex;
    };

    const createTennisCourtTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#c2410c';
        ctx.fillRect(0, 0, 256, 256);

        ctx.fillStyle = '#15803d';
        ctx.fillRect(30, 20, 196, 216);

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;

        ctx.strokeRect(45, 30, 166, 196);
        ctx.strokeRect(58, 30, 140, 196);
        ctx.strokeRect(58, 75, 140, 106);
        ctx.beginPath();
        ctx.moveTo(128, 75);
        ctx.lineTo(128, 181);
        ctx.stroke();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(40, 128);
        ctx.lineTo(216, 128);
        ctx.stroke();
      }
      return new THREE.CanvasTexture(canvas);
    };

    // Shared Materials
    const bldgWallTex = createBuildingFacadeTexture();
    const bldgEmissiveTex = createBuildingWindowEmissiveMap();
    const greenRoofTex = createGreenRoofTexture();
    greenRoofTex.repeat.set(3, 3);
    const solarTex = createSolarPanelTexture();
    solarTex.repeat.set(2, 4);

    const greenRoofMat = new THREE.MeshStandardMaterial({ map: greenRoofTex, roughness: 0.85, metalness: 0.05 });
    const bldgTrimMat = new THREE.MeshStandardMaterial({ color: 0xeadbc8, roughness: 0.6, metalness: 0.1 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.8 });
    const solarPanelMat = new THREE.MeshPhysicalMaterial({ map: solarTex, roughness: 0.15, metalness: 0.8, clearcoat: 0.9 });

    // ==========================================
    // 5. MASTER SITE PLATFORM & RIVER CANAL
    // ==========================================
    const groundGroup = new THREE.Group();
    scene.add(groundGroup);

    // Main Lush Grass Terrain Platform (Y = -1.0)
    const groundGeo = new THREE.BoxGeometry(130, 2, 110);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x52b758, roughness: 0.9, metalness: 0.05 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.y = -1;
    ground.receiveShadow = true;
    groundGroup.add(ground);

    // Meandering River in Background / Top-Right (Y = 0.02)
    const riverGeo = new THREE.PlaneGeometry(140, 28);
    const riverMat = new THREE.MeshPhysicalMaterial({
      color: 0x18708c,
      emissive: 0x0d4757,
      emissiveIntensity: 0.4,
      roughness: 0.08,
      metalness: 0.2,
      transmission: 0.85,
      transparent: true,
      opacity: 0.92,
    });
    const river = new THREE.Mesh(riverGeo, riverMat);
    river.rotation.x = -Math.PI / 2;
    river.rotation.z = Math.PI / 6.5;
    river.position.set(24, 0.02, -46);
    river.receiveShadow = true;
    riverWaterRef.current = river;
    groundGroup.add(river);

    // Riverbank sand border (Y = 0.01)
    const riverBankGeo = new THREE.PlaneGeometry(144, 32);
    const riverBankMat = new THREE.MeshStandardMaterial({ color: 0x3d704b, roughness: 0.95 });
    const riverBank = new THREE.Mesh(riverBankGeo, riverBankMat);
    riverBank.rotation.x = -Math.PI / 2;
    riverBank.rotation.z = Math.PI / 6.5;
    riverBank.position.set(24, 0.01, -46);
    groundGroup.add(riverBank);

    // Front Highway Road (Y = 0.05)
    const frontRoadGeo = new THREE.PlaneGeometry(126, 12);
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const frontRoad = new THREE.Mesh(frontRoadGeo, roadMat);
    frontRoad.rotation.x = -Math.PI / 2;
    frontRoad.position.set(0, 0.05, 38);
    frontRoad.receiveShadow = true;
    groundGroup.add(frontRoad);

    // Highway Road Markings (Y = 0.07)
    for (let i = -55; i < 55; i += 6) {
      const dashGeo = new THREE.PlaneGeometry(3.5, 0.3);
      const dashMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const dash = new THREE.Mesh(dashGeo, dashMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(i, 0.07, 38);
      groundGroup.add(dash);
    }

    // Paved Sidewalk / Curb (Y = 0.15)
    const curbGeo = new THREE.BoxGeometry(126, 0.3, 3.5);
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xcfd8dc, roughness: 0.7 });
    const frontCurb = new THREE.Mesh(curbGeo, curbMat);
    frontCurb.position.set(0, 0.15, 30.5);
    groundGroup.add(frontCurb);

    // Internal Asphalt Driveways & Circular Roundabout (Y = 0.06)
    const internalRoadMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });

    const enterRoad = new THREE.Mesh(new THREE.PlaneGeometry(12, 28), internalRoadMat);
    enterRoad.rotation.x = -Math.PI / 2;
    enterRoad.position.set(-2, 0.06, 18);
    enterRoad.receiveShadow = true;
    groundGroup.add(enterRoad);

    const roundaboutRing = new THREE.Mesh(new THREE.RingGeometry(8, 20, 32), internalRoadMat);
    roundaboutRing.rotation.x = -Math.PI / 2;
    roundaboutRing.position.set(-2, 0.06, 2);
    roundaboutRing.receiveShadow = true;
    groundGroup.add(roundaboutRing);

    // Central Island inside Roundabout (Y = 0.22)
    const islandGeo = new THREE.CylinderGeometry(7.8, 7.8, 0.4, 32);
    const islandMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 });
    const island = new THREE.Mesh(islandGeo, islandMat);
    island.position.set(-2, 0.22, 2);
    groundGroup.add(island);

    // Driveway loops
    const driveLeft = new THREE.Mesh(new THREE.PlaneGeometry(10, 48), internalRoadMat);
    driveLeft.rotation.x = -Math.PI / 2;
    driveLeft.position.set(-16, 0.06, -8);
    groundGroup.add(driveLeft);

    const driveRight = new THREE.Mesh(new THREE.PlaneGeometry(10, 48), internalRoadMat);
    driveRight.rotation.x = -Math.PI / 2;
    driveRight.position.set(16, 0.06, -8);
    groundGroup.add(driveRight);

    const driveTop = new THREE.Mesh(new THREE.PlaneGeometry(42, 9), internalRoadMat);
    driveTop.rotation.x = -Math.PI / 2;
    driveTop.position.set(0, 0.06, -30);
    groundGroup.add(driveTop);

    // ==========================================
    // 6. RESIDENTIAL TOWERS: GLOBAL & FLAT-LEVEL ARCHITECTURE
    // ==========================================
    redAlertBlocksRef.current = [];
    globalTowerMeshesRef.current = [];
    flatLevelTowerGroupsRef.current = [];
    allFlatUnitMeshesRef.current = [];

    const towersConfig =
      societyId === 'skyline-residency'
        ? [
            { id: 'skr-bldg-z', buildingId: 'skr-bldg-z', name: 'Tower Zenith (46m)', x: -22, z: -14, width: 13, depth: 13, height: 46, floors: 16 },
            { id: 'skr-bldg-ap', buildingId: 'skr-bldg-ap', name: 'Tower Apex (50m)', x: 22, z: -14, width: 13, depth: 13, height: 50, floors: 18 },
            { id: 'skr-bldg-su', buildingId: 'skr-bldg-su', name: 'Tower Summit (42m)', x: -22, z: 18, width: 12, depth: 12, height: 42, floors: 14 },
            { id: 'skr-bldg-pn', buildingId: 'skr-bldg-pn', name: 'Tower Pinnacle (44m)', x: 22, z: 18, width: 13, depth: 13, height: 44, floors: 15 },
          ]
        : societyId === 'greenview-enclave'
        ? [
            { id: 'gve-bldg-a', buildingId: 'gve-bldg-a', name: 'Cedar Block A', x: -36, z: -26, width: 11, depth: 10, height: 11, floors: 4 },
            { id: 'gve-bldg-b', buildingId: 'gve-bldg-b', name: 'Pine Block B', x: -14, z: -34, width: 11, depth: 10, height: 11, floors: 4 },
            { id: 'gve-bldg-c', buildingId: 'gve-bldg-c', name: 'Oak Block C', x: 14, z: -34, width: 11, depth: 10, height: 11, floors: 4 },
            { id: 'gve-bldg-d', buildingId: 'gve-bldg-d', name: 'Maple Block D', x: 36, z: -26, width: 11, depth: 10, height: 11, floors: 4 },
            { id: 'gve-bldg-e', buildingId: 'gve-bldg-e', name: 'Elm Block E', x: -36, z: 14, width: 11, depth: 10, height: 11, floors: 4 },
            { id: 'gve-bldg-f', buildingId: 'gve-bldg-f', name: 'Birch Block F', x: -14, z: 22, width: 11, depth: 10, height: 11, floors: 4 },
            { id: 'gve-bldg-g', buildingId: 'gve-bldg-g', name: 'Willow Block G', x: 14, z: 22, width: 11, depth: 10, height: 11, floors: 4 },
            { id: 'gve-bldg-h', buildingId: 'gve-bldg-h', name: 'Aspen Block H', x: 36, z: 14, width: 11, depth: 10, height: 11, floors: 4 },
          ]
        : [
            { id: 'dt-bldg-a', buildingId: 'bldg-a', name: 'Tower A (Alpha)', x: -24, z: 4, width: 14, depth: 12, height: 22, floors: 8 },
            { id: 'dt-bldg-b', buildingId: 'bldg-b', name: 'Tower B (Beta)', x: -18, z: -22, width: 15, depth: 12, height: 22, floors: 8 },
            { id: 'dt-bldg-c', buildingId: 'bldg-c', name: 'Tower C (Gamma)', x: 24, z: 6, width: 15, depth: 13, height: 22, floors: 8 },
            { id: 'dt-bldg-d', buildingId: 'bldg-d', name: 'Tower D (Delta)', x: 30, z: -18, width: 14, depth: 12, height: 22, floors: 8 },
          ];

    towersConfig.forEach((cfg) => {
      const { width: w, depth: d, height: h, id, buildingId, name, x, z, floors: totalFloors = 8 } = cfg;

      // ----------------------------------------------------
      // A. GLOBAL VIEW TOWER MESH (Solid Architectural Stucco)
      // ----------------------------------------------------
      const globalTowerGroup = new THREE.Group();
      globalTowerGroup.position.set(x, 0, z);

      const texX = bldgWallTex.clone();
      texX.repeat.set(d * 0.25, h * 0.25);
      texX.needsUpdate = true;
      const emissiveX = bldgEmissiveTex.clone();
      emissiveX.repeat.set(d * 0.25, h * 0.25);
      emissiveX.needsUpdate = true;
      const matX = new THREE.MeshStandardMaterial({
        map: texX,
        emissiveMap: emissiveX,
        emissive: new THREE.Color(0xffbb44),
        emissiveIntensity: 0.0,
        roughness: 0.7,
        metalness: 0.15,
      });

      const texZ = bldgWallTex.clone();
      texZ.repeat.set(w * 0.25, h * 0.25);
      texZ.needsUpdate = true;
      const emissiveZ = bldgEmissiveTex.clone();
      emissiveZ.repeat.set(w * 0.25, h * 0.25);
      emissiveZ.needsUpdate = true;
      const matZ = new THREE.MeshStandardMaterial({
        map: texZ,
        emissiveMap: emissiveZ,
        emissive: new THREE.Color(0xffbb44),
        emissiveIntensity: 0.0,
        roughness: 0.7,
        metalness: 0.15,
      });

      architecturalWindowMaterialsRef.current.push(matX, matZ);

      const buildingMats = [matX, matX, bldgTrimMat, bldgTrimMat, matZ, matZ];

      const mainBlock = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), buildingMats);
      mainBlock.position.y = h / 2;
      mainBlock.castShadow = true;
      mainBlock.receiveShadow = true;
      mainBlock.userData = { id, buildingId, name, type: 'BUILDING' };
      globalTowerGroup.add(mainBlock);
      interactiveMeshesRef.current.push(mainBlock);

      // Base Podium Band
      const baseBand = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 2.5, d + 0.4), bldgTrimMat);
      baseBand.position.y = 1.25;
      baseBand.castShadow = true;
      baseBand.userData = { id, buildingId, name, type: 'BUILDING' };
      globalTowerGroup.add(baseBand);
      interactiveMeshesRef.current.push(baseBand);

      // Horizontal Cornices
      for (let fl = 1; fl < totalFloors; fl++) {
        const floorCornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.4, d + 0.3), bldgTrimMat);
        floorCornice.position.y = fl * (h / totalFloors);
        globalTowerGroup.add(floorCornice);
      }

      // Rooftop Parapet Wall
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 1.2, d + 0.4), bldgTrimMat);
      parapet.position.y = h + 0.6;
      parapet.castShadow = true;
      globalTowerGroup.add(parapet);

      // Green Rooftop Garden
      const roofLawn = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 0.2, d - 0.6), greenRoofMat);
      roofLawn.position.y = h + 0.2;
      roofLawn.receiveShadow = true;
      globalTowerGroup.add(roofLawn);

      // Elevator Penthouse
      const pentH = 3.2;
      const pentHouse = new THREE.Mesh(new THREE.BoxGeometry(3.5, pentH, 4), bldgTrimMat);
      pentHouse.position.set(-w / 4, h + pentH / 2, 0);
      pentHouse.castShadow = true;
      globalTowerGroup.add(pentHouse);

      // Cylindrical Rooftop Water Tank
      const tankRadius = 1.2, tankHeight = 2.4;
      const waterTank = new THREE.Mesh(
        new THREE.CylinderGeometry(tankRadius, tankRadius, tankHeight, 24),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.6 })
      );
      waterTank.position.set(w / 4, h + tankHeight / 2 + 0.4, -d / 4);
      waterTank.castShadow = true;
      globalTowerGroup.add(waterTank);

      // Rooftop Photovoltaic Solar Panels
      const panelGeo = new THREE.BoxGeometry(2.2, 0.1, 4.2);
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 2; col++) {
          const solarRack = new THREE.Mesh(panelGeo, solarPanelMat);
          solarRack.position.set(-w / 4 + col * 2.8, h + 1.2, d / 4 - row * 2.8);
          solarRack.rotation.x = Math.PI / 10;
          solarRack.castShadow = true;
          globalTowerGroup.add(solarRack);
        }
      }

      // Balconies & Railings
      for (let floor = 1; floor <= Math.min(totalFloors, 6); floor++) {
        const balcony = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.2, 1.2), bldgTrimMat);
        balcony.position.set(0, floor * (h / totalFloors), d / 2 + 0.6);
        balcony.castShadow = true;
        globalTowerGroup.add(balcony);

        const railing = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 0.05), darkMetalMat);
        railing.position.set(0, floor * (h / totalFloors) + 0.55, d / 2 + 1.15);
        globalTowerGroup.add(railing);
      }

      // Warning block for simulated leak in Tower A
      if (id === 'dt-bldg-a') {
        const warnBlock = new THREE.Mesh(
          new THREE.BoxGeometry(w + 0.8, 1.5, d + 0.8),
          new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xd97706, emissiveIntensity: 0.9, transparent: true, opacity: 0.6 })
        );
        warnBlock.position.y = 1.0;
        warnBlock.userData = { isAlert: true };
        globalTowerGroup.add(warnBlock);
        redAlertBlocksRef.current.push(warnBlock);
      }

      scene.add(globalTowerGroup);
      globalTowerMeshesRef.current.push(globalTowerGroup);

      // ----------------------------------------------------
      // B. FLAT-LEVEL VIEW TOWER GROUP (Exploded Floor Slabs & Interactive Unit Cubes)
      // ----------------------------------------------------
      const flatLevelGroup = new THREE.Group();
      flatLevelGroup.position.set(x, 0, z);
      flatLevelGroup.visible = false; // default hidden in GLOBAL mode

      const floorHeight = h / totalFloors;
      const buildingFlats = flatsRef.current.filter((f) => f.buildingId === buildingId);

      for (let fl = 1; fl <= totalFloors; fl++) {
        const floorY = (fl - 0.5) * floorHeight;

        // Structural Floor Slab
        const slab = new THREE.Mesh(
          new THREE.BoxGeometry(w + 0.6, 0.3, d + 0.6),
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.5 })
        );
        slab.position.y = fl * floorHeight;
        slab.castShadow = true;
        flatLevelGroup.add(slab);

        // Render interactive flat unit cubes per floor (East, West, North, South Bays)
        const unitsOnFloor = [
          { side: -1, unitSuffix: '01', xOffset: -w / 4, zOffset: d / 4, wUnit: w * 0.44, dUnit: d * 0.44 },
          { side: 1, unitSuffix: '02', xOffset: w / 4, zOffset: d / 4, wUnit: w * 0.44, dUnit: d * 0.44 },
          { side: -1, unitSuffix: '03', xOffset: -w / 4, zOffset: -d / 4, wUnit: w * 0.44, dUnit: d * 0.44 },
          { side: 1, unitSuffix: '04', xOffset: w / 4, zOffset: -d / 4, wUnit: w * 0.44, dUnit: d * 0.44 },
        ];

        unitsOnFloor.forEach((u) => {
          const expectedFlatNum = `${name.charAt(6)}-${fl}${u.unitSuffix}`;
          const altFlatNum = `${name.charAt(6)}${fl}${u.unitSuffix}`;
          // Find matching flat from data or create structured fallback
          let flatData = buildingFlats.find(
            (f) => f.floor === fl && (f.flatNumber === expectedFlatNum || f.flatNumber === altFlatNum || f.flatNumber.endsWith(`${fl}${u.unitSuffix}`))
          );

          if (!flatData) {
            flatData = {
              id: `flat-${buildingId}-${fl}${u.unitSuffix}`,
              buildingId,
              flatNumber: expectedFlatNum,
              floor: fl,
              ownerName: `Resident ${fl}${u.unitSuffix}`,
              residentName: `Resident ${fl}${u.unitSuffix}`,
              residentType: u.side === -1 ? 'OWNER' : 'TENANT',
              occupantsCount: 2 + ((fl + u.side) % 3),
              contactNumber: `+91 98${fl}23 ${u.unitSuffix}456`,
              waterUsageToday: 130 + fl * 15 + u.side * 20,
              powerUsageToday: 9.5 + fl * 1.2 + u.side * 1.5,
              outstandingDues: u.side === 1 && fl === 2 ? 3200 : 0,
              maintenanceStatus: u.side === 1 && fl === 2 ? 'DUE' : 'PAID',
            };
          }

          // Real-time synchronization with registered user profiles
          const synRes = getSynchronizedResidentForFlat(flatData.flatNumber);
          if (synRes) {
            flatData = {
              ...flatData,
              residentName: synRes.residentName,
              ownerName: synRes.ownerName,
              contactNumber: synRes.contactNumber,
            };
          }

          // Flat status color logic
          let baseColor = 0x10b981; // Normal Green
          let emissiveColor = 0x059669;
          let emissiveIntensity = 0.25;

          if (flatData.maintenanceStatus === 'OVERDUE' || (buildingId === 'bldg-a' && fl === 1 && u.unitSuffix === '01')) {
            baseColor = 0xef4444; // Alert Red
            emissiveColor = 0xb91c1c;
            emissiveIntensity = 0.6;
          } else if (flatData.maintenanceStatus === 'DUE') {
            baseColor = 0xf59e0b; // Warning Amber
            emissiveColor = 0xd97706;
            emissiveIntensity = 0.4;
          } else if (flatData.residentType === 'TENANT') {
            baseColor = 0x8b5cf6; // Purple Tenant
            emissiveColor = 0x6d28d9;
            emissiveIntensity = 0.3;
          }

          const flatMat = new THREE.MeshPhysicalMaterial({
            color: baseColor,
            emissive: emissiveColor,
            emissiveIntensity,
            roughness: 0.15,
            metalness: 0.3,
            transmission: 0.65,
            transparent: true,
            opacity: 0.85,
            clearcoat: 0.8,
          });

          const flatCube = new THREE.Mesh(new THREE.BoxGeometry(u.wUnit, floorHeight - 0.45, u.dUnit), flatMat);
          flatCube.position.set(u.xOffset, floorY, u.zOffset);
          flatCube.castShadow = true;
          flatCube.receiveShadow = true;

          // Wireframe boundary highlight
          const wireGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(u.wUnit + 0.05, floorHeight - 0.4, u.dUnit + 0.05));
          const wireMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, linewidth: 1 });
          const wire = new THREE.LineSegments(wireGeo, wireMat);
          flatCube.add(wire);

          // Attach rich metadata for Raycasting & Tooltips
          flatCube.userData = {
            id,
            buildingId,
            buildingName: name,
            type: 'FLAT_UNIT',
            flatData,
            originalEmissive: emissiveColor,
            originalIntensity: emissiveIntensity,
          };

          flatLevelGroup.add(flatCube);
          allFlatUnitMeshesRef.current.push(flatCube);
        });
      }

      // Roof for Flat-Level View
      const flatRoof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.8, d + 0.4), bldgTrimMat);
      flatRoof.position.y = h + 0.4;
      flatLevelGroup.add(flatRoof);

      scene.add(flatLevelGroup);
      flatLevelTowerGroupsRef.current.push(flatLevelGroup);
    });

    // ==========================================
    // 7. CENTRAL COMMUNITY CLUBHOUSE & AMENITIES
    // ==========================================
    if (!societyId || societyId === 'nexus-heights') {
      const clubhouseGroup = new THREE.Group();
    clubhouseGroup.position.set(-2, 0, 0);

    const clubW = 18, clubD = 14, clubH = 6;
    const glassFacadeMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      emissive: 0x1e3a8a,
      emissiveIntensity: 0.2,
      roughness: 0.1,
      metalness: 0.2,
      transmission: 0.8,
      transparent: true,
      opacity: 0.8,
    });
    const clubHall = new THREE.Mesh(new THREE.BoxGeometry(clubW, clubH, clubD), glassFacadeMat);
    clubHall.position.y = clubH / 2;
    clubHall.castShadow = true;
    clubHall.userData = { id: 'dt-amenity-clubhouse', name: 'Central Community Clubhouse', type: 'BUILDING' };
    clubhouseGroup.add(clubHall);
    interactiveMeshesRef.current.push(clubHall);

    // Arched Vault Roof
    const curveRadius = clubW * 0.75;
    const archedRoof = new THREE.Mesh(
      new THREE.CylinderGeometry(curveRadius, curveRadius, clubD + 2.5, 32, 1, false, Math.PI * 0.28, Math.PI * 0.44),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.7, side: THREE.DoubleSide })
    );
    archedRoof.rotation.z = Math.PI / 2;
    archedRoof.rotation.y = Math.PI / 2;
    archedRoof.position.set(0, clubH - 3.8, 0);
    archedRoof.castShadow = true;
    archedRoof.userData = { id: 'dt-amenity-clubhouse', name: 'Central Community Clubhouse', type: 'BUILDING' };
    clubhouseGroup.add(archedRoof);
    interactiveMeshesRef.current.push(archedRoof);

    scene.add(clubhouseGroup);

    // ==========================================
    // 8. SWIMMING POOL COMPLEX & CABANAS
    // ==========================================
    const poolGroup = new THREE.Group();
    poolGroup.position.set(6, 0, -4);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(16, 0.4, 18), new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.6 }));
    deck.position.y = 0.2;
    deck.receiveShadow = true;
    poolGroup.add(deck);

    const poolWater = new THREE.Mesh(
      new THREE.PlaneGeometry(9.6, 11.6),
      new THREE.MeshPhysicalMaterial({
        color: 0x06b6d4,
        emissive: 0x0891b2,
        emissiveIntensity: 0.5,
        roughness: 0.05,
        metalness: 0.1,
        transmission: 0.9,
        transparent: true,
        opacity: 0.85,
      })
    );
    poolWater.rotation.x = -Math.PI / 2;
    poolWater.position.set(0, 0.35, 0);
    poolWater.userData = { id: 'dt-amenity-pool', name: 'Infinity Pool & Sun Deck', type: 'WATER_TANK' };
    poolWaterRef.current = poolWater;
    poolGroup.add(poolWater);
    interactiveMeshesRef.current.push(poolWater);

    // Pool Pergolas
    for (let side of [-1, 1]) {
      const pergX = side * 6.5;
      for (let p of [-5, 0, 5]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.5, 0.2), darkMetalMat);
        post.position.set(pergX, 1.75, p);
        post.castShadow = true;
        poolGroup.add(post);
      }
      for (let sl = -5.5; sl <= 5.5; sl += 0.8) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 0.3), new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.7 }));
        slat.position.set(pergX, 3.5, sl);
        slat.castShadow = true;
        poolGroup.add(slat);
      }
    }

    scene.add(poolGroup);

    // ==========================================
    // 9. DUAL TENNIS & SPORTS COURTS
    // ==========================================
    const tennisGroup = new THREE.Group();
    tennisGroup.position.set(12, 0, -26);

    const tennisTex = createTennisCourtTexture();
    const court = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 18),
      new THREE.MeshStandardMaterial({ map: tennisTex, roughness: 0.75, metalness: 0.05 })
    );
    court.rotation.x = -Math.PI / 2;
    court.position.y = 0.08;
    court.receiveShadow = true;
    court.userData = { id: 'dt-amenity-tennis', name: 'Dual Tennis & Sports Courts', type: 'PARKING' };
    tennisGroup.add(court);
    interactiveMeshesRef.current.push(court);

    // Court perimeter wireframe
    const fence = new THREE.Mesh(
      new THREE.BoxGeometry(24.4, 2.8, 18.4),
      new THREE.MeshBasicMaterial({ color: 0x334155, wireframe: true })
    );
    fence.position.y = 1.4;
    tennisGroup.add(fence);

    scene.add(tennisGroup);

    // ==========================================
    // 10. SMART PARKING COMPLEX WITH SOLAR CANOPIES, EV HUBS & SENSOR BEACONS
    // ==========================================
    const parkingGroup = new THREE.Group();
    scene.add(parkingGroup);

    const carports = [
      { x: -14, z: 12, rotY: 0.2, bays: 4, zone: 'SURFACE_VISITOR' },
      { x: -8, z: -10, rotY: -0.1, bays: 5, zone: 'PODIUM_A' },
      { x: 12, z: 14, rotY: -0.2, bays: 4, zone: 'PODIUM_B' },
      { x: 14, z: -12, rotY: 0.15, bays: 4, zone: 'BASEMENT_B1' },
    ];

    const carColors = [0x0284c7, 0xe11d48, 0xffffff, 0x1e293b, 0x94a3b8, 0xca8a04];

    // Status Colors
    const statusColors = {
      AVAILABLE: 0x10b981, // Emerald Green
      OCCUPIED: 0x3b82f6,  // Blue
      RESERVED: 0xf59e0b,  // Amber
      MAINTENANCE: 0xef4444, // Red
    };

    let slotCounter = 0;
    const currentSlots = parkingSlots && parkingSlots.length > 0 ? parkingSlots : INITIAL_PARKING_SLOTS;

    carports.forEach((cp, cpIdx) => {
      const cpGroup = new THREE.Group();
      cpGroup.position.set(cp.x, 0, cp.z);
      cpGroup.rotation.y = cp.rotY;

      const canopyW = 4.8;
      const canopyLength = cp.bays * 3.2;

      // Solar Canopy Posts
      for (let b = 0; b <= cp.bays; b++) {
        const bz = -canopyLength / 2 + b * 3.2;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.8, 8), bldgTrimMat);
        post.position.set(-canopyW / 2, 1.9, bz);
        post.castShadow = true;
        cpGroup.add(post);
      }

      // Solar Canopy Roof
      const roof = new THREE.Mesh(new THREE.BoxGeometry(canopyW + 0.6, 0.1, canopyLength + 0.4), solarPanelMat);
      roof.position.set(0, 3.8, 0);
      roof.rotation.z = -Math.PI / 14;
      roof.castShadow = true;
      roof.userData = { id: `dt-solar-parking-${cpIdx}`, name: `Solar Canopy ${cp.zone}`, type: 'SOLAR_ARRAY' };
      cpGroup.add(roof);

      // Render Individual Smart Parking Bays
      for (let b = 0; b < cp.bays; b++) {
        const bz = -canopyLength / 2 + (b + 0.5) * 3.2;
        const slotData = currentSlots[slotCounter % currentSlots.length];
        slotCounter++;

        const isAvailable = slotData.status === 'AVAILABLE';
        const isOccupied = slotData.status === 'OCCUPIED';
        const isReserved = slotData.status === 'RESERVED';
        const isEv = slotData.type === 'EV_CHARGING';

        // 1. Ground Bay Marking Pad (Clickable Mesh)
        const bayMat = new THREE.MeshStandardMaterial({
          color: isAvailable ? 0x064e3b : isOccupied ? 0x1e293b : 0x451a03,
          roughness: 0.8,
        });
        const bayPad = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.04, 3.0), bayMat);
        bayPad.position.set(0, 0.02, bz);
        bayPad.receiveShadow = true;
        bayPad.userData = {
          type: 'PARKING_SLOT',
          slotData: slotData,
          id: slotData.id,
          name: `Parking Slot ${slotData.slotNumber}`,
        };
        cpGroup.add(bayPad);
        interactiveMeshesRef.current.push(bayPad);

        // 2. LED Status Beacon Light on Canopy Post / Ceiling
        const beaconColor = statusColors[slotData.status] || 0x10b981;
        const beaconMat = new THREE.MeshBasicMaterial({ color: beaconColor });
        const beaconLight = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), beaconMat);
        beaconLight.position.set(0, 3.4, bz);
        cpGroup.add(beaconLight);

        // 3. EV Charging Station Unit if EV slot
        if (isEv) {
          const chargerPole = new THREE.Mesh(
            new THREE.BoxGeometry(0.3, 1.4, 0.3),
            new THREE.MeshStandardMaterial({ color: 0x0891b2, metalness: 0.6, roughness: 0.3 })
          );
          chargerPole.position.set(-canopyW / 2 + 0.4, 0.7, bz);
          chargerPole.castShadow = true;
          chargerPole.userData = {
            type: 'PARKING_SLOT',
            slotData: slotData,
            id: slotData.id,
          };
          cpGroup.add(chargerPole);

          const chargerDisplay = new THREE.Mesh(
            new THREE.BoxGeometry(0.32, 0.3, 0.1),
            new THREE.MeshBasicMaterial({ color: 0x22d3ee })
          );
          chargerDisplay.position.set(-canopyW / 2 + 0.4, 1.1, bz + 0.12);
          cpGroup.add(chargerDisplay);
        }

        // 4. Parked Car Model if slot is Occupied
        if (isOccupied || isReserved) {
          const carMesh = new THREE.Group();
          const color = carColors[(cpIdx * 4 + b) % carColors.length];

          const body = new THREE.Mesh(
            new THREE.BoxGeometry(2.0, 0.7, 3.4),
            new THREE.MeshPhysicalMaterial({ color, roughness: 0.2, metalness: 0.8, clearcoat: 0.8 })
          );
          body.position.y = 0.55;
          body.castShadow = true;
          body.userData = {
            type: 'PARKING_SLOT',
            slotData: slotData,
            id: slotData.id,
          };
          carMesh.add(body);

          const cabin = new THREE.Mesh(
            new THREE.BoxGeometry(1.7, 0.6, 1.9),
            new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 })
          );
          cabin.position.set(0, 1.1, -0.2);
          carMesh.add(cabin);

          // Headlights
          const hlMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
          const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.05), hlMat);
          hl1.position.set(-0.65, 0.55, 1.7);
          const hl2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.05), hlMat);
          hl2.position.set(0.65, 0.55, 1.7);
          carMesh.add(hl1);
          carMesh.add(hl2);

          carMesh.position.set(0, 0, bz);
          carMesh.userData = {
            type: 'PARKING_SLOT',
            slotData: slotData,
            id: slotData.id,
          };
          cpGroup.add(carMesh);
        }
      }

      parkingGroup.add(cpGroup);
    });

    // ==========================================
    // 11. GRAND ENTRANCE PORTAL & DUAL BOOTHS
    // ==========================================
    const gateComplex = new THREE.Group();
    gateComplex.position.set(-2, 0, 26);

    const portalW = 16, portalH = 5.2;
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, portalH, 1.6), bldgTrimMat);
    p1.position.set(-portalW / 2, portalH / 2, 0);
    gateComplex.add(p1);

    const p2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, portalH, 1.6), bldgTrimMat);
    p2.position.set(portalW / 2, portalH / 2, 0);
    gateComplex.add(p2);

    const canopySpan = new THREE.Mesh(new THREE.BoxGeometry(portalW + 2, 0.3, 4.5), glassFacadeMat);
    canopySpan.position.set(0, portalH, 0);
    gateComplex.add(canopySpan);

    const booth1 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.2, 3.6), bldgTrimMat);
    booth1.position.set(-portalW / 2 - 2.8, 1.6, 0);
    booth1.userData = { id: 'dt-gate-01', name: 'Smart Main Entry Gate', type: 'SECURITY_GATE' };
    gateComplex.add(booth1);
    interactiveMeshesRef.current.push(booth1);

    const booth2 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.2, 3.6), bldgTrimMat);
    booth2.position.set(portalW / 2 + 2.8, 1.6, 0);
    booth2.userData = { id: 'dt-gate-01', name: 'Smart Main Entry Gate', type: 'SECURITY_GATE' };
    gateComplex.add(booth2);
    interactiveMeshesRef.current.push(booth2);

    // Servo boom barrier arms
    const armGeo = new THREE.CylinderGeometry(0.12, 0.12, 6.2, 8);
    const armMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.2 });

    const arm1 = new THREE.Mesh(armGeo, armMat);
    arm1.rotation.z = Math.PI / 2;
    arm1.position.set(-3.2, 1.8, 0);
    arm1.userData = { id: 'dt-gate-01', name: 'Smart Main Entry Gate' };
    gateArmRef.current = arm1;
    gateComplex.add(arm1);

    const arm2 = new THREE.Mesh(armGeo, armMat);
    arm2.rotation.z = Math.PI / 2;
    arm2.position.set(3.2, 1.8, 0);
    gateArm2Ref.current = arm2;
    gateComplex.add(arm2);

    scene.add(gateComplex);

    // ==========================================
    // 12. UTILITY HUB & SUBTERRANEAN RWH CUTAWAY
    // ==========================================
    const subGroup = new THREE.Group();
    subGroup.position.set(26, 0, 24);

    const shed = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.2, 4.5), bldgTrimMat);
    shed.position.y = 1.6;
    shed.userData = { id: 'dt-substation', name: 'Power & Inverter Hub', type: 'POWER_SUBSTATION' };
    subGroup.add(shed);
    interactiveMeshesRef.current.push(shed);
    scene.add(subGroup);

    const rwhGroup = new THREE.Group();
    rwhGroup.position.set(-32, 0, 22);

    const rwhTank = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 4.5, 7.2),
      new THREE.MeshPhysicalMaterial({ color: 0x0284c7, emissive: 0x0891b2, emissiveIntensity: 0.4, transparent: true, opacity: 0.65, transmission: 0.8 })
    );
    rwhTank.position.y = -3.2;
    rwhTank.userData = { id: 'dt-underground-rwh', name: 'Subterranean Rainwater Harvesting Tank', type: 'RAINWATER_HARVESTING' };
    rwhGroup.add(rwhTank);
    interactiveMeshesRef.current.push(rwhTank);

    const rwhWater = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 3.2, 6.8),
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0284c7, emissiveIntensity: 1.0, transparent: true, opacity: 0.85 })
    );
    rwhWater.position.y = -3.5;
    rwhWaterSurfaceRef.current = rwhWater;
    rwhGroup.add(rwhWater);

    scene.add(rwhGroup);
    } else if (societyId === 'skyline-residency') {
      // 1. High-Altitude Skybridge connecting Zenith (-22, -14) and Apex (22, -14) at Y = 28
      const bridgeGroup = new THREE.Group();
      bridgeGroup.position.set(0, 28, -14);

      const bridgeTube = new THREE.Mesh(
        new THREE.BoxGeometry(44, 3.8, 4.2),
        new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          roughness: 0.1,
          metalness: 0.3,
          transmission: 0.85,
          transparent: true,
          opacity: 0.75,
        })
      );
      bridgeTube.userData = { id: 'skr-skybridge', name: 'High-Altitude Skybridge Lounge (Floor 10)', type: 'BUILDING' };
      bridgeGroup.add(bridgeTube);
      interactiveMeshesRef.current.push(bridgeTube);

      const walk = new THREE.Mesh(new THREE.BoxGeometry(43.6, 0.2, 3.6), new THREE.MeshBasicMaterial({ color: 0x0284c7 }));
      walk.position.y = -1.6;
      bridgeGroup.add(walk);
      scene.add(bridgeGroup);

      // 2. Rooftop Helipad on Apex (x: 22, z: -14, y: 50.2)
      const helipadGroup = new THREE.Group();
      helipadGroup.position.set(22, 50.2, -14);

      const padBase = new THREE.Mesh(
        new THREE.CylinderGeometry(5.8, 5.8, 0.3, 32),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 })
      );
      padBase.userData = { id: 'skr-helipad', name: 'Rooftop Helipad Apex (FAA / DGCA Certified)', type: 'BUILDING' };
      helipadGroup.add(padBase);
      interactiveMeshesRef.current.push(padBase);

      const padRing = new THREE.Mesh(
        new THREE.RingGeometry(4.6, 5.0, 32),
        new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
      );
      padRing.rotation.x = -Math.PI / 2;
      padRing.position.y = 0.18;
      helipadGroup.add(padRing);

      // White 'H' on Helipad
      const hStem1 = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 3.2), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      hStem1.rotation.x = -Math.PI / 2;
      hStem1.position.set(-1.0, 0.2, 0);
      helipadGroup.add(hStem1);

      const hStem2 = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 3.2), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      hStem2.rotation.x = -Math.PI / 2;
      hStem2.position.set(1.0, 0.2, 0);
      helipadGroup.add(hStem2);

      const hBar = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      hBar.rotation.x = -Math.PI / 2;
      hBar.position.set(0, 0.2, 0);
      helipadGroup.add(hBar);

      // Green perimeter LED lights
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
        const led = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
        led.position.set(Math.cos(a) * 5.4, 0.22, Math.sin(a) * 5.4);
        helipadGroup.add(led);
      }
      scene.add(helipadGroup);

      // 3. Rooftop Infinity Skypool on Zenith (x: -22, z: -14, y: 46.2)
      const poolGroup = new THREE.Group();
      poolGroup.position.set(-22, 46.2, -14);
      const skypoolWater = new THREE.Mesh(
        new THREE.PlaneGeometry(10.5, 6.5),
        new THREE.MeshPhysicalMaterial({
          color: 0x06b6d4,
          emissive: 0x0891b2,
          emissiveIntensity: 0.6,
          roughness: 0.05,
          transmission: 0.8,
          transparent: true,
          opacity: 0.85,
        })
      );
      skypoolWater.rotation.x = -Math.PI / 2;
      skypoolWater.position.y = 0.1;
      poolGroup.add(skypoolWater);
      scene.add(poolGroup);

      // 4. Dense Rooftop Photovoltaic Solar Grid on Podium Deck (Y = 4.6)
      const solarGroup = new THREE.Group();
      solarGroup.position.set(0, 4.6, 2);

      const pvGeo = new THREE.PlaneGeometry(2.4, 1.4);
      const pvMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        emissive: 0x1e3a8a,
        emissiveIntensity: 0.4,
        roughness: 0.2,
        metalness: 0.9,
      });

      for (let px = -18; px <= 18; px += 3.2) {
        for (let pz = -16; pz <= 16; pz += 2.4) {
          if (Math.abs(px) < 14 || Math.abs(pz) > 6) {
            const panel = new THREE.Mesh(pvGeo, pvMat);
            panel.rotation.x = -Math.PI / 2.3;
            panel.position.set(px, 0.35, pz);
            solarGroup.add(panel);
          }
        }
      }
      solarGroup.userData = { id: 'skr-solar-podium', name: '280 kWp Podium Photovoltaic Array (Bi-Facial)', type: 'SOLAR_ARRAY' };
      scene.add(solarGroup);
      interactiveMeshesRef.current.push(solarGroup.children[0] || solarGroup);

      // 5. Central HVAC Magnetic Chiller Plant (x: 0, z: 30)
      const hvacGroup = new THREE.Group();
      hvacGroup.position.set(0, 0, 30);

      const hvacBuilding = new THREE.Mesh(
        new THREE.BoxGeometry(16, 4.0, 10),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.5 })
      );
      hvacBuilding.position.y = 2.0;
      hvacBuilding.userData = { id: 'skr-hvac-hub', name: 'Central Magnetic Chiller & HVAC Plant (Turbocor)', type: 'BUILDING' };
      hvacGroup.add(hvacBuilding);
      interactiveMeshesRef.current.push(hvacBuilding);

      // Chiller cylindrical cooling towers
      [-5, 0, 5].forEach((cx) => {
        const ct = new THREE.Mesh(
          new THREE.CylinderGeometry(1.6, 1.6, 2.4, 16),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.8 })
        );
        ct.position.set(cx, 5.2, 0);
        hvacGroup.add(ct);
      });

      scene.add(hvacGroup);

      // 6. Smart ANPR Multi-Deck Basement Ramp (x: 0, z: 38)
      const rampGroup = new THREE.Group();
      rampGroup.position.set(0, 0, 38);
      const rampGeo = new THREE.BoxGeometry(10, 0.4, 14);
      const rampMesh = new THREE.Mesh(rampGeo, new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 }));
      rampMesh.position.y = 0.2;
      rampMesh.userData = { id: 'skr-anpr-ramp', name: 'Smart ANPR Multi-Deck Basement Ramp', type: 'SECURITY_GATE' };
      rampGroup.add(rampMesh);
      interactiveMeshesRef.current.push(rampMesh);
      scene.add(rampGroup);

    } else if (societyId === 'greenview-enclave') {
      // 1. Central Rainwater Retention Bio-Lake (450,000L) at (0, -6)
      const lakeGroup = new THREE.Group();
      lakeGroup.position.set(0, 0, -6);

      const lakeBed = new THREE.Mesh(
        new THREE.CylinderGeometry(18, 16, 1.6, 32),
        new THREE.MeshStandardMaterial({ color: 0x134e4a, roughness: 0.9 })
      );
      lakeBed.position.y = -0.8;
      lakeGroup.add(lakeBed);

      const bioLakeWater = new THREE.Mesh(
        new THREE.CircleGeometry(17.6, 32),
        new THREE.MeshPhysicalMaterial({
          color: 0x059669,
          emissive: 0x047857,
          emissiveIntensity: 0.45,
          roughness: 0.1,
          metalness: 0.15,
          transmission: 0.75,
          transparent: true,
          opacity: 0.85,
        })
      );
      bioLakeWater.rotation.x = -Math.PI / 2;
      bioLakeWater.position.y = 0.08;
      bioLakeWater.userData = { id: 'gve-bio-lake', name: 'Rainwater Retention Bio-Lake (450,000L Organic Basin)', type: 'WATER_TANK' };
      lakeGroup.add(bioLakeWater);
      interactiveMeshesRef.current.push(bioLakeWater);
      poolWaterRef.current = bioLakeWater;

      // Lake Pebble Shoreline Border
      const shoreRing = new THREE.Mesh(
        new THREE.RingGeometry(17.6, 19.8, 32),
        new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.95 })
      );
      shoreRing.rotation.x = -Math.PI / 2;
      shoreRing.position.y = 0.09;
      lakeGroup.add(shoreRing);

      // Central Cascade Aeration Fountain
      const fNozzle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.6, 1.0, 1.5, 16),
        new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8 })
      );
      fNozzle.position.y = 0.75;
      lakeGroup.add(fNozzle);

      // Animated Water Spray Particles
      const particleCount = 60;
      const partGeo = new THREE.BufferGeometry();
      const partPos = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        partPos[i * 3] = (Math.random() - 0.5) * 2.5;
        partPos[i * 3 + 1] = Math.random() * 5.5;
        partPos[i * 3 + 2] = (Math.random() - 0.5) * 2.5;
      }
      partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
      const partMat = new THREE.PointsMaterial({ color: 0x6ee7b7, size: 0.25, transparent: true, opacity: 0.85 });
      const fParticles = new THREE.Points(partGeo, partMat);
      fountainParticlesRef.current = fParticles;
      lakeGroup.add(fParticles);
      scene.add(lakeGroup);

      // 2. Community Agro-Plots & ESP32 Smart Drip Hub (x: 18, z: -6)
      const agroGroup = new THREE.Group();
      agroGroup.position.set(18, 0, -6);

      [-3.5, 3.5].forEach((ax) => {
        [-3.5, 3.5].forEach((az) => {
          const bed = new THREE.Mesh(
            new THREE.BoxGeometry(4.8, 0.7, 4.8),
            new THREE.MeshStandardMaterial({ color: 0x3f2e1a, roughness: 0.95 })
          );
          bed.position.set(ax, 0.35, az);
          bed.userData = { id: 'gve-agro-plots', name: 'Community Organic Agro-Plots & ESP32 Smart Drip Hub', type: 'BUILDING' };
          agroGroup.add(bed);
          interactiveMeshesRef.current.push(bed);

          // Vegetable rows (green shrubs)
          for (let r = -1.6; r <= 1.6; r += 0.8) {
            const cropRow = new THREE.Mesh(
              new THREE.BoxGeometry(4.2, 0.3, 0.35),
              new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 })
            );
            cropRow.position.set(ax, 0.8, az + r);
            agroGroup.add(cropRow);
          }
        });
      });
      scene.add(agroGroup);

      // 3. Geodesic Greenhouse Bio-Domes (x: -18, z: -6 and x: -18, z: 8)
      [-6, 8].forEach((dz, idx) => {
        const domeGroup = new THREE.Group();
        domeGroup.position.set(-18, 0, dz);

        const domeMesh = new THREE.Mesh(
          new THREE.SphereGeometry(4.8, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
          new THREE.MeshPhysicalMaterial({
            color: 0xa7f3d0,
            roughness: 0.1,
            metalness: 0.1,
            transmission: 0.8,
            transparent: true,
            opacity: 0.7,
            wireframe: false,
          })
        );
        domeMesh.userData = { id: 'gve-biodome-a', name: `Geodesic Bio-Dome ${idx === 0 ? 'Alpha' : 'Beta'} (Hydroponics)`, type: 'BUILDING' };
        domeGroup.add(domeMesh);
        interactiveMeshesRef.current.push(domeMesh);

        // Wireframe strut overlay
        const wireDome = new THREE.Mesh(
          new THREE.SphereGeometry(4.82, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
          new THREE.MeshBasicMaterial({ color: 0x059669, wireframe: true })
        );
        domeGroup.add(wireDome);
        scene.add(domeGroup);
      });

      // 4. Kinetic Renewable Wind Turbines (3 masts with rotating props)
      [[-34, -36], [0, -40], [34, -36]].forEach(([wx, wz], widx) => {
        const wtGroup = new THREE.Group();
        wtGroup.position.set(wx, 0, wz);

        const mast = new THREE.Mesh(
          new THREE.CylinderGeometry(0.3, 0.6, 18, 12),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.8, roughness: 0.2 })
        );
        mast.position.y = 9;
        wtGroup.add(mast);

        const nacelle = new THREE.Mesh(
          new THREE.BoxGeometry(1.2, 0.9, 2.2),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.8 })
        );
        nacelle.position.set(0, 18, 0);
        wtGroup.add(nacelle);

        // Rotor Hub and 3 Blades
        const rotorGroup = new THREE.Group();
        rotorGroup.position.set(0, 18, 1.2);

        for (let b = 0; b < 3; b++) {
          const blade = new THREE.Mesh(
            new THREE.ConeGeometry(0.35, 7.5, 4),
            new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
          );
          blade.position.y = 3.75;
          const bladeHolder = new THREE.Group();
          bladeHolder.rotation.z = (b * Math.PI * 2) / 3;
          bladeHolder.add(blade);
          rotorGroup.add(bladeHolder);
        }

        rotorGroup.userData = { id: 'gve-wind-turbines', name: `Micro-Grid Kinetic Wind Turbine #${widx + 1}`, type: 'SOLAR_ARRAY' };
        wtGroup.add(rotorGroup);
        windTurbinePropsRef.current.push(rotorGroup);
        interactiveMeshesRef.current.push(rotorGroup);

        scene.add(wtGroup);
      });

      // 5. Bamboo Archway Entrance Gate (x: 0, z: 36)
      const gateGroup = new THREE.Group();
      gateGroup.position.set(0, 0, 36);

      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(5.5, 0.4, 8, 16, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.9 })
      );
      arch.position.y = 0;
      gateGroup.add(arch);

      const gBooth = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 3.2, 3.2),
        new THREE.MeshStandardMaterial({ color: 0x5c3818, roughness: 0.9 })
      );
      gBooth.position.set(-4.5, 1.6, 0);
      gBooth.userData = { id: 'gve-bamboo-gate', name: 'Bamboo Archway Portal & Solar ANPR Turnstiles', type: 'SECURITY_GATE' };
      gateGroup.add(gBooth);
      interactiveMeshesRef.current.push(gBooth);
      scene.add(gateGroup);
    }

    // ==========================================
    // 13. LANDSCAPING TREES (150+ varied trees)
    // ==========================================
    const treesGroup = new THREE.Group();
    scene.add(treesGroup);

    const createArchitecturalTree = (x: number, z: number, scale = 1.0, isPalm = false) => {
      const tGroup = new THREE.Group();
      tGroup.position.set(x, 0, z);

      if (isPalm) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * scale, 0.2 * scale, 4.5 * scale, 8), new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 }));
        trunk.position.y = (4.5 * scale) / 2;
        tGroup.add(trunk);

        for (let f = 0; f < 6; f++) {
          const frond = new THREE.Mesh(new THREE.ConeGeometry(1.6 * scale, 0.4, 4), new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 }));
          frond.position.set(0, 4.4 * scale, 0);
          frond.rotation.z = Math.PI / 3;
          frond.rotation.y = (f * Math.PI) / 3;
          tGroup.add(frond);
        }
      } else {
        const trunkHeight = 1.5 * scale;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * scale, 0.4 * scale, trunkHeight, 8), new THREE.MeshStandardMaterial({ color: 0x5c3818, roughness: 0.95 }));
        trunk.position.y = trunkHeight / 2;
        trunk.castShadow = true;
        tGroup.add(trunk);

        const greens = [0x15803d, 0x16a34a, 0x14532d, 0x22c55e];
        const color = greens[Math.floor(Math.random() * greens.length)];
        const crownMat = new THREE.MeshStandardMaterial({ color, roughness: 0.8 });

        const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.8 * scale, 1), crownMat);
        crown1.position.y = trunkHeight + 1.2 * scale;
        crown1.castShadow = true;
        tGroup.add(crown1);
      }

      return tGroup;
    };

    [[-8, 4, 1.1], [4, 4, 1.2], [-2, 6, 1.0], [14, -2, 1.2], [3, -12, 1.1], [-10, -4, 1.0]].forEach(([px, pz, pScale]) => {
      treesGroup.add(createArchitecturalTree(px, pz, pScale, true));
    });

    for (let i = 0; i < 150; i++) {
      const rx = (Math.random() - 0.5) * 120;
      const rz = (Math.random() - 0.5) * 100;

      const inCenter = Math.abs(rx) < 26 && Math.abs(rz) < 22;
      const inFrontRoad = rz > 24;
      const inBldgA = Math.abs(rx - -24) < 9 && Math.abs(rz - 4) < 9;
      const inBldgB = Math.abs(rx - -18) < 9 && Math.abs(rz - -22) < 9;
      const inBldgC = Math.abs(rx - 24) < 9 && Math.abs(rz - 6) < 9;
      const inBldgD = Math.abs(rx - 30) < 9 && Math.abs(rz - -18) < 9;
      const inTennis = Math.abs(rx - 12) < 14 && Math.abs(rz - -26) < 11;

      if (!inCenter && !inFrontRoad && !inBldgA && !inBldgB && !inBldgC && !inBldgD && !inTennis) {
        const scale = 0.8 + Math.random() * 0.9;
        treesGroup.add(createArchitecturalTree(rx, rz, scale, false));
      }
    }

    // ==========================================
    // 13B. SMART STREET LIGHTS NETWORK (Ambient Night Illumination)
    // ==========================================
    const streetLightGroup = new THREE.Group();
    scene.add(streetLightGroup);

    const lampPositions = [
      [-16, 20], [14, 20], [-2, 10], [-16, 2], [14, 2],
      [-16, -16], [14, -16], [-2, -28], [24, -26], [-28, 14],
      [-38, 36], [-18, 36], [2, 36], [22, 36], [42, 36]
    ];

    lampPositions.forEach(([lx, lz]) => {
      const lamp = new THREE.Group();
      lamp.position.set(lx, 0, lz);

      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.16, 4.5, 8),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.3 })
      );
      pole.position.y = 2.25;
      pole.castShadow = true;
      lamp.add(pole);

      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.12, 0.9),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8 })
      );
      arm.position.set(0, 4.4, 0.4);
      lamp.add(arm);

      const fixture = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.1, 0.4),
        new THREE.MeshStandardMaterial({ color: 0x0f172a })
      );
      fixture.position.set(0, 4.35, 0.8);
      lamp.add(fixture);

      // Glowing Street Lamp Bulb
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 8),
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: new THREE.Color(0xffaa22),
          emissiveIntensity: 0.0,
          roughness: 0.2
        })
      );
      bulb.position.set(0, 4.25, 0.8);
      lamp.add(bulb);
      streetLightBulbsRef.current.push(bulb);

      streetLightGroup.add(lamp);
    });

    // ==========================================
    // 14. DYNAMIC HIGHWAY VEHICLES & PEDESTRIANS
    // ==========================================
    const movingGroup = new THREE.Group();
    scene.add(movingGroup);

    const vehicleColors = [0x0284c7, 0xe11d48, 0xffffff, 0x1e293b, 0x94a3b8, 0xca8a04];
    const highwayCars: { mesh: THREE.Group; speed: number; startX: number; endX: number; z: number }[] = [];
    for (let c = 0; c < 4; c++) {
      const cGroup = new THREE.Group();
      const color = vehicleColors[c % vehicleColors.length];
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 0.7, 3.8),
        new THREE.MeshPhysicalMaterial({ color, roughness: 0.2, metalness: 0.8 })
      );
      body.position.y = 0.55;
      cGroup.add(body);

      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.6, 2.0), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
      cabin.position.set(0, 1.1, -0.2);
      cGroup.add(cabin);

      // Headlights on highway cars
      const hlMat1 = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: new THREE.Color(0xfff5cc),
        emissiveIntensity: 0.0,
      });
      const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.05), hlMat1);
      hl1.position.set(-0.65, 0.55, 1.9);
      const hl2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.05), hlMat1);
      hl2.position.set(0.65, 0.55, 1.9);
      cGroup.add(hl1);
      cGroup.add(hl2);
      carHeadlightsRef.current.push(hl1, hl2);

      const laneZ = c % 2 === 0 ? 35.5 : 40.5;
      const speed = (c % 2 === 0 ? 0.22 : -0.22) * (0.8 + Math.random() * 0.4);
      cGroup.rotation.y = c % 2 === 0 ? -Math.PI / 2 : Math.PI / 2;
      cGroup.position.set((Math.random() - 0.5) * 100, 0, laneZ);
      movingGroup.add(cGroup);

      highwayCars.push({ mesh: cGroup, speed, startX: -60, endX: 60, z: laneZ });
    }
    highwayCarsRef.current = highwayCars;

    const pedestrians: { mesh: THREE.Group; x: number; z: number; speedX: number; speedZ: number; minX: number; maxX: number; minZ: number; maxZ: number }[] = [];
    for (let p = 0; p < 12; p++) {
      const pGroup = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.8, 8), new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.8 }));
      body.position.y = 0.4;
      pGroup.add(body);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshStandardMaterial({ color: 0xfde047 }));
      head.position.y = 0.95;
      pGroup.add(head);

      const x = -8 + Math.random() * 16;
      const z = -6 + Math.random() * 16;
      pGroup.position.set(x, 0, z);
      movingGroup.add(pGroup);

      pedestrians.push({ mesh: pGroup, x, z, speedX: (Math.random() - 0.5) * 0.03, speedZ: (Math.random() - 0.5) * 0.03, minX: -16, maxX: 16, minZ: -14, maxZ: 14 });
    }
    pedestriansRef.current = pedestrians;

    // ==========================================
    // 15. ORBIT CONTROLS, HOVER TOOLTIPS & RAYCASTING
    // ==========================================
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const domElem = renderer.domElement;

    let controls: OrbitControls | null = null;
    try {
      controls = new OrbitControls(camera, domElem);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.maxPolarAngle = Math.PI / 2 - 0.04;
      controls.minDistance = 15;
      controls.maxDistance = 160;
      controls.target.set(2, 2, 2);
    } catch (err) {
      console.warn('OrbitControls initialisation note:', err);
    }
    controlsRef.current = controls;

    // Optimized Pointer move with RAF throttling to eliminate frame stutters
    let pointerMoveRaf: number | null = null;

    const handleRaycastHover = (clientX: number, clientY: number) => {
      const rect = domElem.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);

      // Raycast ONLY against tracked interactive objects instead of entire scene tree
      const targetMeshes =
        inspectionModeRef.current === 'FLAT_LEVEL'
          ? allFlatUnitMeshesRef.current
          : interactiveMeshesRef.current;

      const intersects = raycaster.intersectObjects(targetMeshes, true);

      let foundFlat: Flat | null = null;
      let foundBuildingName = '';
      let foundBuildingId = '';
      let hitMesh: THREE.Mesh | null = null;

      for (const hit of intersects) {
        let curr: THREE.Object3D | null = hit.object;
        while (curr && curr !== scene) {
          if (curr.userData && curr.userData.type === 'FLAT_UNIT' && curr.userData.flatData) {
            foundFlat = curr.userData.flatData;
            foundBuildingName = curr.userData.buildingName;
            foundBuildingId = curr.userData.buildingId;
            hitMesh = curr as THREE.Mesh;
            break;
          } else if (curr.userData && curr.userData.type === 'BUILDING' && curr.userData.buildingId) {
            // In Global View, find representative flat for hovered floor tier
            const bId = curr.userData.buildingId;
            const bFlats = flatsRef.current.filter((f) => f.buildingId === bId);
            if (bFlats.length > 0) {
              const relY = Math.max(0, Math.min(1, (hit.point.y - 0) / 18));
              const fl = Math.min(5, Math.max(1, Math.ceil(relY * 5)));
              foundFlat = bFlats.find((f) => f.floor === fl) || bFlats[0];
              foundBuildingName = curr.userData.name || 'Residential Tower';
              foundBuildingId = bId;
              hitMesh = curr as THREE.Mesh;
              break;
            }
          }
          curr = curr.parent;
        }
        if (foundFlat) break;
      }

      // Handle Emissive Highlights on Hovered Mesh
      if (hitMesh !== hoveredMeshRef.current) {
        if (hoveredMeshRef.current && hoveredMeshRef.current.material instanceof THREE.MeshPhysicalMaterial) {
          hoveredMeshRef.current.material.emissiveIntensity = hoveredMeshRef.current.userData.originalIntensity || 0.25;
        }
        if (hitMesh && hitMesh.material instanceof THREE.MeshPhysicalMaterial) {
          hitMesh.material.emissiveIntensity = 0.85;
        }
        hoveredMeshRef.current = hitMesh;
      }

      if (foundFlat) {
        if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);

        // Synchronize resident profile name
        const syncResident = getSynchronizedResidentForFlat(foundFlat.flatNumber);
        if (syncResident) {
          foundFlat = {
            ...foundFlat,
            residentName: syncResident.residentName,
            ownerName: syncResident.ownerName,
            contactNumber: syncResident.contactNumber,
          };
        }

        const powerRate = Math.round((foundFlat.powerUsageToday / 12) * 10) / 10;
        setHoveredFlat({
          flat: foundFlat,
          buildingName: foundBuildingName,
          buildingId: foundBuildingId,
          screenX: clientX - rect.left,
          screenY: clientY - rect.top,
          livePowerRateKw: Math.max(0.8, powerRate),
        });

        // Automatically hide tooltip if idle for 4.5 seconds
        hoverTimeoutRef.current = setTimeout(() => {
          setHoveredFlat(null);
        }, 4500);
      } else {
        // Debounced smooth exit when moving off model
        if (!hoverTimeoutRef.current) {
          hoverTimeoutRef.current = setTimeout(() => {
            setHoveredFlat(null);
            hoverTimeoutRef.current = null;
          }, 180);
        }
      }
    };

    const onPointerMove = (e: MouseEvent) => {
      if (pointerMoveRaf) cancelAnimationFrame(pointerMoveRaf);
      const cx = e.clientX;
      const cy = e.clientY;
      pointerMoveRaf = requestAnimationFrame(() => {
        handleRaycastHover(cx, cy);
        pointerMoveRaf = null;
      });
    };

    // Distinguish clean click from camera orbit drag
    let clickStartX = 0;
    let clickStartY = 0;
    let clickStartTime = 0;

    const onPointerDown = (e: MouseEvent) => {
      clickStartX = e.clientX;
      clickStartY = e.clientY;
      clickStartTime = performance.now();
    };

    const onPointerUp = (e: MouseEvent) => {
      const dist = Math.hypot(e.clientX - clickStartX, e.clientY - clickStartY);
      const elapsed = performance.now() - clickStartTime;

      // Only process as click if pointer did not drag and was released quickly
      if (dist < 6 && elapsed < 350) {
        const rect = domElem.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);

        const targetMeshes =
          inspectionModeRef.current === 'FLAT_LEVEL'
            ? allFlatUnitMeshesRef.current
            : interactiveMeshesRef.current;

        const intersects = raycaster.intersectObjects(targetMeshes, true);

        for (const hit of intersects) {
          let curr: THREE.Object3D | null = hit.object;
          while (curr && curr !== scene) {
            // Clicked a specific 3D Flat Unit
            if (curr.userData && curr.userData.type === 'FLAT_UNIT' && curr.userData.flatData) {
              let flat: Flat = curr.userData.flatData;
              const syncResident = getSynchronizedResidentForFlat(flat.flatNumber);
              if (syncResident) {
                flat = {
                  ...flat,
                  residentName: syncResident.residentName,
                  ownerName: syncResident.ownerName,
                  contactNumber: syncResident.contactNumber,
                };
              }
              setSelectedFlat(flat);

              const parentBuildingObj = objectsRef.current.find(
                (o) => o.buildingId === flat.buildingId || o.id === curr!.userData.id
              );
              if (parentBuildingObj) {
                onSelectObjectRef.current(parentBuildingObj);
              }
              return;
            }

            // Clicked a 3D Smart Parking Slot
            if (curr.userData && curr.userData.type === 'PARKING_SLOT' && curr.userData.slotData) {
              const pSlot: ParkingSlot = curr.userData.slotData;
              setActiveParkingSlot(pSlot);
              if (onSelectParkingSlot) {
                onSelectParkingSlot(pSlot);
              }
              return;
            }

            // Clicked a whole building or amenity node
            if (curr.userData && curr.userData.id) {
              const match = objectsRef.current.find((o) => o.id === curr!.userData.id);
              if (match) {
                onSelectObjectRef.current(match);
                return;
              }
            }
            curr = curr.parent;
          }
        }
      }
    };

    const onPointerLeave = () => {
      setHoveredFlat(null);
      if (hoveredMeshRef.current && hoveredMeshRef.current.material instanceof THREE.MeshPhysicalMaterial) {
        hoveredMeshRef.current.material.emissiveIntensity = hoveredMeshRef.current.userData.originalIntensity || 0.25;
      }
      hoveredMeshRef.current = null;
    };

    domElem.addEventListener('pointermove', onPointerMove);
    domElem.addEventListener('pointerdown', onPointerDown);
    domElem.addEventListener('pointerup', onPointerUp);
    domElem.addEventListener('pointerleave', onPointerLeave);

    // ==========================================
    // 16. HIGH-PERFORMANCE ANIMATION LOOP & DYNAMIC LIGHTING ENGINE
    // ==========================================
    let animId: number;
    let frameCount = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      frameCount++;

      if (controlsRef.current) {
        controlsRef.current.autoRotate = isRotatingRef.current;
        controlsRef.current.autoRotateSpeed = orbitSpeedRef.current * 1000;
        controlsRef.current.update();
      }

      // ----------------------------------------------------
      // Dynamic Day/Night & Ambient Lighting Simulation
      // ----------------------------------------------------
      if (isTimeAutoCycleRef.current) {
        // Advance clock smoothly: 24-hour cycle
        timeOfDayRef.current = (timeOfDayRef.current + 0.007 * autoCycleSpeedRef.current) % 24;
      }
      const t = timeOfDayRef.current; // 0.0 to 24.0

      // Solar & Lunar Celestial Calculations
      const isDay = t >= 5.5 && t <= 19.0;
      const isGoldenHour = (t >= 5.5 && t <= 7.5) || (t >= 17.0 && t <= 19.0);
      const isNight = t < 5.5 || t > 19.0;

      // Sun Angle: Sunrise (6.0) -> Noon (12.0) -> Sunset (18.0)
      const sunRad = ((t - 6.0) / 12.0) * Math.PI;
      const sunElevation = Math.max(-0.2, Math.sin(sunRad));
      const sunAzimuth = Math.cos(sunRad);

      if (sunLightRef.current) {
        if (isDay) {
          const sunY = Math.max(8, sunElevation * 90);
          const sunX = sunAzimuth * 85;
          const sunZ = 45 + Math.sin(sunRad * 0.5) * 25;
          sunLightRef.current.position.set(sunX, sunY, sunZ);

          if (isGoldenHour) {
            // Golden Sunset/Sunrise glow
            sunLightRef.current.intensity = Math.max(0.8, sunElevation * 3.2);
            sunLightRef.current.color.setHex(0xfba25b); // Warm rich amber
          } else {
            // Crisp midday sunlight
            sunLightRef.current.intensity = Math.max(1.2, sunElevation * 2.9);
            sunLightRef.current.color.setHex(0xfffaed);
          }
          sunLightRef.current.castShadow = true;
        } else {
          // Sun below horizon
          sunLightRef.current.intensity = 0.0;
          sunLightRef.current.castShadow = false;
        }
      }

      // Moon Light Calculation
      if (moonLightRef.current) {
        if (isNight) {
          const moonAngle = ((t >= 18 ? t - 18 : t + 6) / 12) * Math.PI;
          const moonElevation = Math.max(0.1, Math.sin(moonAngle));
          moonLightRef.current.intensity = moonElevation * 0.85;
          moonLightRef.current.position.set(-60 * Math.cos(moonAngle), 55 * moonElevation, -40);
          moonLightRef.current.color.setHex(0xa5b4fc);
        } else {
          moonLightRef.current.intensity = 0.0;
        }
      }

      // Ambient and Sky colors based on time
      if (ambientLightRef.current && hemiLightRef.current && sceneRef.current) {
        const nightFactor = isNight ? 1.0 : isGoldenHour ? 0.35 : 0.0;

        if (isNight) {
          ambientLightRef.current.intensity = 0.35;
          ambientLightRef.current.color.setHex(0x1e293b);
          hemiLightRef.current.intensity = 0.35;
          hemiLightRef.current.color.setHex(0x38bdf8);
          hemiLightRef.current.groundColor.setHex(0x0f172a);
          sceneRef.current.background = new THREE.Color(0x070e1b); // Deep obsidian night sky
          sceneRef.current.fog = new THREE.FogExp2(0x0a1426, 0.005);
        } else if (isGoldenHour) {
          ambientLightRef.current.intensity = 0.9;
          ambientLightRef.current.color.setHex(0xfed7aa);
          hemiLightRef.current.intensity = 0.75;
          hemiLightRef.current.color.setHex(0xfdba74);
          hemiLightRef.current.groundColor.setHex(0x78350f);
          sceneRef.current.background = new THREE.Color(0xfba58c); // Soft apricot horizon
          sceneRef.current.fog = new THREE.FogExp2(0xfdc3a6, 0.004);
        } else {
          // Midday Clear Sunlight
          ambientLightRef.current.intensity = 1.35;
          ambientLightRef.current.color.setHex(0xfff5e6);
          hemiLightRef.current.intensity = 0.75;
          hemiLightRef.current.color.setHex(0xbae6fd);
          hemiLightRef.current.groundColor.setHex(0x2e6033);
          sceneRef.current.background = new THREE.Color(0x9bd4f5); // Warm sky blue
          sceneRef.current.fog = new THREE.FogExp2(0xbfe3f7, 0.0045);
        }

        // Night Ambient Glow: Building Windows, Streetlamps & Vehicle Headlights
        const glowEnabled = ambientGlowModeRef.current;
        const windowGlowIntensity = glowEnabled ? (isNight ? 1.4 : isGoldenHour ? 0.7 : 0.0) : 0.0;
        const lampGlowIntensity = glowEnabled ? (isNight ? 2.5 : isGoldenHour ? 1.2 : 0.0) : 0.0;

        architecturalWindowMaterialsRef.current.forEach((mat) => {
          mat.emissiveIntensity = windowGlowIntensity;
        });

        streetLightBulbsRef.current.forEach((bulb) => {
          if (bulb.material instanceof THREE.MeshStandardMaterial) {
            bulb.material.emissiveIntensity = lampGlowIntensity;
          }
        });

        carHeadlightsRef.current.forEach((hl) => {
          if (hl.material instanceof THREE.MeshStandardMaterial) {
            hl.material.emissiveIntensity = glowEnabled && isNight ? 2.2 : isGoldenHour ? 1.0 : 0.0;
          }
        });
      }

      // Animate Servo Barrier Gate
      if (gateArmRef.current && gateArm2Ref.current) {
        const targetRot = gateOpenRef.current ? -Math.PI / 3 : Math.PI / 2;
        gateArmRef.current.rotation.z = THREE.MathUtils.lerp(gateArmRef.current.rotation.z, targetRot, 0.1);
        gateArm2Ref.current.rotation.z = THREE.MathUtils.lerp(gateArm2Ref.current.rotation.z, gateOpenRef.current ? Math.PI / 3 : -Math.PI / 2, 0.1);
      }

      // Water animations
      if (riverWaterRef.current) {
        riverWaterRef.current.position.y = 0.02 + Math.sin(Date.now() * 0.002) * 0.01;
      }
      if (poolWaterRef.current) {
        poolWaterRef.current.position.y = 0.35 + Math.sin(Date.now() * 0.003) * 0.01;
      }
      if (rwhWaterSurfaceRef.current) {
        rwhWaterSurfaceRef.current.position.y = -3.5 + Math.sin(Date.now() * 0.002) * 0.04;
      }

      // Alert Warning Blocks
      redAlertBlocksRef.current.forEach((block) => {
        if (block.material instanceof THREE.MeshStandardMaterial) {
          block.material.emissiveIntensity = 0.7 + Math.sin(Date.now() * 0.008) * 0.6;
        }
      });

      // Cars
      highwayCarsRef.current.forEach((c) => {
        c.mesh.position.x += c.speed;
        if (c.speed > 0 && c.mesh.position.x > c.endX) {
          c.mesh.position.x = c.startX;
        } else if (c.speed < 0 && c.mesh.position.x < c.startX) {
          c.mesh.position.x = c.endX;
        }
      });

      // Pedestrians
      pedestriansRef.current.forEach((p) => {
        p.x += p.speedX;
        p.z += p.speedZ;
        if (p.x < p.minX || p.x > p.maxX) p.speedX *= -1;
        if (p.z < p.minZ || p.z > p.maxZ) p.speedZ *= -1;
        p.mesh.position.set(p.x, 0, p.z);
        p.mesh.rotation.y = Math.atan2(p.speedX, p.speedZ);
      });

      // Wind Turbines Propeller Rotation
      windTurbinePropsRef.current.forEach((rotor) => {
        rotor.rotation.z += 0.04;
      });

      // Fountain Particle Animation
      if (fountainParticlesRef.current) {
        const positions = fountainParticlesRef.current.geometry.attributes.position.array as Float32Array;
        for (let i = 1; i < positions.length; i += 3) {
          positions[i] += 0.08;
          if (positions[i] > 6.0) {
            positions[i] = 0.5;
          }
        }
        fountainParticlesRef.current.geometry.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);

      // Throttled Projection of 3D Tag Coordinates (Every 5 frames) to avoid React re-render stalls
      if (cameraRef.current && showHoloOverlayRef.current && frameCount % 5 === 0) {
        const newAnchors = tagWorldPositions.current.map((item) => {
          const vec = item.pos.clone();
          vec.project(cameraRef.current!);

          const x = (vec.x * 0.5 + 0.5) * width;
          const y = (-(vec.y * 0.5) + 0.5) * height;

          const visible = vec.z < 1.0 && x > 20 && x < width - 20 && y > 20 && y < height - 20;

          return {
            id: item.id,
            label: item.label,
            sub: item.sub,
            status: item.status,
            left: x,
            top: y,
            visible,
          };
        });

        setUiAnchors(newAnchors);
      }
    };

    animate();

    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      domElem.removeEventListener('pointermove', onPointerMove);
      domElem.removeEventListener('pointerdown', onPointerDown);
      domElem.removeEventListener('pointerup', onPointerUp);
      domElem.removeEventListener('pointerleave', onPointerLeave);
      if (controls) {
        try {
          controls.dispose();
        } catch {
          // ignore disposal errors
        }
      }
      cancelAnimationFrame(animId);
      if (mountRef.current && renderer.domElement && mountRef.current.contains(renderer.domElement)) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, [societyId]); // Re-instantiate architectural digital twin whenever societyId switches

  // Toggle Global vs Flat-Level 3D Meshes
  useEffect(() => {
    const isFlatLevel = inspectionMode === 'FLAT_LEVEL';

    globalTowerMeshesRef.current.forEach((mesh) => {
      mesh.visible = !isFlatLevel;
    });

    flatLevelTowerGroupsRef.current.forEach((grp) => {
      grp.visible = isFlatLevel;
    });
  }, [inspectionMode]);

  // Update Background & Fog smoothly on renderMode change without re-creating WebGL
  useEffect(() => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;

    if (renderMode === 'THERMAL') {
      scene.background = new THREE.Color(0x0a0520);
      scene.fog = new THREE.FogExp2(0x0a0520, 0.007);
    } else if (renderMode === 'CYBERPUNK') {
      scene.background = new THREE.Color(0x030712);
      scene.fog = new THREE.FogExp2(0x030712, 0.008);
    } else {
      scene.background = new THREE.Color(0x9bd4f5);
      scene.fog = new THREE.FogExp2(0xbfe3f7, 0.0045);
    }
  }, [renderMode]);

  // Camera Presets
  const applyCameraPreset = (preset: typeof cameraPreset) => {
    setCameraPreset(preset);
    setIsRotating(false);

    if (!cameraRef.current || !controlsRef.current) return;
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;

    if (preset === 'ISOMETRIC') {
      cam.position.set(52, 48, 72);
      ctrl.target.set(2, 2, 2);
    } else if (preset === 'TOP_DOWN') {
      cam.position.set(0, 85, 0);
      ctrl.target.set(0, 0, 0);
    } else if (preset === 'CLUBHOUSE') {
      cam.position.set(-2, 18, 30);
      ctrl.target.set(-2, 3, 0);
    } else if (preset === 'TENNIS') {
      cam.position.set(28, 22, -10);
      ctrl.target.set(12, 1, -26);
    } else if (preset === 'TOWER_FOCUS') {
      cam.position.set(-42, 24, 22);
      ctrl.target.set(-24, 8, 4);
    } else if (preset === 'RWH_TANK') {
      cam.position.set(-45, 14, 35);
      ctrl.target.set(-32, -2, 22);
    } else if (preset === 'GATE') {
      cam.position.set(-2, 14, 52);
      ctrl.target.set(-2, 3, 26);
    } else if (preset === 'PARKING') {
      cam.position.set(-18, 22, 28);
      ctrl.target.set(-10, 1, 8);
    }

    ctrl.update();
  };

  // Synchronize slot focus when selectedParkingSlotId changes externally
  useEffect(() => {
    if (selectedParkingSlotId) {
      const currentSlots = parkingSlots && parkingSlots.length > 0 ? parkingSlots : INITIAL_PARKING_SLOTS;
      const matched = currentSlots.find((s) => s.id === selectedParkingSlotId);
      if (matched) {
        setActiveParkingSlot(matched);
        applyCameraPreset('PARKING');
      }
    }
  }, [selectedParkingSlotId, parkingSlots]);

  // FLAT-WISE DATA: Query flats specifically belonging to the selected tower
  const towerFlatsData = useMemo(() => {
    if (!selectedObject || selectedObject.type !== 'BUILDING') return null;

    let bId = selectedObject.buildingId;
    if (!bId) {
      if (selectedObject.id === 'dt-bldg-a') bId = 'bldg-a';
      else if (selectedObject.id === 'dt-bldg-b') bId = 'bldg-b';
      else if (selectedObject.id === 'dt-bldg-c') bId = 'bldg-c';
      else if (selectedObject.id === 'dt-bldg-d') bId = 'bldg-d';
    }

    if (!bId) return null;

    const building = buildings.find((b) => b.id === bId) || {
      id: bId,
      name: selectedObject.name,
      code: selectedObject.name.split(' ')[0] || 'TWR',
      floors: 5,
      totalFlats: 32,
      occupiedFlats: 28,
      waterConsumptionToday: 4200,
      electricityConsumptionToday: 295,
      solarGeneratedToday: 85,
    };

    let buildingFlats = flats
      .map((f) => {
        const syncRes = getSynchronizedResidentForFlat(f.flatNumber);
        if (syncRes) {
          return {
            ...f,
            residentName: syncRes.residentName,
            ownerName: syncRes.ownerName,
            contactNumber: syncRes.contactNumber,
          };
        }
        return f;
      })
      .filter((f) => f.buildingId === bId);

    // Merge in any custom registered residents belonging to this tower
    const registeredUsers = getRegisteredUsers();
    registeredUsers.forEach((u) => {
      if (u.role === 'RESIDENT' && u.flatNumber) {
        const towerLetter = u.flatNumber.charAt(0).toUpperCase();
        const expectedBldgId = `bldg-${towerLetter.toLowerCase()}`;
        if (
          expectedBldgId === bId &&
          !buildingFlats.some((bf) => bf.flatNumber.toUpperCase() === u.flatNumber?.toUpperCase())
        ) {
          const flNum = parseInt(u.flatNumber.replace(/^[A-Za-z]-?/, '').charAt(0)) || 1;
          buildingFlats.push({
            id: `flat-${u.id}`,
            buildingId: bId,
            flatNumber: u.flatNumber,
            floor: flNum,
            ownerName: u.name,
            residentName: u.name,
            residentType: 'OWNER',
            occupantsCount: 3,
            contactNumber: u.phone || '+91 98000 00000',
            waterUsageToday: 160 + flNum * 10,
            powerUsageToday: 10.5 + flNum * 0.8,
            outstandingDues: 0,
            maintenanceStatus: 'PAID',
          });
        }
      }
    });

    if (floorFilter !== 'ALL') {
      buildingFlats = buildingFlats.filter((f) => f.floor === floorFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      buildingFlats = buildingFlats.filter(
        (f) =>
          f.flatNumber.toLowerCase().includes(q) ||
          f.residentName.toLowerCase().includes(q) ||
          f.ownerName.toLowerCase().includes(q)
      );
    }

    const shortName = selectedObject.name.split(' (')[0];
    const activeIssues = alerts.filter(
      (a) => !a.resolved && (a.location.includes(shortName) || a.location.includes(building.name))
    );

    return { building, flats: buildingFlats, allFlatsCount: flats.filter((f) => f.buildingId === bId).length, activeIssues };
  }, [selectedObject, buildings, flats, alerts, floorFilter, searchQuery]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-[#04070d] overflow-hidden flex flex-col font-sans select-none"
    >
      {/* ======================================================== */}
      {/* 1. TOP DUAL-TIER CONTROLS & INSPECTION PANEL */}
      {/* ======================================================== */}
      <div className="absolute top-2 sm:top-4 left-2 sm:left-4 z-20 flex flex-col gap-1.5 max-w-[calc(100vw-1rem)] sm:max-w-xl md:max-w-2xl xl:max-w-3xl pointer-events-auto">
        {/* Tier 1: Main Viewport & Perspective Bar */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 bg-[#091120]/95 backdrop-blur-md border border-cyan-900/70 p-1.5 sm:p-2 rounded-2xl text-xs text-slate-200 shadow-2xl">
          
          {/* PRIMARY TOGGLE: Global View vs Flat-Level View */}
          <div className="flex items-center space-x-1 bg-slate-950/80 p-0.5 sm:p-1 rounded-xl border border-cyan-500/40">
            <button
              id="btn-dt-view-global"
              onClick={() => setInspectionMode('GLOBAL')}
              className={`flex items-center space-x-1 sm:space-x-1.5 px-2.5 sm:px-3 py-1 rounded-lg font-mono text-[10px] sm:text-[11px] font-bold transition ${
                inspectionMode === 'GLOBAL'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md shadow-cyan-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Building2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Global View</span>
            </button>

            <button
              id="btn-dt-view-flat-level"
              onClick={() => setInspectionMode('FLAT_LEVEL')}
              className={`flex items-center space-x-1 sm:space-x-1.5 px-2.5 sm:px-3 py-1 rounded-lg font-mono text-[10px] sm:text-[11px] font-bold transition ${
                inspectionMode === 'FLAT_LEVEL'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-md shadow-emerald-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Grid className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span>Flat View</span>
            </button>
          </div>

          {/* Orbit Rotation Toggle */}
          <button
            id="btn-dt-orbit-toggle"
            onClick={() => setIsRotating(!isRotating)}
            className={`px-2 py-1 rounded-lg text-[10px] font-mono flex items-center space-x-1 transition ${
              isRotating
                ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            <RotateCcw className={`w-3 h-3 ${isRotating ? 'animate-spin' : ''}`} />
            <span className="hidden md:inline">{isRotating ? 'Auto-Orbit ON' : 'Auto-Orbit OFF'}</span>
          </button>

          {/* Holographic Labels Toggle */}
          <button
            id="btn-dt-overlay-toggle"
            onClick={() => setShowHoloOverlay(!showHoloOverlay)}
            className={`px-2 py-1 rounded-lg text-[10px] font-mono transition hidden xs:inline-block ${
              showHoloOverlay ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'bg-slate-900 text-slate-500'
            }`}
          >
            {showHoloOverlay ? 'Holo UI' : 'Holo Off'}
          </button>

          {/* Quick Access Interaction Layer Toggle */}
          <button
            id="btn-dt-quick-access-layer-toggle"
            onClick={() => setQuickAccessLayerActive(!quickAccessLayerActive)}
            className={`px-2 py-1 rounded-lg text-[10px] font-mono flex items-center space-x-1 transition ${
              quickAccessLayerActive
                ? 'bg-amber-950 text-amber-300 border border-amber-800 shadow-sm'
                : 'bg-slate-900 text-slate-500'
            }`}
            title="Toggle Quick Access Device Hotspots on Hover"
          >
            <Sliders className="w-3 h-3 text-amber-400" />
            <span className="hidden sm:inline">{quickAccessLayerActive ? 'Quick: ON' : 'Quick: OFF'}</span>
          </button>

          {/* Direct Interactive Floor Plan Button */}
          <button
            id="btn-dt-open-floorplan-modal"
            onClick={() => {
              const target = selectedFlat || (flats.length > 0 ? flats[0] : undefined);
              setQuickAccessFlat(target || null);
              setShowFloorPlanModal(true);
            }}
            className="px-2.5 sm:px-3 py-1 rounded-lg text-[10px] font-mono font-bold bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white flex items-center space-x-1 shadow-md shadow-cyan-950 transition"
          >
            <Layers className="w-3 h-3" />
            <span className="hidden xs:inline">Floor Plan</span>
          </button>

          {/* Fullscreen Mode Toggle */}
          <button
            id="btn-dt-fullscreen-toggle"
            onClick={toggleFullscreen}
            className="px-2 py-1 rounded-lg text-[10px] font-mono bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 flex items-center space-x-1 transition"
            title={isFullscreen ? 'Exit 3D Fullscreen' : 'Enter 3D Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
            <span className="hidden lg:inline">{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>
          </button>

          {/* Mobile Collapse/Expand Toggle for Focus Presets */}
          <button
            id="btn-dt-collapse-toggle"
            onClick={() => setIsControlsCollapsed(!isControlsCollapsed)}
            className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white sm:hidden border border-slate-800 transition"
            title={isControlsCollapsed ? 'Show camera presets' : 'Hide camera presets'}
          >
            {isControlsCollapsed ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
          </button>
        </div>

        {/* Tier 2: Camera Focus Presets & Interactive Guide */}
        {!isControlsCollapsed && (
          <div className="flex items-center gap-1 bg-[#091120]/90 backdrop-blur-md border border-slate-800 p-1 rounded-xl text-[10px] font-mono text-slate-300 shadow-xl overflow-x-auto max-w-full">
            <span className="text-slate-400 flex items-center mr-0.5 px-1 shrink-0">
              <Eye className="w-3 h-3 mr-1 text-purple-400" /> Focus:
            </span>
            <button
              id="btn-dt-cam-isometric"
              onClick={() => applyCameraPreset('ISOMETRIC')}
              className={`px-2 py-0.5 rounded-md shrink-0 transition ${
                cameraPreset === 'ISOMETRIC' ? 'bg-purple-600 text-white font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              3D Site
            </button>
            <button
              id="btn-dt-cam-clubhouse"
              onClick={() => applyCameraPreset('CLUBHOUSE')}
              className={`px-2 py-0.5 rounded-md shrink-0 transition ${
                cameraPreset === 'CLUBHOUSE' ? 'bg-purple-600 text-white font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              Clubhouse
            </button>
            <button
              id="btn-dt-cam-tennis"
              onClick={() => applyCameraPreset('TENNIS')}
              className={`px-2 py-0.5 rounded-md shrink-0 transition ${
                cameraPreset === 'TENNIS' ? 'bg-purple-600 text-white font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              Tennis
            </button>
            <button
              id="btn-dt-cam-parking"
              onClick={() => applyCameraPreset('PARKING')}
              className={`px-2 py-0.5 rounded-md shrink-0 flex items-center space-x-1 transition ${
                cameraPreset === 'PARKING' ? 'bg-cyan-600 text-slate-950 font-bold' : 'bg-slate-900 text-cyan-400 border border-cyan-900/60'
              }`}
            >
              <Car className="w-2.5 h-2.5" />
              <span>Parking</span>
            </button>
            <button
              id="btn-dt-cam-tower"
              onClick={() => applyCameraPreset('TOWER_FOCUS')}
              className={`px-2 py-0.5 rounded-md shrink-0 transition ${
                cameraPreset === 'TOWER_FOCUS' ? 'bg-purple-600 text-white font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              Tower Alpha
            </button>
            <button
              id="btn-dt-cam-rwh"
              onClick={() => applyCameraPreset('RWH_TANK')}
              className={`px-2 py-0.5 rounded-md shrink-0 flex items-center space-x-1 transition ${
                cameraPreset === 'RWH_TANK' ? 'bg-cyan-600 text-slate-950 font-bold' : 'bg-slate-900 text-cyan-400 border border-cyan-900/60'
              }`}
            >
              <Waves className="w-2.5 h-2.5" />
              <span>RWH Tank</span>
            </button>
            <button
              id="btn-dt-cam-topdown"
              onClick={() => applyCameraPreset('TOP_DOWN')}
              className={`px-2 py-0.5 rounded-md shrink-0 transition ${
                cameraPreset === 'TOP_DOWN' ? 'bg-purple-600 text-white font-bold' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              Master Plan
            </button>
          </div>
        )}

        {/* Mode Status Banner / Guide (Integrated directly beneath controls, no overlap) */}
        <div className="hidden lg:flex items-center space-x-2 bg-[#050b14]/85 backdrop-blur-md px-3 py-1 rounded-xl border border-slate-800 text-[10px] font-mono shadow-xl w-fit">
          {inspectionMode === 'FLAT_LEVEL' ? (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-emerald-300 font-bold">Flat-Level Inspection Active:</span>
              <span className="text-slate-300">Hover units for live sub-metering or click to lock telemetry</span>
            </>
          ) : (
            <>
              <Home className="w-3 h-3 text-cyan-400" />
              <span className="text-cyan-400">Global View Active:</span>
              <span className="text-slate-300">Click any tower to inspect its Flat Directory</span>
            </>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* 2. MAIN THREE.JS CANVAS */}
      {/* ======================================================== */}
      <div
        ref={mountRef}
        className="w-full h-full flex-1 cursor-grab active:cursor-grabbing touch-none"
      />

      {/* ======================================================== */}
      {/* 3. INTERACTIVE 3D HOVER TOOLTIP & QUICK ACCESS LAYER */}
      {/* ======================================================== */}
      {hoveredFlat && (
        <div
          id="dt-flat-hover-tooltip"
          style={{
            position: 'absolute',
            left: `${Math.min(window.innerWidth - 300, Math.max(12, hoveredFlat.screenX + 12))}px`,
            top: `${Math.min(window.innerHeight - 240, Math.max(80, hoveredFlat.screenY - 140))}px`,
          }}
          className="pointer-events-auto z-30 w-72 max-w-[calc(100vw-1.5rem)] bg-[#081220]/95 backdrop-blur-xl border border-cyan-500/80 rounded-2xl p-3.5 shadow-2xl text-slate-200 animate-in fade-in zoom-in-95 duration-150 space-y-2.5"
        >
          {/* Header: Flat Number & Resident Status */}
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 bg-cyan-950 text-cyan-300 font-mono font-bold text-xs rounded-lg border border-cyan-800/80">
                {hoveredFlat.flat.flatNumber}
              </span>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white truncate max-w-[130px]">
                  {hoveredFlat.flat.residentName}
                </span>
                <span className="text-[9px] text-cyan-400 font-mono">
                  Verified Resident
                </span>
              </div>
            </div>
            <span
              className={`px-1.5 py-0.5 text-[9px] font-mono rounded font-bold ${
                hoveredFlat.flat.residentType === 'OWNER'
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  : 'bg-purple-950 text-purple-300 border border-purple-800'
              }`}
            >
              {hoveredFlat.flat.residentType}
            </span>
          </div>

          {/* Location Details */}
          <div className="text-[10px] font-mono text-slate-400 flex items-center justify-between">
            <span>{hoveredFlat.buildingName}</span>
            <span>Floor {hoveredFlat.flat.floor}</span>
          </div>

          {/* Live Energy & Water Telemetry Grid */}
          <div className="grid grid-cols-2 gap-2 bg-slate-950/80 p-2 rounded-xl border border-slate-800/80 text-[10px] font-mono">
            {/* Live Power Rate */}
            <div>
              <span className="text-amber-400 flex items-center">
                <Zap className="w-3 h-3 mr-1 text-amber-400" /> Power
              </span>
              <span className="text-white font-bold block text-xs mt-0.5">
                {hoveredFlat.flat.powerUsageToday} kWh
              </span>
              <span className="text-[9px] text-amber-300/80">
                (~{hoveredFlat.livePowerRateKw} kW Active)
              </span>
            </div>

            {/* Sub-Metered Water */}
            <div>
              <span className="text-cyan-400 flex items-center">
                <Droplets className="w-3 h-3 mr-1 text-cyan-400" /> Water
              </span>
              <span className="text-white font-bold block text-xs mt-0.5">
                {hoveredFlat.flat.waterUsageToday} L
              </span>
              <span className="text-[9px] text-cyan-300/80">
                {hoveredFlat.flat.occupantsCount} Occupants
              </span>
            </div>
          </div>

          {/* QUICK ACCESS SMART DEVICE TOGGLE LAYER */}
          {quickAccessLayerActive && (
            <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-amber-400 font-bold flex items-center">
                  <Sliders className="w-3 h-3 mr-1 text-amber-400" /> QUICK ACCESS RELAYS
                </span>
                <span className="text-slate-500 text-[9px]">1-Click Toggle</span>
              </div>

              {/* 4 Smart Device Quick Action Buttons */}
              <div className="grid grid-cols-2 gap-1.5">
                {/* 1. Lights */}
                <button
                  id={`btn-quick-light-${hoveredFlat.flat.flatNumber}`}
                  onClick={(e) => handleToggleQuickDevice(hoveredFlat.flat.flatNumber, 'lights', e)}
                  className={`px-2 py-1.5 rounded-lg text-[10px] font-mono flex items-center justify-between border transition ${
                    getFlatDeviceState(hoveredFlat.flat.flatNumber).lights
                      ? 'bg-amber-950/80 text-amber-300 border-amber-600/80 shadow-sm shadow-amber-950'
                      : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:border-slate-700'
                  }`}
                  title="Toggle Lighting Relay"
                >
                  <span className="flex items-center space-x-1">
                    <Sun className="w-3 h-3" />
                    <span>Lights</span>
                  </span>
                  <span className="font-bold text-[9px]">
                    {getFlatDeviceState(hoveredFlat.flat.flatNumber).lights ? 'ON' : 'OFF'}
                  </span>
                </button>

                {/* 2. HVAC */}
                <button
                  id={`btn-quick-hvac-${hoveredFlat.flat.flatNumber}`}
                  onClick={(e) => handleToggleQuickDevice(hoveredFlat.flat.flatNumber, 'hvac', e)}
                  className={`px-2 py-1.5 rounded-lg text-[10px] font-mono flex items-center justify-between border transition ${
                    getFlatDeviceState(hoveredFlat.flat.flatNumber).hvac
                      ? 'bg-cyan-950/80 text-cyan-300 border-cyan-600/80 shadow-sm shadow-cyan-950'
                      : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:border-slate-700'
                  }`}
                  title="Toggle Smart Air Conditioning"
                >
                  <span className="flex items-center space-x-1">
                    <Wind className="w-3 h-3" />
                    <span>HVAC</span>
                  </span>
                  <span className="font-bold text-[9px]">
                    {getFlatDeviceState(hoveredFlat.flat.flatNumber).hvac ? '22°C' : 'OFF'}
                  </span>
                </button>

                {/* 3. Solenoid Valve */}
                <button
                  id={`btn-quick-solenoid-${hoveredFlat.flat.flatNumber}`}
                  onClick={(e) => handleToggleQuickDevice(hoveredFlat.flat.flatNumber, 'solenoid', e)}
                  className={`px-2 py-1.5 rounded-lg text-[10px] font-mono flex items-center justify-between border transition ${
                    getFlatDeviceState(hoveredFlat.flat.flatNumber).solenoid
                      ? 'bg-blue-950/80 text-blue-300 border-blue-600/80'
                      : 'bg-rose-950/80 text-rose-300 border-rose-600/80'
                  }`}
                  title="Toggle Solenoid Water Main Valve"
                >
                  <span className="flex items-center space-x-1">
                    <Droplets className="w-3 h-3" />
                    <span>Water</span>
                  </span>
                  <span className="font-bold text-[9px]">
                    {getFlatDeviceState(hoveredFlat.flat.flatNumber).solenoid ? 'OPEN' : 'CLOSED'}
                  </span>
                </button>

                {/* 4. Door Lock */}
                <button
                  id={`btn-quick-door-${hoveredFlat.flat.flatNumber}`}
                  onClick={(e) => handleToggleQuickDevice(hoveredFlat.flat.flatNumber, 'doorLocked', e)}
                  className={`px-2 py-1.5 rounded-lg text-[10px] font-mono flex items-center justify-between border transition ${
                    getFlatDeviceState(hoveredFlat.flat.flatNumber).doorLocked
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-600/80'
                      : 'bg-purple-950/80 text-purple-300 border-purple-600/80'
                  }`}
                  title="Toggle Biometric Smart Door Lock"
                >
                  <span className="flex items-center space-x-1">
                    {getFlatDeviceState(hoveredFlat.flat.flatNumber).doorLocked ? (
                      <Lock className="w-3 h-3" />
                    ) : (
                      <Unlock className="w-3 h-3" />
                    )}
                    <span>Door</span>
                  </span>
                  <span className="font-bold text-[9px]">
                    {getFlatDeviceState(hoveredFlat.flat.flatNumber).doorLocked ? 'LOCKED' : 'UNLOCKED'}
                  </span>
                </button>
              </div>

              {/* Open Full Floor Plan Button */}
              <button
                id="btn-quick-open-floorplan"
                onClick={() => {
                  setQuickAccessFlat(hoveredFlat.flat);
                  setShowFloorPlanModal(true);
                }}
                className="w-full mt-1 py-1 px-2 rounded-lg bg-slate-900 hover:bg-cyan-950/60 text-cyan-300 hover:text-cyan-200 border border-slate-800 hover:border-cyan-700/80 text-[10px] font-mono flex items-center justify-center space-x-1.5 transition"
              >
                <Layers className="w-3 h-3" />
                <span>Open Interactive Floor Plan</span>
              </button>
            </div>
          )}

          {/* Maintenance & IoT Controller Status */}
          <div className="pt-1.5 flex items-center justify-between text-[9px] font-mono border-t border-slate-800/60">
            <span className="text-slate-400">Maintenance:</span>
            <span
              className={`font-bold ${
                hoveredFlat.flat.maintenanceStatus === 'PAID'
                  ? 'text-emerald-400'
                  : hoveredFlat.flat.maintenanceStatus === 'DUE'
                  ? 'text-amber-400'
                  : 'text-red-400'
              }`}
            >
              {hoveredFlat.flat.maintenanceStatus}
            </span>
          </div>
        </div>
      )}

      {/* Floating 2D Holographic UI Tags */}
      {showHoloOverlay &&
        uiAnchors.map(
          (tag) =>
            tag.visible &&
            selectedObject?.id === tag.id && (
              <div
                key={tag.id}
                style={{
                  position: 'absolute',
                  left: `${tag.left}px`,
                  top: `${tag.top}px`,
                  transform: 'translate(-50%, -100%)',
                }}
                className="pointer-events-none z-10 flex flex-col items-center animate-in fade-in duration-300"
              >
                <div className="bg-[#071322]/90 border border-cyan-500/70 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-2xl text-[10px] font-mono flex items-center space-x-2 text-white">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      tag.status === 'CRITICAL'
                        ? 'bg-red-500 animate-ping'
                        : tag.status === 'WARNING'
                        ? 'bg-amber-400 animate-pulse'
                        : 'bg-emerald-400'
                    }`}
                  />
                  <div>
                    <span className="font-bold text-cyan-300 block">{tag.label}</span>
                    <span className="text-slate-300 text-[9px]">{tag.sub}</span>
                  </div>
                </div>
                <div className="w-0.5 h-6 bg-gradient-to-b from-cyan-400 to-transparent my-0.5" />
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              </div>
            )
        )}

      {/* ======================================================== */}
      {/* 4. FLAT-WISE DATA DRAWER (Slides out on click) */}
      {/* ======================================================== */}
      {selectedObject && (
        isDrawerMinimized ? (
          /* Minimized Floating Pill */
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 bg-[#081220]/95 backdrop-blur-xl border border-cyan-500/80 rounded-xl px-3 py-2 text-slate-200 shadow-2xl flex items-center space-x-2 font-mono text-xs animate-in fade-in">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span className="font-bold text-white text-[11px] truncate max-w-[130px] sm:max-w-[180px]">{selectedObject.name}</span>
            <button
              onClick={() => setIsDrawerMinimized(false)}
              className="p-1 hover:bg-slate-800 rounded text-cyan-400 hover:text-white transition"
              title="Expand Details"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                onSelectObject(null);
                setSelectedFlat(null);
              }}
              className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition"
              title="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          /* Full Responsive Drawer */
          <div
            id="dt-selected-drawer"
            className="fixed sm:absolute bottom-0 sm:bottom-auto sm:top-4 right-0 sm:right-4 z-30 w-full sm:w-88 md:w-96 max-h-[75vh] sm:max-h-[calc(100vh-2rem)] flex flex-col bg-[#081220]/95 backdrop-blur-xl border-t sm:border border-cyan-800/80 rounded-t-2xl sm:rounded-2xl p-3.5 sm:p-4 text-slate-200 shadow-2xl animate-in slide-in-from-bottom sm:slide-in-from-right duration-250"
          >
            {/* Drawer Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-2.5 flex-shrink-0">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-sm sm:text-base text-white truncate max-w-[180px] sm:max-w-[200px]">{selectedObject.name}</span>
                  <span
                    className={`px-2 py-0.5 text-[9px] font-mono rounded font-bold ${
                      selectedObject.status === 'CRITICAL'
                        ? 'bg-red-950 text-red-400 border border-red-800'
                        : selectedObject.status === 'WARNING'
                        ? 'bg-amber-950 text-amber-400 border border-amber-800'
                        : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    }`}
                  >
                    {selectedObject.status}
                  </span>
                </div>
                <p className="text-[10px] sm:text-[11px] text-cyan-400 font-mono flex items-center mt-0.5">
                  <Home className="w-3 h-3 mr-1 shrink-0" />
                  <span className="truncate">{towerFlatsData ? `Directory (${towerFlatsData.allFlatsCount} Flats)` : `Node: ${selectedObject.id}`}</span>
                </p>
              </div>

              <div className="flex items-center space-x-1">
                <button
                  onClick={() => setIsDrawerMinimized(true)}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
                  title="Minimize Drawer"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </button>
                <button
                  id="btn-close-dt-selected"
                  onClick={() => {
                    onSelectObject(null);
                    setSelectedFlat(null);
                  }}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
                  title="Close Drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto space-y-3 pt-3 pr-1 overscroll-contain">
              {towerFlatsData ? (
                <>
                  {/* Search & Floor Filters */}
                  <div className="space-y-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search flat (e.g. A-101, Sharma)..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-700/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                      />
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery('')}
                          className="absolute right-2.5 top-2 text-slate-400 hover:text-white text-xs"
                        >
                          ×
                        </button>
                      )}
                    </div>

                    {/* Floor Selector Pills */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[10px] font-mono">
                      <button
                        onClick={() => setFloorFilter('ALL')}
                        className={`px-2.5 py-1 rounded-lg transition whitespace-nowrap ${
                          floorFilter === 'ALL'
                            ? 'bg-cyan-500 text-slate-950 font-bold'
                            : 'bg-slate-900 text-slate-400 hover:text-white'
                        }`}
                      >
                        All
                      </button>
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((fl) => (
                        <button
                          key={fl}
                          onClick={() => setFloorFilter(fl)}
                          className={`px-2 py-1 rounded-lg transition whitespace-nowrap ${
                            floorFilter === fl
                              ? 'bg-cyan-500 text-slate-950 font-bold'
                              : 'bg-slate-900 text-slate-400 hover:text-white'
                          }`}
                        >
                          F{fl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Flat-Wise Listing */}
                  <div className="space-y-2">
                    {towerFlatsData.flats.length === 0 ? (
                      <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 text-center text-xs text-slate-400">
                        No flats match your search filter.
                      </div>
                    ) : (
                      towerFlatsData.flats.map((flat) => {
                        const isSelected = selectedFlat?.id === flat.id;
                        return (
                          <div
                            key={flat.id}
                            onClick={() => setSelectedFlat(isSelected ? null : flat)}
                            className={`p-2.5 rounded-xl border transition cursor-pointer ${
                              isSelected
                                ? 'bg-cyan-950/40 border-cyan-500/80 shadow-lg shadow-cyan-950/50'
                                : 'bg-slate-900/80 hover:bg-slate-900 border-slate-800'
                            }`}
                          >
                            {/* Top Row: Flat #, Resident & Status */}
                            <div className="flex items-center justify-between mb-1.5">
                              <div className="flex items-center space-x-2">
                                <span className="px-2 py-0.5 bg-slate-800 text-cyan-300 font-mono font-bold text-xs rounded-lg border border-slate-700">
                                  {flat.flatNumber}
                                </span>
                                <span className="text-xs font-semibold text-white truncate max-w-[130px]">
                                  {flat.residentName}
                                </span>
                              </div>

                              <div className="flex items-center space-x-1.5">
                                <span
                                  className={`px-1.5 py-0.5 text-[9px] font-mono rounded font-bold ${
                                    flat.residentType === 'OWNER'
                                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/80'
                                      : 'bg-purple-950 text-purple-300 border border-purple-800/80'
                                  }`}
                                >
                                  {flat.residentType}
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 text-[9px] font-mono rounded font-bold ${
                                    flat.maintenanceStatus === 'PAID'
                                      ? 'bg-emerald-950/60 text-emerald-400'
                                      : flat.maintenanceStatus === 'DUE'
                                      ? 'bg-amber-950/60 text-amber-400'
                                      : 'bg-red-950/60 text-red-400'
                                  }`}
                                >
                                  {flat.maintenanceStatus}
                                </span>
                              </div>
                            </div>

                            {/* Flat Sub-Metering Telemetry (Water, Power, Dues) */}
                            <div className="grid grid-cols-3 gap-1.5 bg-slate-950/70 p-2 rounded-lg text-[10px] font-mono">
                              <div>
                                <span className="text-slate-400 flex items-center">
                                  <Droplets className="w-2.5 h-2.5 mr-1 text-cyan-400" /> Water
                                </span>
                                <span className="text-white font-bold">{flat.waterUsageToday} L</span>
                              </div>
                              <div>
                                <span className="text-slate-400 flex items-center">
                                  <Zap className="w-2.5 h-2.5 mr-1 text-amber-400" /> Power
                                </span>
                                <span className="text-white font-bold">{flat.powerUsageToday} kWh</span>
                              </div>
                              <div>
                                <span className="text-slate-400 flex items-center">
                                  <Users className="w-2.5 h-2.5 mr-1 text-emerald-400" /> Members
                                </span>
                                <span className="text-white font-bold">{flat.occupantsCount}</span>
                              </div>
                            </div>

                            {/* Expanded Flat Detail Drawer */}
                            {isSelected && (
                              <div className="mt-2.5 pt-2.5 border-t border-slate-800/80 space-y-2 text-xs animate-in fade-in duration-200">
                                <div className="flex items-center justify-between text-[11px] text-slate-300">
                                  <span className="text-slate-400">Owner Name:</span>
                                  <span className="font-semibold text-white">{flat.ownerName}</span>
                                </div>
                                <div className="flex items-center justify-between text-[11px] text-slate-300">
                                  <span className="text-slate-400">Contact:</span>
                                  <span className="font-mono text-cyan-300 flex items-center">
                                    <Phone className="w-3 h-3 mr-1 text-cyan-400" /> {flat.contactNumber}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between text-[11px] text-slate-300">
                                  <span className="text-slate-400">Maintenance Dues:</span>
                                  <span
                                    className={`font-bold ${
                                      flat.outstandingDues > 0 ? 'text-amber-400 font-mono' : 'text-emerald-400'
                                    }`}
                                  >
                                    {flat.outstandingDues > 0 ? `₹${flat.outstandingDues.toLocaleString()}` : 'Nil (Clear)'}
                                  </span>
                                </div>

                                <div className="bg-slate-950 p-2 rounded-lg text-[10px] text-slate-400 font-mono flex items-center justify-between">
                                  <span>IoT Sub-Meter Controller:</span>
                                  <span className="text-emerald-400 font-bold">ESP32_FLAT_MONITOR</span>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Active Building Issues */}
                  {towerFlatsData.activeIssues.length > 0 && (
                    <div className="bg-red-950/25 p-3 rounded-xl border border-red-900/40">
                      <div className="text-[10px] font-mono text-red-400 uppercase tracking-wider font-semibold flex items-center mb-2">
                        <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Active Tower Issues ({towerFlatsData.activeIssues.length})
                      </div>
                      <div className="space-y-2 max-h-28 overflow-y-auto pr-1">
                        {towerFlatsData.activeIssues.map((issue) => (
                          <div key={issue.id} className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 text-xs">
                            <span className="text-red-400 font-bold block mb-0.5">{issue.type.replace('_', ' ')}</span>
                            <p className="text-slate-300 text-[10px] leading-tight">{issue.details}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2 text-xs">
                  <div className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider font-semibold flex items-center justify-between">
                    <span>Real-Time Node Telemetry</span>
                    <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                  </div>
                  <p className="text-slate-300 leading-relaxed text-xs">{selectedObject.metricsSummary}</p>
                </div>
              )}
            </div>

            {/* Drawer Footer Action */}
            <div className="pt-3 border-t border-slate-800 flex-shrink-0">
              <button
                id="btn-dt-action-inspect"
                className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center space-x-2 shadow-lg shadow-cyan-950 transition"
              >
                <Sparkles className="w-4 h-4" />
                <span>Query AI Copilot for Diagnostics</span>
              </button>
            </div>
          </div>
        )
      )}

      {/* 3D SMART PARKING SLOT TELEMETRY DRAWER (Docked Beside or Top/Bottom without overlapping) */}
      {activeParkingSlot && (
        <div
          id="dt-parking-slot-drawer"
          className={`z-30 w-full sm:w-80 md:w-96 bg-[#081222]/95 backdrop-blur-xl border border-cyan-500/80 p-3.5 sm:p-4 shadow-2xl text-slate-200 animate-in fade-in slide-in-from-bottom sm:slide-in-from-right-4 space-y-3 ${
            selectedObject && !isDrawerMinimized
              ? 'fixed sm:absolute bottom-0 sm:bottom-auto sm:top-4 sm:right-[25rem] md:right-[26rem] rounded-t-2xl sm:rounded-2xl max-h-[60vh] sm:max-h-[calc(100vh-2rem)]'
              : 'fixed sm:absolute bottom-0 sm:bottom-auto sm:top-4 right-0 sm:right-4 rounded-t-2xl sm:rounded-2xl max-h-[60vh] sm:max-h-[calc(100vh-2rem)]'
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <div className="flex items-center space-x-2">
              <span className="p-1.5 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-800">
                <Car className="w-4 h-4" />
              </span>
              <div>
                <span className="font-mono font-bold text-sm text-white block">
                  Parking Slot {activeParkingSlot.slotNumber}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">{activeParkingSlot.zoneLabel}</span>
              </div>
            </div>

            <div className="flex items-center space-x-1.5">
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                  activeParkingSlot.status === 'AVAILABLE'
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    : activeParkingSlot.status === 'OCCUPIED'
                    ? 'bg-blue-950 text-blue-400 border border-blue-800'
                    : 'bg-amber-950 text-amber-400 border border-amber-800'
                }`}
              >
                {activeParkingSlot.status}
              </span>
              <button
                onClick={() => {
                  setActiveParkingSlot(null);
                  if (onSelectParkingSlot) onSelectParkingSlot(null);
                }}
                className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Telemetry Metrics */}
          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
            <div className="bg-slate-950/80 p-2 sm:p-2.5 rounded-xl border border-slate-800">
              <span className="text-[9px] text-slate-500 uppercase block">Category</span>
              <span className="font-bold text-white">{activeParkingSlot.type}</span>
            </div>

            <div className="bg-slate-950/80 p-2 sm:p-2.5 rounded-xl border border-slate-800">
              <span className="text-[9px] text-slate-500 uppercase block">Ultrasonic IoT Sensor</span>
              <span className="font-bold text-cyan-400">{activeParkingSlot.sensorNodeId || 'ESP32-PK-ACTIVE'}</span>
            </div>

            <div className="bg-slate-950/80 p-2 sm:p-2.5 rounded-xl border border-slate-800">
              <span className="text-[9px] text-slate-500 uppercase block">Vehicle Plate</span>
              <span className="font-bold text-white">{activeParkingSlot.occupiedByVehicle || 'None (Open)'}</span>
            </div>

            <div className="bg-slate-950/80 p-2 sm:p-2.5 rounded-xl border border-slate-800">
              <span className="text-[9px] text-slate-500 uppercase block">Assigned Unit</span>
              <span className="font-bold text-emerald-400">
                {activeParkingSlot.assignedFlat ? `Flat ${activeParkingSlot.assignedFlat}` : 'General Bay'}
              </span>
            </div>
          </div>

          {/* Visitor Pass Link if applicable */}
          {activeParkingSlot.occupiedByVisitorName && (
            <div className="bg-purple-950/40 border border-purple-800/80 rounded-xl p-2.5 text-xs space-y-1">
              <div className="flex items-center justify-between text-purple-300 font-bold">
                <span>Guest: {activeParkingSlot.occupiedByVisitorName}</span>
                <span className="font-mono text-[10px]">Pass: {activeParkingSlot.visitorPassCode}</span>
              </div>
              <span className="text-[10px] text-purple-400/80 block font-mono">
                Phone: {activeParkingSlot.occupiedByVisitorPhone || 'N/A'}
              </span>
            </div>
          )}

          {/* EV Charging Rate if applicable */}
          {activeParkingSlot.type === 'EV_CHARGING' && (
            <div className="bg-cyan-950/40 border border-cyan-800/80 rounded-xl p-2.5 text-xs flex items-center justify-between font-mono">
              <span className="text-cyan-300 flex items-center">
                <Zap className="w-3.5 h-3.5 mr-1 text-cyan-400" /> EV Output:
              </span>
              <span className="font-bold text-white">{activeParkingSlot.evPowerKw || 0} kW (Level 2 Fast)</span>
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
            <button
              onClick={() => applyCameraPreset('PARKING')}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[11px] font-mono flex items-center space-x-1"
            >
              <Compass className="w-3 h-3 text-cyan-400" />
              <span>Center Camera</span>
            </button>

            <button
              onClick={() => {
                setQuickToast(`Navigating to Bay ${activeParkingSlot.slotNumber}`);
                setTimeout(() => setQuickToast(null), 2500);
              }}
              className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold rounded-lg text-[11px] flex items-center space-x-1"
            >
              <Car className="w-3 h-3" />
              <span>Drive Route</span>
            </button>
          </div>
        </div>
      )}

      {/* Quick Toast Floating Notification */}
      {quickToast && (
        <div className="absolute top-16 sm:top-20 right-4 sm:right-6 z-50 bg-[#0a1628]/95 border border-cyan-400 text-cyan-300 px-4 py-2.5 rounded-2xl shadow-2xl font-mono text-xs flex items-center space-x-2 animate-in fade-in slide-in-from-top-3">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
          <span className="font-bold">{quickToast}</span>
        </div>
      )}

      {/* Interactive Floor Plan & Quick Access Modal */}
      {showFloorPlanModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <FloorPlanQuickAccess
            flat={quickAccessFlat || undefined}
            onClose={() => setShowFloorPlanModal(false)}
            onDeviceToggle={(devId, newState) => {
              setQuickToast(`Floor Plan Device: ${devId} -> ${newState}`);
              setTimeout(() => setQuickToast(null), 2500);
            }}
          />
        </div>
      )}

      {/* Dynamic Lighting & Atmosphere Simulation Control Dock */}
      <div className="absolute bottom-2 sm:bottom-4 right-2 sm:right-4 z-20 pointer-events-auto">
        {isLightingDockMinimized ? (
          <button
            id="btn-lighting-dock-expand"
            onClick={() => setIsLightingDockMinimized(false)}
            className="flex items-center space-x-1.5 sm:space-x-2 bg-[#060c18]/95 backdrop-blur-xl border border-cyan-800/70 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-2xl shadow-2xl text-[10px] sm:text-[11px] font-mono text-amber-300 hover:text-white transition"
            title="Expand Lighting & Sky Simulation Controls"
          >
            {timeOfDay >= 5.5 && timeOfDay < 8.0 ? (
              <Sunrise className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            ) : timeOfDay >= 8.0 && timeOfDay < 17.0 ? (
              <Sun className="w-3.5 h-3.5 text-amber-300" />
            ) : timeOfDay >= 17.0 && timeOfDay <= 19.5 ? (
              <Sunset className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-indigo-300" />
            )}
            <span className="font-bold text-white">
              {String(Math.floor(timeOfDay)).padStart(2, '0')}:
              {String(Math.floor((timeOfDay % 1) * 60)).padStart(2, '0')}
            </span>
            <ChevronUp className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 bg-[#060c18]/95 backdrop-blur-xl border border-cyan-800/60 p-1.5 sm:p-2 rounded-2xl shadow-2xl text-[10px] sm:text-[11px] font-mono text-slate-200 max-w-[calc(100vw-1rem)] sm:max-w-none">
            <div className="flex items-center space-x-1.5 px-1 sm:px-2">
              {timeOfDay >= 5.5 && timeOfDay < 8.0 ? (
                <Sunrise className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 animate-pulse" />
              ) : timeOfDay >= 8.0 && timeOfDay < 17.0 ? (
                <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
              ) : timeOfDay >= 17.0 && timeOfDay <= 19.5 ? (
                <Sunset className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-400 animate-pulse" />
              ) : (
                <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-300" />
              )}

              <div className="flex flex-col">
                <div className="flex items-center space-x-1">
                  <span className="font-bold text-white text-[11px] sm:text-xs">
                    {String(Math.floor(timeOfDay)).padStart(2, '0')}:
                    {String(Math.floor((timeOfDay % 1) * 60)).padStart(2, '0')}
                  </span>
                  <span className="text-[8px] sm:text-[9px] text-cyan-400 uppercase hidden xs:inline">
                    {timeOfDay >= 5.5 && timeOfDay < 8.0
                      ? 'Dawn'
                      : timeOfDay >= 8.0 && timeOfDay < 17.0
                      ? 'Day'
                      : timeOfDay >= 17.0 && timeOfDay <= 19.5
                      ? 'Sunset'
                      : 'Night'}
                  </span>
                </div>
              </div>
            </div>

            {/* Time Scrubber Slider */}
            <div className="flex items-center space-x-1 px-1">
              <input
                id="dt-time-scrubber"
                type="range"
                min="0"
                max="24"
                step="0.1"
                value={timeOfDay}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setTimeOfDay(val);
                  timeOfDayRef.current = val;
                  setIsTimeAutoCycle(false);
                }}
                className="w-16 sm:w-28 md:w-32 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                title="Drag to simulate custom time of day lighting"
              />
            </div>

            {/* Quick Lighting Presets */}
            <div className="flex items-center gap-0.5 sm:gap-1">
              <button
                id="btn-lighting-preset-dawn"
                onClick={() => {
                  setTimeOfDay(6.5);
                  timeOfDayRef.current = 6.5;
                }}
                title="Sunrise (06:30)"
                className={`p-1 sm:p-1.5 rounded-lg border transition ${
                  Math.abs(timeOfDay - 6.5) < 0.8
                    ? 'bg-amber-950/90 text-amber-300 border-amber-600'
                    : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                <Sunrise className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>

              <button
                id="btn-lighting-preset-noon"
                onClick={() => {
                  setTimeOfDay(12.0);
                  timeOfDayRef.current = 12.0;
                }}
                title="Solar Noon (12:00)"
                className={`p-1 sm:p-1.5 rounded-lg border transition ${
                  Math.abs(timeOfDay - 12.0) < 1.0
                    ? 'bg-amber-900/90 text-amber-200 border-amber-500'
                    : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                <Sun className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>

              <button
                id="btn-lighting-preset-sunset"
                onClick={() => {
                  setTimeOfDay(18.0);
                  timeOfDayRef.current = 18.0;
                }}
                title="Sunset Golden Hour (18:00)"
                className={`p-1 sm:p-1.5 rounded-lg border transition ${
                  Math.abs(timeOfDay - 18.0) < 0.8
                    ? 'bg-orange-950/90 text-orange-300 border-orange-600'
                    : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                <Sunset className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>

              <button
                id="btn-lighting-preset-night"
                onClick={() => {
                  setTimeOfDay(22.5);
                  timeOfDayRef.current = 22.5;
                }}
                title="Night Moonlit Mode (22:30)"
                className={`p-1 sm:p-1.5 rounded-lg border transition ${
                  timeOfDay > 20.0 || timeOfDay < 5.0
                    ? 'bg-indigo-950/90 text-indigo-300 border-indigo-600'
                    : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                <Moon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>

              {/* Auto 24h Cycle Play/Pause */}
              <button
                id="btn-lighting-auto-cycle"
                onClick={() => setIsTimeAutoCycle(!isTimeAutoCycle)}
                title={isTimeAutoCycle ? 'Pause 24h Cycle' : 'Play 24h Day/Night Cycle'}
                className={`px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-lg flex items-center space-x-1 border transition ${
                  isTimeAutoCycle
                    ? 'bg-cyan-950 text-cyan-300 border-cyan-700'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {isTimeAutoCycle ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span className="text-[9px] sm:text-[10px] hidden sm:inline">{isTimeAutoCycle ? 'Auto' : 'Manual'}</span>
              </button>

              {/* Ambient Glow Toggle */}
              <button
                id="btn-ambient-glow-toggle"
                onClick={() => setAmbientGlowMode(!ambientGlowMode)}
                title="Toggle Night Window & Street Light Glow"
                className={`p-1 sm:p-1.5 rounded-lg border transition ${
                  ambientGlowMode
                    ? 'bg-amber-950/80 text-amber-300 border-amber-700 shadow-sm shadow-amber-950'
                    : 'bg-slate-900/80 text-slate-500 border-slate-800'
                }`}
              >
                <Lamp className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>

              {/* Minimize Dock Button */}
              <button
                id="btn-lighting-dock-minimize"
                onClick={() => setIsLightingDockMinimized(true)}
                title="Minimize Lighting Controls"
                className="p-1 sm:p-1.5 rounded-lg text-slate-500 hover:text-slate-300 transition"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Status Bar */}
      <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4 z-20 hidden xl:flex items-center space-x-4 bg-[#070e1a]/90 backdrop-blur-md border border-slate-800 px-3.5 py-1.5 rounded-2xl text-[10px] font-mono text-slate-300 shadow-2xl">
        <span className="flex items-center text-cyan-400 font-bold">
          <Waves className="w-3 h-3 mr-1 text-cyan-400 animate-pulse" />
          RWH Tank (78%)
        </span>
        <span className="flex items-center text-amber-400 font-bold">
          <SunMedium className="w-3 h-3 mr-1 text-amber-400" />
          Solar (34.5 kW)
        </span>
        <span className="flex items-center text-emerald-400 font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5" />
          IoT Online
        </span>
      </div>
    </div>
  );
};
