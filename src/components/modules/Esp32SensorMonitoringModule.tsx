import React, { useState, useEffect, useCallback } from 'react';
import { apiUrl } from '../../platform/apiBase';
import {
  Zap,
  Droplets,
  Gauge,
  Flame,
  ShieldCheck,
  AlertTriangle,
  Radio,
  Wifi,
  WifiOff,
  RefreshCw,
  Clock,
  Sliders,
  FileCode,
  Send,
  Database,
  CheckCircle2,
  X,
  Copy,
  Check,
  Activity,
  Maximize2,
  Info,
  Calendar,
  Layers,
  Thermometer,
  Eye,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import {
  fetchLatestEsp32Reading,
  fetchEsp32History,
  fetchEsp32MonthlyPower,
  fetchEsp32TankConfig,
  updateEsp32TankConfig,
  sendTestEsp32Reading,
  fetchLivePackets,
  toggleTelemetrySimulation,
  ESP32LatestResponse,
} from '../../services/esp32Api';
import { ESP32SensorReading, ESP32MonthlyPowerSummary, ESP32Device } from '../../types';
import { DemoAccount } from '../../data/demoAccounts';
import { NexusSensorDashboard } from '../sensorMonitor/NexusSensorDashboard';

interface Esp32SensorMonitoringModuleProps {
  activeSessionUser?: DemoAccount | null;
  onNavigateTab?: (tab: any) => void;
}

export const Esp32SensorMonitoringModule: React.FC<Esp32SensorMonitoringModuleProps> = ({
  activeSessionUser,
  onNavigateTab,
}) => {
  const deviceId = 'ESP32-HARSH-001';

  // Active View Mode: Defaults to the 4-Flat Community Sensor Dashboard (Nexus Readings)
  const [activeViewMode, setActiveViewMode] = useState<'FOUR_FLAT_MONITOR' | 'HARDWARE_DIAGNOSTICS'>('FOUR_FLAT_MONITOR');

  // State
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deviceInfo, setDeviceInfo] = useState<ESP32LatestResponse['device'] | null>(null);
  const [latestReading, setLatestReading] = useState<ESP32SensorReading | null>(null);
  const [monthlyPower, setMonthlyPower] = useState<ESP32MonthlyPowerSummary | null>(null);
  const [history, setHistory] = useState<ESP32SensorReading[]>([]);
  const [pressureUnit, setPressureUnit] = useState<'bar' | 'PSI'>('bar');
  const [selectedChartTab, setSelectedChartTab] = useState<'POWER' | 'WATER' | 'PRESSURE' | 'STORAGE_QUALITY'>('POWER');
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showCodeModal, setShowCodeModal] = useState(false);
  const [showTestConsole, setShowTestConsole] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [copiedDeviceId, setCopiedDeviceId] = useState(false);
  const [testDispatching, setTestDispatching] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [isSimulationActive, setIsSimulationActive] = useState(false);
  const [sseActive, setSseActive] = useState(false);

  // Derive active Ingestion Endpoint URL
  const [ingestUrl, setIngestUrl] = useState<string>(
    'https://ais-dev-rqkqgca7msicfhkaptrifn-351242937224.asia-southeast1.run.app/api/esp32/telemetry'
  );
  const apiKey = 'esp32_harsh_sec_9941a87b';

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location?.origin) {
      setIngestUrl(`${window.location.origin}/api/esp32/telemetry`);
    }
  }, []);

  // Tank configuration form state
  const [tankHeightInput, setTankHeightInput] = useState(100);
  const [tankCapacityInput, setTankCapacityInput] = useState(1000);
  const [turbiditySlopeInput, setTurbiditySlopeInput] = useState(-1120.4);
  const [turbidityInterceptInput, setTurbidityInterceptInput] = useState(5742.3);

  // Test console form state
  const [testVoltage, setTestVoltage] = useState(230.2);
  const [testCurrent, setTestCurrent] = useState(5.4);
  const [testPower, setTestPower] = useState(1243.5);
  const [testEnergy, setTestEnergy] = useState(42.7);
  const [testFlowRate, setTestFlowRate] = useState(4.82);
  const [testTotalWater, setTestTotalWater] = useState(128.4);
  const [testPressure, setTestPressure] = useState(2.8);
  const [testFireDetected, setTestFireDetected] = useState(false);
  const [testStoragePct, setTestStoragePct] = useState(78);
  const [testTurbidityRaw, setTestTurbidityRaw] = useState(1850);
  const [testTurbidityVoltage, setTestTurbidityVoltage] = useState(1.49);

  // Fetch all telemetry data
  const loadTelemetryData = useCallback(async (showIndicator = false) => {
    if (showIndicator) setRefreshing(true);
    try {
      const [latestRes, historyRes, monthlyRes] = await Promise.all([
        fetchLatestEsp32Reading(deviceId),
        fetchEsp32History(deviceId, 60),
        fetchEsp32MonthlyPower(deviceId),
      ]);

      if (latestRes && latestRes.success) {
        setDeviceInfo(latestRes.device);
        setLatestReading(latestRes.latestReading);
        if (latestRes.device?.tankConfig) {
          setTankHeightInput(latestRes.device.tankConfig.tankHeightCm);
          setTankCapacityInput(latestRes.device.tankConfig.tankCapacityLiters);
          if (latestRes.device.tankConfig.pressureUnit) {
            setPressureUnit(latestRes.device.tankConfig.pressureUnit);
          }
        }
      }

      if (historyRes && historyRes.success) {
        setHistory(historyRes.history);
      }

      if (monthlyRes) {
        setMonthlyPower(monthlyRes);
      }
    } catch (err) {
      console.error('Failed to load ESP32 telemetry:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [deviceId]);

  useEffect(() => {
    loadTelemetryData();
    // Poll every 2 seconds for live ESP32 updates
    const interval = setInterval(() => {
      loadTelemetryData(false);
    }, 2000);

    // Real-Time SSE Stream
    let eventSource: EventSource | null = null;
    try {
      eventSource = new EventSource(apiUrl('/api/esp32/stream'));
      eventSource.onopen = () => setSseActive(true);
      eventSource.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === 'TELEMETRY_UPDATE' && payload.reading) {
            setLatestReading(payload.reading);
            setHistory((prev) => {
              const next = [...prev, payload.reading];
              return next.length > 60 ? next.slice(-60) : next;
            });
            setDeviceInfo((prev) =>
              prev
                ? {
                    ...prev,
                    isLive: true,
                    status: 'ONLINE',
                    lastSeen: payload.reading.timestamp,
                    secondsAgo: 0,
                  }
                : prev
            );
          }
        } catch {}
      };
      eventSource.onerror = () => setSseActive(false);
    } catch (e) {
      console.warn('SSE not initialized:', e);
    }

    return () => {
      clearInterval(interval);
      if (eventSource) eventSource.close();
    };
  }, [loadTelemetryData]);

  const handleToggleSimulation = async () => {
    const nextState = !isSimulationActive;
    const res = await toggleTelemetrySimulation(nextState, 2500);
    if (res && res.success) {
      setIsSimulationActive(nextState);
      loadTelemetryData(true);
    }
  };

  // Handle Tank Config Save
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateEsp32TankConfig({
      deviceId,
      tankHeightCm: Number(tankHeightInput),
      tankCapacityLiters: Number(tankCapacityInput),
      turbiditySlope: Number(turbiditySlopeInput),
      turbidityIntercept: Number(turbidityInterceptInput),
      pressureUnit,
    });
    setShowConfigModal(false);
    loadTelemetryData(true);
  };

  // Handle Dispatch Test Packet
  const handleDispatchTestReading = async () => {
    setTestDispatching(true);
    setTestResult(null);
    try {
      const payload = {
        deviceId,
        voltage: Number(testVoltage),
        current: Number(testCurrent),
        power: Number(testPower),
        energy: Number(testEnergy),
        flowRate: Number(testFlowRate),
        totalWater: Number(testTotalWater),
        pressure: Number(testPressure),
        fireDetected: Boolean(testFireDetected),
        waterStoragePercentage: Number(testStoragePct),
        waterLevel: Math.round((Number(testStoragePct) / 100) * tankCapacityInput),
        turbidityRaw: Number(testTurbidityRaw),
        turbidityVoltage: Number(testTurbidityVoltage),
      };

      const res = await sendTestEsp32Reading(payload);
      if (res && res.success) {
        setTestResult('Telemetry reading ingested into database successfully!');
        await loadTelemetryData(true);
      } else {
        setTestResult('Failed to dispatch reading');
      }
    } catch (err: any) {
      setTestResult(`Error: ${err.message || 'Dispatch failed'}`);
    } finally {
      setTestDispatching(false);
    }
  };

  // Format Pressure
  const displayPressure = latestReading
    ? pressureUnit === 'bar'
      ? `${latestReading.pressure.toFixed(2)} bar`
      : `${(latestReading.pressure * 14.5038).toFixed(1)} PSI`
    : 'No Data';

  // Format Water Quality NTU
  const displayNTU = latestReading?.waterQualityText
    ? `${latestReading.waterQualityText} (${latestReading.turbidityVoltage?.toFixed(3) || '1.368'} V)`
    : latestReading?.turbidityNTU !== undefined && latestReading?.turbidityNTU !== null
    ? `${latestReading.turbidityNTU.toFixed(1)} NTU`
    : latestReading?.turbidityVoltage !== undefined
    ? `${Math.max(0, Math.round(-1120.4 * Math.pow(latestReading.turbidityVoltage, 2) + 5742.3 * latestReading.turbidityVoltage - 4352.9))} NTU (est)`
    : 'N/A';

  const waterQualityBadge = latestReading
    ? latestReading.waterQualityText
      ? latestReading.waterQualityText.toLowerCase().includes('dirty') || latestReading.turbidityVoltage < 2.0
        ? { label: `${latestReading.waterQualityText} (Action Needed / Low Voltage)`, color: 'text-rose-400 bg-rose-950/70 border-rose-800' }
        : { label: `${latestReading.waterQualityText} (Clear / Potable)`, color: 'text-emerald-400 bg-emerald-950/70 border-emerald-800' }
      : (latestReading.turbidityNTU || 12.8) < 15
      ? { label: 'Clear / Drinking Quality', color: 'text-emerald-400 bg-emerald-950/70 border-emerald-800' }
      : (latestReading.turbidityNTU || 12.8) < 50
      ? { label: 'Moderate / Domestic Use', color: 'text-sky-400 bg-sky-950/70 border-sky-800' }
      : { label: 'Turbid / Filtration Needed', color: 'text-rose-400 bg-rose-950/70 border-rose-800' }
    : { label: 'Offline', color: 'text-slate-500 bg-slate-900 border-slate-800' };

  // Chart Data preparation
  const chartData = history.map((item, idx) => {
    const time = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    return {
      name: time,
      timestamp: item.timestamp,
      voltage: item.voltage,
      current: item.current,
      power: item.power,
      energy: item.energy,
      flowRate: item.flowRate,
      totalWater: item.totalWater,
      pressureBar: item.pressure,
      pressurePsi: Number((item.pressure * 14.5038).toFixed(1)),
      waterStoragePct: item.waterStoragePercentage,
      waterLevelLiters: item.waterLevel,
      turbidityRaw: item.turbidityRaw,
      turbidityVoltage: item.turbidityVoltage,
      turbidityNTU: item.turbidityNTU || 12.8,
      fireDetected: item.fireDetected ? 1 : 0,
    };
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 text-slate-200">
      {/* ------------------------------------------------------------- */}
      {/* TOP VIEW SWITCHER: 4-FLAT SENSOR DASHBOARD VS DIAGNOSTICS     */}
      {/* ------------------------------------------------------------- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 p-2 sm:p-2.5 rounded-2xl shadow-lg">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-thin">
          <button
            id="btn-tab-4-flat-dashboard"
            onClick={() => setActiveViewMode('FOUR_FLAT_MONITOR')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
              activeViewMode === 'FOUR_FLAT_MONITOR'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/60'
            }`}
          >
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>4-Flat Sensor Dashboard (Nexus Readings)</span>
          </button>

          <button
            id="btn-tab-diagnostics"
            onClick={() => setActiveViewMode('HARDWARE_DIAGNOSTICS')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
              activeViewMode === 'HARDWARE_DIAGNOSTICS'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/60'
            }`}
          >
            <Sliders className="w-4 h-4 text-indigo-400" />
            <span>Hardware Diagnostics & Tools</span>
          </button>
        </div>

        <div className="text-xs text-slate-400 px-2 flex items-center gap-2 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span>Firebase RTDB Stream Active</span>
        </div>
      </div>

      {activeViewMode === 'FOUR_FLAT_MONITOR' ? (
        <NexusSensorDashboard />
      ) : (
        <>
      {/* ------------------------------------------------------------- */}
      {/* 1. TOP HEADER & DEVICE STATUS BAR                            */}
      {/* ------------------------------------------------------------- */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800/90 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-800/80 font-mono font-bold">
                <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span>ESP32 Hardware Hub</span>
              </span>

              {/* LIVE vs OFFLINE Connection Indicator */}
              {deviceInfo?.isLive ? (
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/90 text-emerald-300 border border-emerald-700/80 font-semibold shadow-sm shadow-emerald-900/50">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>ESP32 Connected (Live)</span>
                  {deviceInfo.secondsAgo !== null && (
                    <span className="text-emerald-400/80 font-normal">
                      • {deviceInfo.secondsAgo}s ago
                    </span>
                  )}
                </span>
              ) : (
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/90 text-rose-300 border border-rose-800 font-semibold">
                  <WifiOff className="w-3.5 h-3.5 text-rose-400" />
                  <span>ESP32 Offline</span>
                  {deviceInfo?.lastSeen && (
                    <span className="text-rose-400/80 font-normal">
                      • Last seen {new Date(deviceInfo.lastSeen).toLocaleTimeString()}
                    </span>
                  )}
                </span>
              )}

              <span className="px-2.5 py-1 rounded-full bg-slate-800/80 text-slate-300 border border-slate-700 font-mono">
                ID: {deviceId}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Harsh Gosalia{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-cyan-300">
                ESP32 Sensor Telemetry Hub
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-400 flex items-center gap-2">
              <span>Flat B-201 • Tower B (Beta) • Dedicated Multi-Sensor Real-Time Ingestion</span>
              <span className="text-slate-600">|</span>
              <span className="font-mono text-slate-400">Database: Active Firestore & Node Cache</span>
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              id="btn-toggle-continuous-feed"
              onClick={handleToggleSimulation}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 shadow-sm ${
                isSimulationActive
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold border border-amber-400'
                  : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/40'
              }`}
              title="Continuously simulate real-time sensor updates every 2.5 seconds"
            >
              <Activity className={`w-3.5 h-3.5 ${isSimulationActive ? 'animate-spin' : 'text-amber-400'}`} />
              <span>{isSimulationActive ? 'Stop Stream' : 'Continuous Live Feed (2.5s)'}</span>
            </button>

            <button
              id="btn-refresh-esp32"
              onClick={() => loadTelemetryData(true)}
              disabled={refreshing}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition flex items-center gap-1.5 shadow-sm"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Polling...' : 'Refresh'}</span>
            </button>

            <button
              id="btn-open-tank-config"
              onClick={() => setShowConfigModal(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition flex items-center gap-1.5 shadow-sm"
            >
              <Sliders className="w-3.5 h-3.5 text-sky-400" />
              <span>Tank & Calibration</span>
            </button>

            <button
              id="btn-open-esp32-code"
              onClick={() => setShowCodeModal(true)}
              className="px-3.5 py-2 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700/80 text-xs font-semibold text-indigo-200 transition flex items-center gap-1.5 shadow-sm"
            >
              <FileCode className="w-3.5 h-3.5 text-indigo-400" />
              <span>ESP32 Arduino Code</span>
            </button>

            <button
              id="btn-open-test-dispatcher"
              onClick={() => setShowTestConsole(!showTestConsole)}
              className="px-3.5 py-2 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700/80 text-xs font-semibold text-emerald-200 transition flex items-center gap-1.5 shadow-sm"
            >
              <Send className="w-3.5 h-3.5 text-emerald-400" />
              <span>Test Dispatcher</span>
            </button>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* ESP32 HARDWARE INGESTION CREDENTIALS & SERVER URL CARD        */}
      {/* ------------------------------------------------------------- */}
      <div
        id="card-esp32-credentials"
        className="bg-gradient-to-br from-slate-900 via-indigo-950/30 to-slate-900 border border-emerald-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span>ESP32 Hardware Upload Credentials & Endpoint</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono">
                  Active Endpoint
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Use these exact credentials to POST data from your ESP32 microcontroller or HTTP client. Incoming data appears live for resident <strong className="text-slate-200">Harsh Gosalia (Flat B-201)</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-copy-curl-quick"
              onClick={() => {
                const curlCmd = `curl -X POST "${ingestUrl}" \\\n  -H "Content-Type: application/json" \\\n  -H "x-api-key: ${apiKey}" \\\n  -H "x-device-id: ESP32-HARSH-001" \\\n  -d '{"voltage":230.2,"current":5.4,"power":1243.5,"energy":42.7,"flowRate":4.82,"totalWater":128.4,"pressure":2.8,"fireDetected":false,"waterStoragePercentage":78,"turbidityRaw":1850,"turbidityVoltage":1.49}'`;
                navigator.clipboard.writeText(curlCmd);
                setCopiedCurl(true);
                setTimeout(() => setCopiedCurl(false), 2000);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 transition flex items-center gap-1.5"
            >
              {copiedCurl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copiedCurl ? 'cURL Copied!' : 'Copy cURL Test'}</span>
            </button>
          </div>
        </div>

        {/* Credentials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
          {/* Server URL */}
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-sans font-bold text-slate-300">Server Ingestion URL (POST)</span>
              <button
                id="btn-copy-url"
                onClick={() => {
                  navigator.clipboard.writeText(ingestUrl);
                  setCopiedUrl(true);
                  setTimeout(() => setCopiedUrl(false), 2000);
                }}
                className="hover:text-white text-slate-400 p-1 rounded transition"
                title="Copy Server URL"
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <div className="p-2 rounded-lg bg-slate-900 text-emerald-400 break-all select-all text-[11px] border border-slate-800">
              {ingestUrl}
            </div>
            <span className="text-[10px] text-slate-500 font-sans">HTTP POST endpoint for telemetry</span>
          </div>

          {/* Web API Key */}
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-sans font-bold text-slate-300">Web API Key</span>
              <button
                id="btn-copy-apikey"
                onClick={() => {
                  navigator.clipboard.writeText(apiKey);
                  setCopiedKey(true);
                  setTimeout(() => setCopiedKey(false), 2000);
                }}
                className="hover:text-white text-slate-400 p-1 rounded transition"
                title="Copy API Key"
              >
                {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <div className="p-2 rounded-lg bg-slate-900 text-amber-300 select-all text-[11px] border border-slate-800 flex items-center justify-between">
              <span>{apiKey}</span>
              <span className="text-[10px] text-slate-500 font-sans font-normal">Header: x-api-key</span>
            </div>
            <span className="text-[10px] text-slate-500 font-sans">Required header authentication</span>
          </div>

          {/* Device ID */}
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-sans font-bold text-slate-300">Target Device ID</span>
              <button
                id="btn-copy-deviceid"
                onClick={() => {
                  navigator.clipboard.writeText(deviceId);
                  setCopiedDeviceId(true);
                  setTimeout(() => setCopiedDeviceId(false), 2000);
                }}
                className="hover:text-white text-slate-400 p-1 rounded transition"
                title="Copy Device ID"
              >
                {copiedDeviceId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <div className="p-2 rounded-lg bg-slate-900 text-cyan-300 select-all text-[11px] border border-slate-800 flex items-center justify-between">
              <span>{deviceId}</span>
              <span className="text-[10px] text-slate-500 font-sans font-normal">Flat B-201</span>
            </div>
            <span className="text-[10px] text-slate-500 font-sans">Mapped to Harsh Gosalia account</span>
          </div>
        </div>

        {/* Quick Upload Instructions */}
        <div className="bg-slate-950/50 p-3 rounded-2xl border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>
              <strong>Upload Format:</strong> Send JSON with <code>voltage</code>, <code>current</code>, <code>power</code>, <code>energy</code>, <code>flowRate</code>, <code>totalWater</code>, <code>pressure</code>, <code>fireDetected</code>, <code>waterStoragePercentage</code>, <code>turbidityVoltage</code>.
            </span>
          </div>
          <button
            onClick={() => setShowCodeModal(true)}
            className="text-emerald-400 hover:text-emerald-300 font-semibold underline underline-offset-2 shrink-0 self-start sm:self-auto"
          >
            Open Complete ESP32 Arduino Sketch &rarr;
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 2. CRITICAL SAFETY ALERT: FIRE DETECTED BANNER                */}
      {/* ------------------------------------------------------------- */}
      {latestReading?.fireDetected && (
        <div
          id="banner-fire-alert"
          className="p-5 rounded-2xl bg-rose-950/90 border-2 border-rose-500 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-pulse shadow-2xl shadow-rose-900/60"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-rose-600 flex items-center justify-center shrink-0 shadow-lg">
              <Flame className="w-7 h-7 text-white animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-rose-600 text-[11px] font-black tracking-wider uppercase">
                  Emergency Alert
                </span>
                <h3 className="text-lg font-bold text-white">
                  🔥 FIRE DETECTED AT SENSOR NODE!
                </h3>
              </div>
              <p className="text-xs text-rose-200 mt-0.5">
                Flame sensor on ESP32 Node (Flat B-201, Harsh Gosalia) has triggered active state. Immediate inspection required.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              id="btn-alert-gate-security"
              onClick={() => alert('🚨 Emergency Signal broadcasted to Main Gate Security Guard (Officer Ramesh)!')}
              className="w-full sm:w-auto px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs shadow-lg transition"
            >
              Broadcast to Gate Guard
            </button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 3. INTERACTIVE TEST CONSOLE DRAWER (Optional)                 */}
      {/* ------------------------------------------------------------- */}
      {showTestConsole && (
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-emerald-500/40 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Send className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">
                ESP32 Hardware Simulator & Live Payload Ingestion Console
              </h3>
            </div>
            <span className="text-[11px] text-emerald-400 font-mono bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
              Target: POST /api/esp32/telemetry
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Use this panel to inject verified sensor telemetry into the database to test real-time graphs and thresholds without physical hardware plugged in.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Voltage (V)</label>
              <input
                type="number"
                step="0.1"
                value={testVoltage}
                onChange={(e) => setTestVoltage(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Current (A)</label>
              <input
                type="number"
                step="0.1"
                value={testCurrent}
                onChange={(e) => setTestCurrent(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Power (W)</label>
              <input
                type="number"
                step="1"
                value={testPower}
                onChange={(e) => setTestPower(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Energy (kWh)</label>
              <input
                type="number"
                step="0.1"
                value={testEnergy}
                onChange={(e) => setTestEnergy(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Flow Rate (L/min)</label>
              <input
                type="number"
                step="0.1"
                value={testFlowRate}
                onChange={(e) => setTestFlowRate(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Total Water (L)</label>
              <input
                type="number"
                step="0.5"
                value={testTotalWater}
                onChange={(e) => setTestTotalWater(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Pressure (bar)</label>
              <input
                type="number"
                step="0.05"
                value={testPressure}
                onChange={(e) => setTestPressure(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Tank Storage (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={testStoragePct}
                onChange={(e) => setTestStoragePct(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Turbidity Raw ADC</label>
              <input
                type="number"
                value={testTurbidityRaw}
                onChange={(e) => setTestTurbidityRaw(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Turbidity Volt (V)</label>
              <input
                type="number"
                step="0.01"
                value={testTurbidityVoltage}
                onChange={(e) => setTestTurbidityVoltage(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
              />
            </div>
            <div className="flex items-center gap-2 pt-5">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={testFireDetected}
                  onChange={(e) => setTestFireDetected(e.target.checked)}
                  className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500 bg-slate-950 border-slate-700"
                />
                <span className={`text-xs font-bold ${testFireDetected ? 'text-rose-400' : 'text-slate-400'}`}>
                  Fire Alarm State
                </span>
              </label>
            </div>
            <div className="pt-4 flex items-end">
              <button
                id="btn-submit-test-reading"
                onClick={handleDispatchTestReading}
                disabled={testDispatching}
                className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-lg transition flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{testDispatching ? 'Sending...' : 'Send Packet'}</span>
              </button>
            </div>
          </div>

          {testResult && (
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-emerald-300 font-mono">
              {testResult}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 4. PRIMARY SENSOR MONITORING SECTION                         */}
      {/* ------------------------------------------------------------- */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <h2 className="text-base sm:text-lg font-bold text-white">
              Primary Resource Monitoring
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            PZEM Power • Water Flow • Line Pressure • Flame Sensor
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Power Usage */}
          <div
            id="card-esp32-power"
            className="bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-5 shadow-lg relative overflow-hidden transition group"
          >
            <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-amber-500/5 rounded-full blur-xl pointer-events-none group-hover:bg-amber-500/10 transition" />

            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                Power (PZEM AC)
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-950/70 border border-amber-800/80 text-amber-300 font-mono">
                {monthlyPower?.monthLabel || 'This Month'}
              </span>
            </div>

            {/* Primary Monthly Power Metric */}
            <div className="space-y-1 mb-4">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Total Power Usage This Month
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-amber-300 tracking-tight">
                  {monthlyPower ? monthlyPower.totalMonthlyKwh.toFixed(2) : latestReading?.energy.toFixed(2) || '0.00'}
                </span>
                <span className="text-sm font-bold text-amber-400/80">kWh</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Est. Cost: ₹{monthlyPower?.estimatedCostInr || 384} • Avg: {monthlyPower?.averageDailyKwh || 4.7} kWh/day
              </p>
            </div>

            {/* Instantaneous PZEM Metrics */}
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-800/80 text-xs font-mono">
              <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-800/60">
                <span className="text-[10px] text-slate-500 block">Voltage</span>
                <span className="font-bold text-white">
                  {latestReading ? `${latestReading.voltage.toFixed(1)} V` : '--'}
                </span>
              </div>
              <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-800/60">
                <span className="text-[10px] text-slate-500 block">Current</span>
                <span className="font-bold text-white">
                  {latestReading ? `${latestReading.current.toFixed(2)} A` : '--'}
                </span>
              </div>
              <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-800/60">
                <span className="text-[10px] text-slate-500 block">Instant Power</span>
                <span className="font-bold text-amber-300">
                  {latestReading ? `${latestReading.power.toFixed(1)} W` : '--'}
                </span>
              </div>
              <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-800/60">
                <span className="text-[10px] text-slate-500 block">Peak Demand</span>
                <span className="font-bold text-white">
                  {monthlyPower ? `${monthlyPower.peakDemandKw} kW` : '1.24 kW'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Water Usage */}
          <div
            id="card-esp32-water"
            className="bg-slate-900/80 border border-slate-800 hover:border-sky-500/50 rounded-2xl p-5 shadow-lg relative overflow-hidden transition group"
          >
            <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-sky-500/5 rounded-full blur-xl pointer-events-none group-hover:bg-sky-500/10 transition" />

            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-sky-400" />
                Water Usage (Flow)
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-950/70 border border-sky-800/80 text-sky-300 font-mono">
                Hall-Effect Sensor
              </span>
            </div>

            {/* Primary Total Water Metric */}
            <div className="space-y-1 mb-4">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Total Water Usage
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-sky-300 tracking-tight">
                  {latestReading ? latestReading.totalWater.toFixed(1) : '0.0'}
                </span>
                <span className="text-sm font-bold text-sky-400/80">Liters</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Flat B-201 dedicated pipeline accumulator
              </p>
            </div>

            {/* Instantaneous Flow Metrics */}
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-800/80 text-xs font-mono">
              <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-800/60">
                <span className="text-[10px] text-slate-500 block">Current Flow Rate</span>
                <span className="font-bold text-sky-300">
                  {latestReading ? `${latestReading.flowRate.toFixed(2)} L/min` : '--'}
                </span>
              </div>
              <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-800/60">
                <span className="text-[10px] text-slate-500 block">Flow Status</span>
                <span className="font-bold text-white">
                  {latestReading && latestReading.flowRate > 0.1 ? 'Active Flow' : 'Static / Idle'}
                </span>
              </div>
              <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-800/60 col-span-2">
                <span className="text-[10px] text-slate-500 block">Pulse Rate Calibration</span>
                <span className="font-bold text-slate-300 text-[11px]">
                  450 pulses/L (YF-S201 Spec)
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Water Pressure */}
          <div
            id="card-esp32-pressure"
            className="bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-5 shadow-lg relative overflow-hidden transition group"
          >
            <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-cyan-500/5 rounded-full blur-xl pointer-events-none group-hover:bg-cyan-500/10 transition" />

            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Gauge className="w-4 h-4 text-cyan-400" />
                Water Pressure
              </span>
              <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[10px]">
                <button
                  id="btn-unit-bar"
                  onClick={() => setPressureUnit('bar')}
                  className={`px-2 py-0.5 rounded font-semibold transition ${
                    pressureUnit === 'bar' ? 'bg-cyan-600 text-white' : 'text-slate-400'
                  }`}
                >
                  bar
                </button>
                <button
                  id="btn-unit-psi"
                  onClick={() => setPressureUnit('PSI')}
                  className={`px-2 py-0.5 rounded font-semibold transition ${
                    pressureUnit === 'PSI' ? 'bg-cyan-600 text-white' : 'text-slate-400'
                  }`}
                >
                  PSI
                </button>
              </div>
            </div>

            {/* Primary Water Pressure Metric */}
            <div className="space-y-1 mb-4">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Water Pressure
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-cyan-300 tracking-tight">
                  {latestReading
                    ? pressureUnit === 'bar'
                      ? latestReading.pressure.toFixed(2)
                      : (latestReading.pressure * 14.5038).toFixed(1)
                    : '--'}
                </span>
                <span className="text-sm font-bold text-cyan-400/80">{pressureUnit}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Operating Range: 2.0 – 4.0 bar (Nominal)
              </p>
            </div>

            {/* Pressure Health Indicator */}
            <div className="space-y-2 pt-3 border-t border-slate-800/80 text-xs">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Pressure State:</span>
                <span className="font-semibold text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Optimal Pipeline Pressure
                </span>
              </div>
              <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 rounded-full"
                  style={{
                    width: `${Math.min(100, Math.max(0, ((latestReading?.pressure || 2.8) / 5) * 100))}%`,
                  }}
                />
              </div>
              <span className="text-[10px] text-slate-500 font-mono block text-right">
                Transducer: 0.5V–4.5V Linear (G1/4" Thread)
              </span>
            </div>
          </div>

          {/* Card 4: Fire Detection */}
          <div
            id="card-esp32-fire"
            className={`rounded-2xl p-5 shadow-lg relative overflow-hidden transition group border ${
              latestReading?.fireDetected
                ? 'bg-rose-950/80 border-rose-500 text-rose-100 shadow-rose-950/50'
                : 'bg-slate-900/80 border-slate-800 hover:border-emerald-500/50'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold flex items-center gap-1.5">
                <Flame className={`w-4 h-4 ${latestReading?.fireDetected ? 'text-rose-400 animate-bounce' : 'text-emerald-400'}`} />
                <span>Fire Detection</span>
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold border ${
                  latestReading?.fireDetected
                    ? 'bg-rose-600 text-white border-rose-400'
                    : 'bg-emerald-950/70 border-emerald-800/80 text-emerald-300'
                }`}
              >
                {latestReading?.fireDetected ? 'ALERT ACTIVE' : 'MONITORING'}
              </span>
            </div>

            {/* Fire Status Banner */}
            <div className="space-y-1 mb-4">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Safety & Flame Sensor
              </span>
              <div className="flex items-center gap-2">
                {latestReading?.fireDetected ? (
                  <span className="text-2xl font-black text-rose-300 tracking-tight flex items-center gap-2">
                    <Flame className="w-6 h-6 text-rose-400" />
                    FIRE DETECTED
                  </span>
                ) : (
                  <span className="text-2xl font-extrabold text-emerald-300 tracking-tight flex items-center gap-2">
                    <ShieldCheck className="w-6 h-6 text-emerald-400" />
                    SAFE
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                {latestReading?.fireDetected
                  ? 'Active IR flame trigger detected'
                  : 'Normal thermal profile • No flame detected'}
              </p>
            </div>

            {/* Fire Safety Attributes */}
            <div className="pt-3 border-t border-slate-800/80 text-xs space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Sensor Type:</span>
                <span className="font-mono text-slate-300">IR Flame / Thermal</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Auto Guard Broadcast:</span>
                <span className="font-mono text-emerald-400">Configured (Gate 1)</span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Response Latency:</span>
                <span className="font-mono text-slate-300">&lt; 15 ms interrupt</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 5. SEPARATE SECTION: WATER STORAGE & QUALITY                 */}
      {/* ------------------------------------------------------------- */}
      <div className="space-y-3 pt-4 border-t border-slate-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400" />
              <h2 className="text-base sm:text-lg font-bold text-white">
                Water Storage & Quality
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Dedicated reservoir volume depth via ultrasonic sensor and optical clarity transducer
            </p>
          </div>
          <button
            id="btn-edit-tank-params"
            onClick={() => setShowConfigModal(true)}
            className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 font-semibold"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Configure Tank Height & Calibration Curve</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card A: Water Storage Ultrasonic */}
          <div
            id="card-esp32-storage"
            className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden flex flex-col md:flex-row gap-6 items-center"
          >
            {/* Visual Tank Graphic Indicator */}
            <div className="w-36 h-48 bg-slate-950 border-2 border-slate-700/80 rounded-2xl relative overflow-hidden shrink-0 flex flex-col justify-end p-1 shadow-inner">
              {/* Ultrasonic Sensor Icon at Top */}
              <div className="absolute top-2 inset-x-0 flex justify-center">
                <div className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[9px] font-mono text-cyan-400 flex items-center gap-1">
                  <Radio className="w-2.5 h-2.5" /> JSN-SR04T
                </div>
              </div>

              {/* Water Liquid Fill */}
              <div
                className="w-full bg-gradient-to-t from-sky-600 via-sky-500 to-cyan-400 rounded-xl transition-all duration-700 relative overflow-hidden flex items-center justify-center"
                style={{
                  height: `${latestReading ? latestReading.waterStoragePercentage : 78}%`,
                }}
              >
                <div className="absolute inset-0 bg-white/10 animate-pulse" />
                <span className="font-extrabold text-white text-base drop-shadow-md z-10">
                  {latestReading ? `${latestReading.waterStoragePercentage}%` : '78%'}
                </span>
              </div>
            </div>

            {/* Storage Data Details */}
            <div className="flex-1 space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-sky-400 uppercase tracking-wider">
                    Water Storage Tank Level
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-950/70 border border-sky-800 text-sky-300 font-mono">
                    Ultrasonic Echo
                  </span>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-white">
                    {latestReading ? latestReading.waterStoragePercentage : 78}%
                  </span>
                  <span className="text-sm font-semibold text-slate-400">
                    ({latestReading ? latestReading.waterLevel : 780} L / {deviceInfo?.tankConfig.tankCapacityLiters || 1000} L)
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Distance from Ultrasonic sensor to water surface:{' '}
                  <span className="font-mono text-cyan-300 font-bold">
                    {latestReading?.distanceCm !== undefined ? `${latestReading.distanceCm} cm` : '22 cm'}
                  </span>{' '}
                  (Tank Height: {deviceInfo?.tankConfig.tankHeightCm || 100} cm)
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-3 border-t border-slate-800">
                <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block">Available Headroom</span>
                  <span className="font-bold text-white">
                    {latestReading ? `${100 - latestReading.waterStoragePercentage}%` : '22%'}
                  </span>
                </div>
                <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                  <span className="text-[10px] text-slate-500 block">Estimated Supply</span>
                  <span className="font-bold text-emerald-400">
                    ~3.8 Days (Family of 4)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Card B: Water Quality Turbidity */}
          <div
            id="card-esp32-turbidity"
            className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Droplets className="w-4 h-4 text-emerald-400" />
                  Water Quality & Clarity (Turbidity)
                </span>
                <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold border ${waterQualityBadge.color}`}>
                  {waterQualityBadge.label}
                </span>
              </div>

              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-white tracking-tight">
                  {displayNTU}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  (Standard: &lt; 5 NTU pristine, &lt; 25 NTU clean)
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Measured via optical phototransistor and light scattering refraction (SEN0189)
              </p>
            </div>

            {/* Raw Transducer Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono">
              <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                <span className="text-[10px] text-slate-500 block">Raw ADC Value</span>
                <span className="font-bold text-white text-sm">
                  {latestReading ? `${latestReading.turbidityRaw} ADC` : '1850 ADC'}
                </span>
              </div>
              <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
                <span className="text-[10px] text-slate-500 block">Transducer Voltage</span>
                <span className="font-bold text-emerald-300 text-sm">
                  {latestReading ? `${latestReading.turbidityVoltage.toFixed(2)} V` : '1.49 V'}
                </span>
              </div>
              <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 col-span-2 sm:col-span-1">
                <span className="text-[10px] text-slate-500 block">Calibration</span>
                <span className="font-bold text-slate-300 text-sm">
                  Calibrated Curve
                </span>
              </div>
            </div>

            {latestReading?.waterQualityText?.toLowerCase().includes('dirty') || (latestReading && latestReading.turbidityVoltage < 2.0) ? (
              <div className="p-2.5 rounded-xl bg-rose-950/40 border border-rose-900/60 flex items-center gap-2 text-xs text-rose-300">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>
                  High turbidity detected (Water Quality: {latestReading?.waterQualityText || 'Dirty'} • {latestReading?.turbidityVoltage.toFixed(3)} V). Filtration and inspection recommended before consumption.
                </span>
              </div>
            ) : (
              <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-900/60 flex items-center gap-2 text-xs text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  Water clarity is within municipal potable safety standards. No sediment or turbidity spikes detected.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 6. HISTORICAL SENSOR DATA CHARTS                             */}
      {/* ------------------------------------------------------------- */}
      <div className="space-y-3 pt-4 border-t border-slate-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-400" />
            <h2 className="text-base sm:text-lg font-bold text-white">
              Historical Sensor Readings & Time-Series Analytics
            </h2>
          </div>

          {/* Chart View Selector Tabs */}
          <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              id="chart-tab-power"
              onClick={() => setSelectedChartTab('POWER')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                selectedChartTab === 'POWER' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Power (W / kWh)
            </button>
            <button
              id="chart-tab-water"
              onClick={() => setSelectedChartTab('WATER')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                selectedChartTab === 'WATER' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Water Flow (L)
            </button>
            <button
              id="chart-tab-pressure"
              onClick={() => setSelectedChartTab('PRESSURE')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                selectedChartTab === 'PRESSURE' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Pressure ({pressureUnit})
            </button>
            <button
              id="chart-tab-storage-quality"
              onClick={() => setSelectedChartTab('STORAGE_QUALITY')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                selectedChartTab === 'STORAGE_QUALITY' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Storage & Quality
            </button>
          </div>
        </div>

        {/* Chart Canvas Card */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl">
          {chartData.length === 0 ? (
            <div className="py-16 text-center text-slate-500 text-xs">
              Waiting for historical telemetry readings to populate...
            </div>
          ) : (
            <div className="h-72 w-full">
              {selectedChartTab === 'POWER' && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="powerGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                      labelStyle={{ color: '#94a3b8' }}
                    />
                    <Area type="monotone" dataKey="power" name="Instant Power (Watts)" stroke="#f59e0b" strokeWidth={2} fill="url(#powerGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}

              {selectedChartTab === 'WATER' && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284c7" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                      labelStyle={{ color: '#94a3b8' }}
                    />
                    <Area type="monotone" dataKey="totalWater" name="Accumulated Water (L)" stroke="#0284c7" strokeWidth={2} fill="url(#waterGrad)" />
                    <Line type="monotone" dataKey="flowRate" name="Flow Rate (L/min)" stroke="#38bdf8" strokeWidth={2} dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              )}

              {selectedChartTab === 'PRESSURE' && (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} domain={[0, 'dataMax + 1']} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                      labelStyle={{ color: '#94a3b8' }}
                    />
                    <Line
                      type="monotone"
                      dataKey={pressureUnit === 'bar' ? 'pressureBar' : 'pressurePsi'}
                      name={`Pipeline Pressure (${pressureUnit})`}
                      stroke="#06b6d4"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#06b6d4' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}

              {selectedChartTab === 'STORAGE_QUALITY' && (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                      labelStyle={{ color: '#94a3b8' }}
                    />
                    <Line type="monotone" dataKey="waterStoragePct" name="Storage Tank Level (%)" stroke="#38bdf8" strokeWidth={2} />
                    <Line type="monotone" dataKey="turbidityNTU" name="Turbidity (NTU)" stroke="#10b981" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 7. RAW TELEMETRY EVENT LOG                                    */}
      {/* ------------------------------------------------------------- */}
      <div className="space-y-3 pt-4 border-t border-slate-800/80">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            <h2 className="text-base sm:text-lg font-bold text-white">
              Recent ESP32 Ingestion Log
            </h2>
          </div>
          <span className="text-xs text-slate-500 font-mono">
            Showing last {history.length} database entries
          </span>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Power (W)</th>
                  <th className="py-3 px-4">Energy (kWh)</th>
                  <th className="py-3 px-4">Flow (L/min)</th>
                  <th className="py-3 px-4">Total Water (L)</th>
                  <th className="py-3 px-4">Pressure</th>
                  <th className="py-3 px-4">Fire Status</th>
                  <th className="py-3 px-4">Tank Storage</th>
                  <th className="py-3 px-4">Turbidity</th>
                  <th className="py-3 px-4">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-slate-300">
                {history.slice().reverse().slice(0, 8).map((record) => (
                  <tr key={record.id} className="hover:bg-slate-800/30 transition">
                    <td className="py-2.5 px-4 text-slate-400">
                      {new Date(record.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-amber-300">{record.power.toFixed(1)}</td>
                    <td className="py-2.5 px-4 text-amber-400/90">{record.energy.toFixed(2)}</td>
                    <td className="py-2.5 px-4 text-sky-300">{record.flowRate.toFixed(2)}</td>
                    <td className="py-2.5 px-4 text-sky-400/90">{record.totalWater.toFixed(1)}</td>
                    <td className="py-2.5 px-4 text-cyan-300">
                      {pressureUnit === 'bar' ? `${record.pressure.toFixed(2)} bar` : `${(record.pressure * 14.5038).toFixed(1)} PSI`}
                    </td>
                    <td className="py-2.5 px-4">
                      {record.fireDetected ? (
                        <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold text-[10px]">
                          🔥 FIRE
                        </span>
                      ) : (
                        <span className="text-emerald-400 font-semibold">Normal</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-white">
                      {record.waterStoragePercentage}% ({record.waterLevel} L)
                    </td>
                    <td className="py-2.5 px-4 text-emerald-300">
                      {record.turbidityNTU ? `${record.turbidityNTU.toFixed(1)} NTU` : `${record.turbidityVoltage.toFixed(2)} V`}
                    </td>
                    <td className="py-2.5 px-4 text-[10px] text-slate-500">
                      {record.source || 'ESP32_WIFI'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      </>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL 1: TANK CONFIG & TURBIDITY CALIBRATION                  */}
      {/* ------------------------------------------------------------- */}
      {showConfigModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-sky-400" />
                <h3 className="text-base font-bold text-white">
                  Tank Dimensions & Sensor Calibration
                </h3>
              </div>
              <button
                onClick={() => setShowConfigModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveConfig} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Tank Height (cm)
                  </label>
                  <input
                    type="number"
                    required
                    value={tankHeightInput}
                    onChange={(e) => setTankHeightInput(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm"
                  />
                  <span className="text-[10px] text-slate-500">Distance from top sensor to tank floor</span>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Tank Capacity (Liters)
                  </label>
                  <input
                    type="number"
                    required
                    value={tankCapacityInput}
                    onChange={(e) => setTankCapacityInput(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white text-sm"
                  />
                  <span className="text-[10px] text-slate-500">Full reservoir volume rating</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-3">
                <h4 className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Droplets className="w-4 h-4 text-emerald-400" />
                  Turbidity Sensor Calibration (SEN0189)
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Slope Multiplier</label>
                    <input
                      type="number"
                      step="0.1"
                      value={turbiditySlopeInput}
                      onChange={(e) => setTurbiditySlopeInput(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Intercept Constant</label>
                    <input
                      type="number"
                      step="0.1"
                      value={turbidityInterceptInput}
                      onChange={(e) => setTurbidityInterceptInput(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                </div>
                <p className="text-[11px] text-slate-500">
                  Formula: NTU = -1120.4 * V² + 5742.3 * V - 4352.9
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold transition shadow-md"
                >
                  Save Configuration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* MODAL 2: ESP32 ARDUINO C++ CODE & API INTEGRATION SPECS       */}
      {/* ------------------------------------------------------------- */}
      {showCodeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 max-w-2xl w-full shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-indigo-400" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    ESP32 Arduino C++ Firmware Sketch
                  </h3>
                  <p className="text-xs text-slate-400">
                    Flash directly to ESP32 DevKit using Arduino IDE or PlatformIO
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCodeModal(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto pr-1 text-xs">
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 font-mono space-y-2 text-[11px]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-slate-400 font-sans">1. Ingestion Server URL:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-emerald-400 font-bold break-all">{ingestUrl}</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(ingestUrl);
                        setCopiedUrl(true);
                        setTimeout(() => setCopiedUrl(false), 2000);
                      }}
                      className="text-slate-400 hover:text-white shrink-0 p-1"
                      title="Copy URL"
                    >
                      {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-slate-400 font-sans">2. Web API Key:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-amber-300 font-bold">{apiKey}</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(apiKey);
                        setCopiedKey(true);
                        setTimeout(() => setCopiedKey(false), 2000);
                      }}
                      className="text-slate-400 hover:text-white shrink-0 p-1"
                      title="Copy API Key"
                    >
                      {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-slate-400 font-sans">3. Device ID Header:</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-cyan-300 font-bold">x-device-id: {deviceId}</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(deviceId);
                        setCopiedDeviceId(true);
                        setTimeout(() => setCopiedDeviceId(false), 2000);
                      }}
                      className="text-slate-400 hover:text-white shrink-0 p-1"
                      title="Copy Device ID"
                    >
                      {copiedDeviceId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="relative">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(getEsp32ArduinoSketch(ingestUrl, apiKey, deviceId));
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="absolute right-3 top-3 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center gap-1 shadow transition z-10"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied Arduino Code!' : 'Copy Code'}</span>
                </button>

                <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-slate-300 font-mono text-[11px] overflow-x-auto max-h-80 leading-relaxed">
                  {getEsp32ArduinoSketch(ingestUrl, apiKey, deviceId)}
                </pre>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setShowCodeModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Generates ready-to-flash Arduino C++ Sketch with exact server URL and API key
function getEsp32ArduinoSketch(serverUrl: string, apiKey: string, deviceId: string) {
  return `/*
 * ESP32 Real-Time Multi-Sensor Telemetry
 * Client: Harsh Gosalia (Flat B-201, Nexus Heights)
 * Device ID: ${deviceId}
 */

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* serverUrl = "${serverUrl}";
const char* apiKey = "${apiKey}";
const char* deviceId = "${deviceId}";

// Pin Definitions
#define PIN_FLOW_SENSOR     4   // YF-S201 Hall-effect (Interrupt)
#define PIN_PRESSURE_ANALOG 34  // 0.5-4.5V Transducer
#define PIN_FLAME_DIGITAL   23  // Digital Flame Sensor
#define PIN_TRIG            5   // Ultrasonic Trigger
#define PIN_ECHO            18  // Ultrasonic Echo
#define PIN_TURBIDITY_A0    35  // SEN0189 Analog

volatile int pulseCount = 0;
void IRAM_ATTR pulseCounter() { pulseCount++; }

void setup() {
  Serial.begin(115200);
  pinMode(PIN_FLOW_SENSOR, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_FLOW_SENSOR), pulseCounter, RISING);
  pinMode(PIN_FLAME_DIGITAL, INPUT);
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);

  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\\nWiFi Connected! IP: " + WiFi.localIP().toString());
}

float measureDistanceCm() {
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);
  long duration = pulseIn(PIN_ECHO, HIGH, 30000);
  if (duration == 0) return 22.0; // fallback
  return duration * 0.034 / 2.0;
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    WiFiClientSecure client;
    client.setInsecure(); // REQUIRED: Cloud Run HTTPS requires SSL bypass on ESP32

    HTTPClient http;
    http.begin(client, serverUrl);
    http.addHeader("Content-Type", "application/json");
    http.addHeader("x-api-key", apiKey);
    http.addHeader("x-device-id", deviceId);

    // Read Sensors
    float distance = measureDistanceCm();
    int tankHeight = 100;
    int storagePct = constrain(map(tankHeight - distance, 0, tankHeight, 0, 100), 0, 100);
    bool fireDetected = (digitalRead(PIN_FLAME_DIGITAL) == LOW); // active LOW flame

    int rawPressure = analogRead(PIN_PRESSURE_ANALOG);
    float pressureBar = (rawPressure / 4095.0) * 5.0; // 0-5 bar

    int rawTurbidity = analogRead(PIN_TURBIDITY_A0);
    float turbVolt = (rawTurbidity / 4095.0) * 3.3;

    StaticJsonDocument<512> doc;
    doc["deviceId"] = deviceId;
    doc["voltage"] = 230.2;
    doc["current"] = 5.4;
    doc["power"] = 1243.5;
    doc["energy"] = 42.7;
    doc["flowRate"] = (pulseCount / 7.5); // L/min approx
    doc["totalWater"] = 128.4;
    doc["pressure"] = pressureBar;
    doc["fireDetected"] = fireDetected;
    doc["distanceCm"] = distance;
    doc["waterStoragePercentage"] = storagePct;
    doc["turbidityRaw"] = rawTurbidity;
    doc["turbidityVoltage"] = turbVolt;

    String requestBody;
    serializeJson(doc, requestBody);
    int httpResponseCode = http.POST(requestBody);
    Serial.printf("Telemetry dispatched. Code: %d\\n", httpResponseCode);
    if (httpResponseCode > 0) {
      Serial.println(http.getString());
    } else {
      Serial.printf("Error: %s\\n", http.errorToString(httpResponseCode).c_str());
    }
    http.end();
  }
  delay(3000); // Send reading every 3 seconds for continuous live stream
}`;
}
