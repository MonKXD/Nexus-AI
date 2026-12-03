/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UserRole, DigitalTwinObject, SecurityAlert, Complaint, AmenityBooking, VisitorLog, PaymentInvoice, ParkingSlot } from './types';
import {
  INITIAL_BUILDINGS,
  INITIAL_FLATS,
  INITIAL_IOT_DEVICES,
  INITIAL_WATER_TELEMETRY,
  INITIAL_POWER_TELEMETRY,
  INITIAL_VISITOR_LOGS,
  INITIAL_SECURITY_ALERTS,
  INITIAL_COMPLAINTS,
  INITIAL_INVOICES,
  INITIAL_AMENITIES,
  INITIAL_DIGITAL_TWIN_OBJECTS,
  INITIAL_PARKING_SLOTS
} from './data/mockData';

import { useFirebaseData } from './hooks/useFirebaseData';
import { Header } from './components/Header';
import { Sidebar, ActiveTab } from './components/Sidebar';
import { DigitalTwin } from './components/DigitalTwin';
import { AICopilot } from './components/AICopilot';
import { NotificationCenter } from './components/NotificationCenter';
import { RoleDashboard } from './components/RoleDashboard';

import { SocietyManagement } from './components/modules/SocietyManagement';
import { WaterManagement } from './components/modules/WaterManagement';
import { ElectricityManagement } from './components/modules/ElectricityManagement';
import { AISecurity } from './components/modules/AISecurity';
import { PaymentsModule } from './components/modules/PaymentsModule';
import { IoTManagement } from './components/modules/IoTManagement';
import { PhysicalPrototypeView } from './components/modules/PhysicalPrototypeView';
import { ExecutiveAnalytics } from './components/modules/ExecutiveAnalytics';
import { SovereignRoleManager } from './components/SovereignRoleManager';
import { ExportReportsView } from './components/modules/ExportReportsView';
import { SkylineSolarEnergyDashboard } from './components/modules/SkylineSolarEnergyDashboard';
import { GreenviewGardenIrrigation } from './components/modules/GreenviewGardenIrrigation';
import { Esp32SensorMonitoringModule } from './components/modules/Esp32SensorMonitoringModule';
import { GoogleWorkspaceHub } from './components/GoogleWorkspaceHub';

import { fetchHardwareState } from './services/api';
import { RemoteCameraBroadcaster } from './components/RemoteCameraBroadcaster';
import { MobileCameraPairingScreen } from './components/MobileCameraPairingScreen';
import { VisitorQRCodePass } from './components/VisitorQRCodePass';
import { AuthPortal } from './components/AuthPortal';
import { GlobalCommandCenter } from './components/GlobalCommandCenter';
import { DemoAccount, DEMO_ACCOUNTS, getActiveSessionUser, clearActiveSessionUser } from './data/demoAccounts';
import { getSocietyDataset, ALL_SOCIETIES } from './data/societiesData';
import { ShieldAlert, CheckCircle2, X } from 'lucide-react';
import { getPublicAppOrigin } from './utils/urlUtils';
import { ref, onValue, off } from 'firebase/database';
import { sensorRtdb, rtdb, ESP32_DEVICE_PATH } from './lib/firebase';
import { normalizeESP32Data } from './types';

export default function App() {
  const [activeSessionUser, setActiveSessionUser] = useState<DemoAccount | null>(() => {
    return getActiveSessionUser();
  });
  const [activeSocietyId, setActiveSocietyId] = useState<string>(() => {
    return activeSessionUser?.societyId || 'nexus-heights';
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>(() => {
    if (activeSessionUser?.role === 'SUPER_ADMIN') {
      return 'GLOBAL_COMMAND_CENTER';
    }
    return activeSessionUser ? activeSessionUser.defaultTab : 'ROLE_DASHBOARD';
  });
  const [currentRole, setCurrentRole] = useState<UserRole>(() => activeSessionUser ? activeSessionUser.role : 'SOCIETY_ADMIN');
  const [syncStatus, setSyncStatus] = useState<'SYNCED' | 'CACHED'>('SYNCED');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Check if opened directly in Broadcaster mode (e.g. scanned from phone QR code or pair mode)
  const urlParams = new URLSearchParams(window.location.search);
  const broadcastMode = urlParams.get('mode') === 'broadcast' || urlParams.get('mode') === 'pair';
  const broadcastCamId = urlParams.get('camId');
  const broadcastCamName = urlParams.get('name') || 'Remote Camera';
  const broadcastLocation = urlParams.get('loc') || 'Remote Node';
  const broadcastTower = urlParams.get('tower') || 'TOWER_B';

  // Check if opened directly as a Mobile Digital Visitor Pass
  const isPassMode = urlParams.get('mode') === 'pass' || urlParams.get('passCode') !== null;
  const passCodeParam = urlParams.get('code') || urlParams.get('passCode') || 'NX-7821';
  const passVisitorName = urlParams.get('name') || 'Guest Visitor';
  const passFlatNumber = urlParams.get('flat') || 'A-101';
  const passHostName = urlParams.get('host') || 'Resident';
  const passValidUntil = urlParams.get('until') || new Date(Date.now() + 4 * 3600 * 1000).toISOString();
  const passVisitorType = (urlParams.get('type') || 'GUEST') as VisitorLog['visitorType'];

  // Firebase Real-time Firestore State Hook
  const {
    currentUser,
    firestoreConnected,
    buildings,
    flats,
    complaints,
    visitorLogs,
    alerts,
    invoices,
    amenities,
    iotDevices,
    setComplaints,
    setVisitorLogs,
    setAlerts,
    setInvoices,
    setAmenities,
    setIotDevices,
    addComplaint: handleAddComplaint,
    addAmenityBooking: handleBookAmenity,
    addVisitorPass: handleAddVisitorPass,
    addSecurityAlert: handleAddSecurityAlert,
    resolveAlert: handleResolveAlert,
    payInvoice: handlePayInvoice,
    calibrateDevice: handleCalibrateDevice,
  } = useFirebaseData();

  // Randomly toggle network instability for demonstration
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.8) {
        setSyncStatus(prev => prev === 'SYNCED' ? 'CACHED' : 'SYNCED');
      }
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const [aiCopilotOpen, setAiCopilotOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);

  // Smart Parking persistent state
  const [parkingSlots, setParkingSlots] = useState<ParkingSlot[]>(() => {
    const saved = localStorage.getItem('nexus_smart_parking_slots');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved parking slots', e);
      }
    }
    return INITIAL_PARKING_SLOTS;
  });

  const handleUpdateParkingSlot = (updatedSlot: ParkingSlot) => {
    setParkingSlots((prev) => {
      const next = prev.map((s) => (s.id === updatedSlot.id ? updatedSlot : s));
      try {
        localStorage.setItem('nexus_smart_parking_slots', JSON.stringify(next));
      } catch (e) {
        console.error('Failed to persist parking slots', e);
      }
      return next;
    });
  };

  const [selectedParkingSlotIdForTwin, setSelectedParkingSlotIdForTwin] = useState<string | null>(null);

  const handleOpenDigitalTwinWithParkingSlot = (slotId?: string) => {
    if (slotId) {
      setSelectedParkingSlotIdForTwin(slotId);
    }
    setActiveTab('DIGITAL_TWIN');
  };

  const handleAuthenticated = (account: DemoAccount, targetTab?: ActiveTab) => {
    setActiveSessionUser(account);
    setCurrentRole(account.role);
    const assignedSociety = account.societyId || 'nexus-heights';
    setActiveSocietyId(assignedSociety);
    if (account.role === 'SUPER_ADMIN') {
      setActiveTab(targetTab || 'GLOBAL_COMMAND_CENTER');
    } else {
      setActiveTab(targetTab || account.defaultTab || 'ROLE_DASHBOARD');
    }
  };

  const handleSignOut = () => {
    clearActiveSessionUser();
    setActiveSessionUser(null);
    setCurrentRole('SOCIETY_ADMIN');
    setActiveSocietyId('nexus-heights');
    setActiveTab('ROLE_DASHBOARD');
  };

  // Switch to role dashboard when user changes role
  const handleVoiceCommand = (cmd: string) => {
    if (cmd.includes('open gate') || cmd.includes('gate open')) {
      setGateOpen(true);
      setActiveTab('PHYSICAL_PROTOTYPE');
    } else if (cmd.includes('report leak') || cmd.includes('leak')) {
      setWaterLeakActive(true);
      setWaterTelemetry(prev => ({ ...prev, leakDetected: true }));
      setActiveTab('PHYSICAL_PROTOTYPE');
    } else if (cmd.includes('view analytics') || cmd.includes('analytics')) {
      setActiveTab('EXECUTIVE_ANALYTICS');
    } else if (cmd.includes('security') || cmd.includes('visitor')) {
      setActiveTab('AI_SECURITY');
    } else if (cmd.includes('device') || cmd.includes('iot')) {
      setActiveTab('IOT_MANAGEMENT');
    }
  };

  const handleRoleChange = (role: UserRole) => {
    setCurrentRole(role);
    if (role === 'SUPER_ADMIN' && activeSocietyId === 'ALL') {
      setActiveTab('GLOBAL_COMMAND_CENTER');
    } else {
      setActiveTab('ROLE_DASHBOARD');
    }
    setIsMobileMenuOpen(false);
  };

  // Hardware & Simulation State
  const [gateOpen, setGateOpen] = useState(false);
  const [waterLeakActive, setWaterLeakActive] = useState(true);
  const [pumpRunning, setPumpRunning] = useState(false);
  const [hardwareOnline, setHardwareOnline] = useState(true);

  const [flatLights, setFlatLights] = useState<Record<string, boolean>>({
    flatA101: true,
    flatA102: false,
    flatA201: true,
    flatA202: true,
    flatB101: false,
    flatC301: true,
  });

  // Datasets
  const [waterTelemetry, setWaterTelemetry] = useState(INITIAL_WATER_TELEMETRY);
  const [powerTelemetry] = useState(INITIAL_POWER_TELEMETRY);
  const [digitalTwinObjects] = useState<DigitalTwinObject[]>(INITIAL_DIGITAL_TWIN_OBJECTS);

  const [selectedTwinObject, setSelectedTwinObject] = useState<DigitalTwinObject | null>(null);

  // Scoped datasets based on active society selection
  const isCustomSociety = activeSocietyId !== 'ALL' && activeSocietyId !== 'nexus-heights';
  const customSocietyData = isCustomSociety ? getSocietyDataset(activeSocietyId) : null;

  const currentBuildings = customSocietyData ? customSocietyData.buildings : buildings;
  const currentFlats = customSocietyData ? customSocietyData.flats : flats;
  const currentComplaints = customSocietyData ? customSocietyData.complaints : complaints;
  const currentVisitors = customSocietyData ? customSocietyData.visitors : visitorLogs;
  const currentAlerts = customSocietyData ? customSocietyData.alerts : alerts;
  const currentInvoices = customSocietyData ? customSocietyData.invoices : invoices;
  const currentAmenities = customSocietyData ? customSocietyData.amenities : amenities;
  const currentIotDevices = customSocietyData ? customSocietyData.devices : iotDevices;
  const currentParkingSlots = customSocietyData ? customSocietyData.parkingSlots : parkingSlots;
  const currentWaterTelemetry = customSocietyData ? customSocietyData.water : waterTelemetry;
  const currentPowerTelemetry = customSocietyData ? customSocietyData.power : powerTelemetry;
  const currentDigitalTwinObjects = customSocietyData ? customSocietyData.twinObjects : digitalTwinObjects;

  // Poll Express Hardware State
  useEffect(() => {
    const interval = setInterval(async () => {
      const hw = await fetchHardwareState();
      if (hw) {
        setHardwareOnline(true);
        if (hw.esp32MainGate) {
          setGateOpen(hw.esp32MainGate.gateState === 'OPEN');
        }
      }
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Real-time synchronization with Firebase Realtime Database (test123-b1f7d-default-rtdb)
  useEffect(() => {
    const targetDb = sensorRtdb || rtdb;
    if (!targetDb) return;

    const deviceRef = ref(targetDb, ESP32_DEVICE_PATH);
    const unsub = onValue(
      deviceRef,
      (snapshot) => {
        const raw = snapshot.val() as Record<string, unknown> | null;
        if (!raw) return;
        const normalized = normalizeESP32Data(raw);
        if (!normalized) return;

        // Synchronize community water telemetry from live ESP32 readings
        setWaterTelemetry((prev) => ({
          ...prev,
          mainInflowRate: normalized.flowRate > 0 ? normalized.flowRate : prev.mainInflowRate,
          overheadTankLevel: normalized.waterStoragePercentage > 0 ? normalized.waterStoragePercentage : prev.overheadTankLevel,
          pressureBar: normalized.pressureBar > 0 ? normalized.pressureBar : prev.pressureBar,
        }));

        // If fire is detected on hardware, automatically add critical alert
        if (normalized.fireDetected) {
          setAlerts((prev) => {
            if (prev.some((a) => a.id === 'alert-esp32-fire')) return prev;
            return [
              {
                id: 'alert-esp32-fire',
                title: 'CRITICAL: Flame Detected by ESP32-001',
                type: 'EMERGENCY_BUTTON',
                severity: 'CRITICAL',
                location: 'Tower B - Flat 101 (ESP32 Sensor Node)',
                timestamp: new Date().toLocaleTimeString(),
                resolved: false,
                details: 'CRITICAL: Flame detected by hardware sensor ESP32-001 in test123-b1f7d RTDB! Loud siren sounding.',
              },
              ...prev,
            ];
          });
        }
      },
      (error) => {
        console.warn('Firebase RTDB listener notice:', error);
      }
    );

    return () => {
      off(deviceRef);
      unsub();
    };
  }, []);

  // Trigger Filter Maintenance Alert for Maintenance Staff
  useEffect(() => {
    if (currentRole === 'MAINTENANCE_STAFF') {
      const alertId = 'alt-rwh-filter-001';
      setAlerts((prev) => {
        if (!prev.find((a) => a.id === alertId)) {
          return [
            {
              id: alertId,
              title: 'RWH Filter Maintenance Required',
              severity: 'MEDIUM',
              type: 'SYSTEM_INSPECTION',
              location: 'Underground RWH Tank',
              timestamp: 'Just now',
              resolved: false,
              details: 'Rainwater harvesting tank has reached 78% capacity. Multi-stage filtration requires inspection and backwashing to maintain throughput.',
            },
            ...prev,
          ];
        }
        return prev;
      });
    }
  }, [currentRole]);

  const unreadAlertsCount = (currentAlerts || []).filter((a) => !a?.resolved).length;

  if (broadcastMode) {
    return (
      <MobileCameraPairingScreen
        initialCamId={broadcastCamId}
        initialCamName={broadcastCamName}
        initialLocation={broadcastLocation}
        initialTower={broadcastTower}
        onExit={() => {
          window.location.href = getPublicAppOrigin() + window.location.pathname;
        }}
      />
    );
  }

  if (isPassMode) {
    return (
      <div className="min-h-screen w-screen bg-[#060a12] flex flex-col items-center justify-center p-4 overflow-y-auto">
        <div className="max-w-md w-full my-auto py-6">
          <VisitorQRCodePass
            pass={{
              passCode: passCodeParam,
              visitorName: passVisitorName,
              flatNumber: passFlatNumber,
              hostResidentName: passHostName,
              visitorType: passVisitorType,
              status: 'EXPECTED',
              validUntil: passValidUntil,
              validFrom: new Date().toISOString(),
              durationHours: 4,
            }}
            onSimulateGateScan={async () => {
              setGateOpen(true);
              setTimeout(() => setGateOpen(false), 5000);
            }}
          />
        </div>
      </div>
    );
  }

  // If no active session user, display dedicated Auth & Role Portal
  if (!activeSessionUser) {
    return (
      <AuthPortal
        onAuthenticated={handleAuthenticated}
        firestoreConnected={firestoreConnected}
        onAlertGenerated={handleAddSecurityAlert}
      />
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen bg-[#070b12] font-sans antialiased text-slate-100 overflow-hidden select-none">
      {/* Top Header Bar */}
      <Header
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        activeSocietyId={activeSocietyId}
        onSelectSociety={(socId) => {
          setActiveSocietyId(socId);
          if (socId === 'ALL') {
            setActiveTab('GLOBAL_COMMAND_CENTER');
          }
        }}
        onToggleAICopilot={() => setAiCopilotOpen(!aiCopilotOpen)}
        unreadAlertsCount={unreadAlertsCount}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onEmergencyBroadcast={() => setEmergencyModalOpen(true)}
        hardwareOnline={hardwareOnline}
        syncStatus={syncStatus}
        onVoiceCommand={handleVoiceCommand}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        currentUser={currentUser}
        activeSessionUser={activeSessionUser}
        onSignOut={handleSignOut}
        firestoreConnected={firestoreConnected}
      />

      {/* Main OS Body: Sidebar + Active Module View */}
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            setIsMobileMenuOpen(false);
          }}
          unreadAlertsCount={unreadAlertsCount}
          currentRole={currentRole}
          onRoleChange={handleRoleChange}
          isMobileMenuOpen={isMobileMenuOpen}
          onCloseMobileMenu={() => setIsMobileMenuOpen(false)}
          activeSessionUser={activeSessionUser}
          onSignOut={handleSignOut}
        />

        <main className="flex-1 overflow-y-auto relative bg-[#070b12]">
          {activeTab === 'GLOBAL_COMMAND_CENTER' && (
            <GlobalCommandCenter
              onSelectSociety={(socId) => {
                setActiveSocietyId(socId);
                if (socId === 'ALL') {
                  setActiveTab('GLOBAL_COMMAND_CENTER');
                } else {
                  setActiveTab('ROLE_DASHBOARD');
                }
              }}
              onOpenDigitalTwin={(socId) => {
                if (socId) setActiveSocietyId(socId);
                setActiveTab('DIGITAL_TWIN');
              }}
              activeAlerts={currentAlerts}
              onResolveAlert={handleResolveAlert}
              onEmergencyBroadcast={() => setEmergencyModalOpen(true)}
            />
          )}

          {activeTab === 'ROLE_DASHBOARD' && (
            <RoleDashboard
              userRole={currentRole}
              buildings={currentBuildings}
              flats={currentFlats}
              invoices={currentInvoices}
              visitors={currentVisitors}
              alerts={currentAlerts}
              complaints={currentComplaints}
              amenities={currentAmenities}
              iotDevices={currentIotDevices}
              onTabChange={setActiveTab}
              onPayInvoice={handlePayInvoice}
              onAddComplaint={handleAddComplaint}
              onBookAmenity={handleBookAmenity}
              activeSessionUser={activeSessionUser}
              onResolveAlert={handleResolveAlert}
              onAddSecurityAlert={handleAddSecurityAlert}
            />
          )}

          {activeTab === 'ESP32_SENSOR_MONITOR' && (
            <Esp32SensorMonitoringModule
              activeSessionUser={activeSessionUser}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'USER_ROLES_APPROVAL' && (
            <SovereignRoleManager
              flats={currentFlats}
              onAlertGenerated={handleAddSecurityAlert}
              currentRole={currentRole}
            />
          )}

          {activeTab === 'DIGITAL_TWIN' && (
            ['RESIDENT', 'VISITOR'].includes(currentRole) ? (
              <div className="p-8 text-center space-y-4 max-w-md mx-auto my-12 bg-slate-900 border border-slate-800 rounded-3xl text-slate-300">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-white">Restricted Access</h2>
                <p className="text-xs text-slate-400">
                  The 3D Campus Digital Twin is restricted to administrative and engineering personnel (Super Admin, Society Admin, Facility Manager).
                </p>
                <button
                  onClick={() => setActiveTab('ROLE_DASHBOARD')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition"
                >
                  Return to Dashboard
                </button>
              </div>
            ) : (
              <DigitalTwin
                societyId={activeSocietyId}
                objects={currentDigitalTwinObjects}
                onSelectObject={setSelectedTwinObject}
                selectedObject={selectedTwinObject}
                gateOpen={gateOpen}
                waterLeakActive={waterLeakActive}
                buildings={currentBuildings}
                flats={currentFlats}
                alerts={currentAlerts}
                parkingSlots={currentParkingSlots}
                selectedParkingSlotId={selectedParkingSlotIdForTwin}
                onSelectParkingSlot={(slot) => setSelectedParkingSlotIdForTwin(slot ? slot.id : null)}
              />
            )
          )}

          {activeTab === 'SOCIETY_MANAGEMENT' && (
            <SocietyManagement
              buildings={currentBuildings}
              flats={currentFlats}
              complaints={currentComplaints}
              amenities={currentAmenities}
              userRole={currentRole}
              onAddComplaint={handleAddComplaint}
              onBookAmenity={handleBookAmenity}
            />
          )}

          {activeTab === 'WATER_MANAGEMENT' && (
            <WaterManagement
              telemetry={currentWaterTelemetry}
              buildings={currentBuildings}
              pumpRunning={pumpRunning}
              onTriggerPumpOverride={setPumpRunning}
            />
          )}

          {activeTab === 'ELECTRICITY_MANAGEMENT' && (
            <ElectricityManagement
              telemetry={currentPowerTelemetry}
              buildings={currentBuildings}
            />
          )}

          {activeTab === 'AI_SECURITY' && (
            ['RESIDENT', 'VISITOR'].includes(currentRole) ? (
              <div id="security-restricted-container" className="p-8 text-center space-y-4 max-w-md mx-auto my-12 bg-slate-900 border border-slate-800 rounded-3xl text-slate-300">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-white">Security Guard Console Restricted</h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  The AI Security, CCTV Surveillance Grid, Face Recognition AI, and Servo Gate Barrier controls are strictly designated for On-Duty Security Guards and Security Administrators.
                </p>
                <div className="pt-2">
                  <button
                    id="btn-return-resident-dashboard"
                    onClick={() => setActiveTab('ROLE_DASHBOARD')}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs transition"
                  >
                    Return to Resident Portal
                  </button>
                </div>
              </div>
            ) : (
              <AISecurity
                visitorLogs={currentVisitors}
                alerts={currentAlerts}
                gateOpen={gateOpen}
                onToggleGate={setGateOpen}
                onAddVisitorPass={handleAddVisitorPass}
                parkingSlots={currentParkingSlots}
                onUpdateParkingSlot={handleUpdateParkingSlot}
                onOpenDigitalTwin={handleOpenDigitalTwinWithParkingSlot}
                currentUserRole={currentRole}
                currentResidentFlat={activeSessionUser?.flatNumber || 'A-101'}
                onSelectSlotForTwin={(slotId) => setSelectedParkingSlotIdForTwin(slotId)}
                selectedSlotId={selectedParkingSlotIdForTwin}
                onResolveAlert={handleResolveAlert}
                onAddSecurityAlert={handleAddSecurityAlert}
              />
            )
          )}

          {activeTab === 'PAYMENTS' && (
            <PaymentsModule
              invoices={currentInvoices}
              onPayInvoice={handlePayInvoice}
              onAddSecurityAlert={handleAddSecurityAlert}
              activeSocietyId={activeSocietyId}
              currentUserRole={currentRole}
              currentResidentFlat={activeSessionUser?.flatNumber || 'A-101'}
              currentResidentName={activeSessionUser?.name || 'Resident'}
            />
          )}

          {activeTab === 'GOOGLE_WORKSPACE' && (
            <GoogleWorkspaceHub
              currentRole={currentRole}
              activeSocietyName={
                activeSocietyId === 'nexus-heights'
                  ? 'Nexus Heights Smart Community'
                  : activeSocietyId === 'skyline-residency'
                  ? 'Skyline Residency'
                  : 'Greenview Eco-Enclave'
              }
              buildings={currentBuildings}
              flats={currentFlats}
              complaints={currentComplaints}
              amenities={currentAmenities}
            />
          )}

          {activeTab === 'IOT_MANAGEMENT' && (
            <IoTManagement
              devices={currentIotDevices}
              onTriggerCalibration={handleCalibrateDevice}
            />
          )}

          {activeTab === 'PHYSICAL_PROTOTYPE' && (
            <PhysicalPrototypeView
              waterLeakActive={waterLeakActive}
              onSimulateLeakToggle={() => {
                const next = !waterLeakActive;
                setWaterLeakActive(next);
                setWaterTelemetry((prev) => ({ ...prev, leakDetected: next }));
              }}
              gateOpen={gateOpen}
              onToggleGate={setGateOpen}
              flatLights={flatLights}
              onToggleFlatLight={(flatKey) =>
                setFlatLights((prev) => ({ ...prev, [flatKey]: !prev[flatKey] }))
              }
            />
          )}

          {activeTab === 'EXECUTIVE_ANALYTICS' && (
            <ExecutiveAnalytics currentRole={currentRole} />
          )}

          {activeTab === 'REPORTS' && <ExportReportsView />}

          {activeTab === 'SKYLINE_SOLAR_DASHBOARD' && (
            <SkylineSolarEnergyDashboard
              onTriggerAlert={(title, details, severity) => {
                handleAddSecurityAlert({
                  title,
                  details,
                  severity,
                  type: 'SYSTEM_INSPECTION',
                  location: 'Skyline Residency Solar Array',
                  timestamp: 'Just now',
                });
              }}
            />
          )}

          {activeTab === 'GREENVIEW_GARDEN_IRRIGATION' && (
            <GreenviewGardenIrrigation
              onTriggerAlert={(title, details, severity) => {
                handleAddSecurityAlert({
                  title,
                  details,
                  severity,
                  type: 'SYSTEM_INSPECTION',
                  location: 'Greenview Enclave Botanical Network',
                  timestamp: 'Just now',
                });
              }}
            />
          )}
        </main>
      </div>

      {/* AI Copilot Drawer */}
      <AICopilot
        isOpen={aiCopilotOpen}
        onClose={() => setAiCopilotOpen(false)}
        userRole={currentRole}
        activeSocietyId={activeSocietyId}
        activeSessionUser={activeSessionUser}
        buildings={currentBuildings}
        flats={currentFlats}
        waterTelemetry={currentWaterTelemetry}
        powerTelemetry={currentPowerTelemetry}
        gateOpen={gateOpen}
        waterLeakActive={waterLeakActive}
        hardwareOnline={hardwareOnline}
        visitors={currentVisitors}
        complaints={currentComplaints}
        alerts={currentAlerts}
        amenities={currentAmenities}
        parkingSlots={currentParkingSlots}
        iotDevices={currentIotDevices}
        digitalTwinObjects={currentDigitalTwinObjects}
        onNavigateTab={(tab) => setActiveTab(tab)}
        onSelectTwinObject={(obj) => {
          setSelectedTwinObject(obj);
          setActiveTab('DIGITAL_TWIN');
        }}
        onOpenGate={() => setGateOpen(true)}
        onCloseGate={() => setGateOpen(false)}
        onToggleLeak={(active) => {
          setWaterLeakActive(active);
          setWaterTelemetry((prev) => ({ ...prev, leakDetected: active }));
        }}
        onAddComplaint={handleAddComplaint}
        onBookAmenity={handleBookAmenity}
        onResolveAlert={handleResolveAlert}
      />

      {/* Notification Center Drawer */}
      <NotificationCenter
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        alerts={currentAlerts}
        onResolveAlert={handleResolveAlert}
      />

      {/* Emergency Broadcast Modal */}
      {emergencyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-red-950/90 border border-red-800 rounded-2xl max-w-lg w-full p-6 text-white space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center space-x-3 text-red-400 border-b border-red-800/80 pb-3">
              <ShieldAlert className="w-8 h-8 animate-bounce" />
              <div>
                <h3 className="font-bold text-base text-white">EMERGENCY COMMUNITY BROADCAST</h3>
                <p className="text-xs text-red-300/80">Mass Push Notification, In-App Siren & Gate Auto-Unlock</p>
              </div>
            </div>

            <p className="text-xs text-red-200 leading-relaxed">
              Triggering an emergency broadcast will send high-priority alerts to all 96 residents, sound gate sirens, and automatically raise the SG90 Servo barrier arm for emergency vehicles.
            </p>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setEmergencyModalOpen(false)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setGateOpen(true);
                  setEmergencyModalOpen(false);
                  alert('Emergency Broadcast Sent & Main Gate Barrier Disengaged!');
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-red-950/60"
              >
                Broadcast Emergency Alert Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
