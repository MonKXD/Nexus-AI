import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  QrCode,
  Copy,
  Check,
  Smartphone,
  ExternalLink,
  ShieldCheck,
  X,
  Info,
  KeyRound,
  Sparkles,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Play,
  Terminal,
  Activity,
  Globe
} from 'lucide-react';
import { sendCameraFrame } from '../services/api';
import { getPublicAppOrigin, getPublicShareableUrl, isRunningOnDevDomain } from '../utils/urlUtils';

const CAMERA_PINS: Record<string, string> = {
  'cam-tower-a-gate': '101492',
  'cam-tower-b': '202834',
  'cam-tower-c': '303715',
  'cam-clubhouse-lobby': '404629',
  'cam-basement-parking': '505183',
  'cam-perimeter-fence': '606947',
};

interface ConnectRemoteCameraModalProps {
  cameraId: string;
  cameraName: string;
  location: string;
  assignedTower: string;
  isOpen: boolean;
  onClose: () => void;
  onOpenBroadcasterLocally: () => void;
}

export const ConnectRemoteCameraModal: React.FC<ConnectRemoteCameraModalProps> = ({
  cameraId,
  cameraName,
  location,
  assignedTower,
  isOpen,
  onClose,
  onOpenBroadcasterLocally,
}) => {
  const [activeTab, setActiveTab] = useState<'QR_CODE' | 'PIN_CODE' | 'TEST_SIMULATION' | 'ESP32_IP_CAM'>('QR_CODE');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedPin, setCopiedPin] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [simTestRunning, setSimTestRunning] = useState(false);
  const [simSuccessToast, setSimSuccessToast] = useState(false);
  const [useDevUrl, setUseDevUrl] = useState(false);

  if (!isOpen) return null;

  const pairPin = CAMERA_PINS[cameraId] || '202834';

  // Build the universal public broadcaster URL that works for ANY device without 404 Google IAP errors
  const publicOrigin = useDevUrl ? window.location.origin : getPublicAppOrigin();
  const queryParams = `mode=broadcast&camId=${encodeURIComponent(
    cameraId
  )}&name=${encodeURIComponent(cameraName)}&loc=${encodeURIComponent(location)}&tower=${encodeURIComponent(
    assignedTower
  )}`;
  const broadcasterUrl = `${publicOrigin}${window.location.pathname || ''}?${queryParams}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(broadcasterUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyPin = () => {
    navigator.clipboard.writeText(pairPin);
    setCopiedPin(true);
    setTimeout(() => setCopiedPin(false), 2000);
  };

  // Launch a rapid test frame packet from the modal to verify feed updates
  const handleLaunchTestFrames = async () => {
    setSimTestRunning(true);
    try {
      // Create quick simulated test snapshot
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Gradient
        const grad = ctx.createLinearGradient(0, 0, 480, 360);
        grad.addColorStop(0, '#02182b');
        grad.addColorStop(1, '#0f2027');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 480, 360);

        // Grid
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1;
        for (let x = 0; x < 480; x += 40) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, 360);
          ctx.stroke();
        }

        // AI Bounding Box
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 2;
        ctx.strokeRect(120, 90, 180, 160);
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(120, 70, 180, 20);
        ctx.fillStyle = '#082f49';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('AI SURVEILLANCE TEST (100%)', 124, 84);

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(`• ${cameraName.toUpperCase()}`, 15, 25);
        ctx.fillStyle = '#10b981';
        ctx.font = '11px monospace';
        ctx.fillText(`STATUS: PAIRED & STREAMING OK`, 15, 42);
        ctx.fillStyle = '#ef4444';
        ctx.fillText(`LIVE ● ${new Date().toLocaleTimeString()}`, 15, 345);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);

        await sendCameraFrame({
          cameraId,
          frameDataUrl: dataUrl,
          cameraName,
          location,
          assignedTower,
          fps: 5,
        });

        setSimSuccessToast(true);
        setTimeout(() => setSimSuccessToast(false), 3000);
      }
    } catch (e) {
      console.warn('Simulation frame error:', e);
    } finally {
      setSimTestRunning(false);
    }
  };

  const esp32SampleCode = `// ESP32-CAM AI Security Stream Relay
#include "esp_camera.h"
#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* serverUrl = "${publicOrigin}/api/camera/frame";

void sendFrameToServer() {
  camera_fb_t * fb = esp_camera_fb_get();
  if(!fb) return;
  
  HTTPClient http;
  http.begin(serverUrl);
  http.addHeader("Content-Type", "application/json");
  
  // Base64 encode and post payload
  // Camera ID: ${cameraId}
  // Target Tower: ${assignedTower}
  esp_camera_fb_return(fb);
}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="bg-[#0b1322] border border-slate-800 rounded-3xl max-w-xl w-full p-5 sm:p-6 space-y-5 text-slate-100 shadow-2xl relative my-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Smartphone className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white">Pair AI Security Camera Feed</h3>
          </div>
          <p className="text-xs text-slate-400">
            Node: <strong className="text-cyan-300">{cameraName}</strong> • Tower: <strong className="text-cyan-300">[{assignedTower}]</strong>
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs overflow-x-auto">
          <button
            onClick={() => setActiveTab('QR_CODE')}
            className={`px-3 py-1.5 rounded-lg font-semibold flex items-center space-x-1.5 transition whitespace-nowrap ${
              activeTab === 'QR_CODE' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>QR Code</span>
          </button>

          <button
            onClick={() => setActiveTab('PIN_CODE')}
            className={`px-3 py-1.5 rounded-lg font-semibold flex items-center space-x-1.5 transition whitespace-nowrap ${
              activeTab === 'PIN_CODE' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>6-Digit PIN</span>
          </button>

          <button
            onClick={() => setActiveTab('TEST_SIMULATION')}
            className={`px-3 py-1.5 rounded-lg font-semibold flex items-center space-x-1.5 transition whitespace-nowrap ${
              activeTab === 'TEST_SIMULATION' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Test Simulation</span>
          </button>

          <button
            onClick={() => setActiveTab('ESP32_IP_CAM')}
            className={`px-3 py-1.5 rounded-lg font-semibold flex items-center space-x-1.5 transition whitespace-nowrap ${
              activeTab === 'ESP32_IP_CAM' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>ESP32 & IP Cam</span>
          </button>
        </div>

        {/* Tab 1: QR Code Scan */}
        {activeTab === 'QR_CODE' && (
          <div className="space-y-4 animate-in fade-in">
            {/* Public Gateway Status Banner */}
            <div className="p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <div className="p-1 rounded-full bg-emerald-500/20 text-emerald-400">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-semibold text-emerald-300 block">Universal Public Access Enabled</span>
                  <span className="text-[10px] text-slate-400">Works across all smartphones & outside devices without Google login (404-free)</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded font-mono text-[9px] font-bold uppercase bg-emerald-950 text-emerald-400 border border-emerald-800">
                PUBLIC
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-slate-950/80 rounded-2xl border border-slate-800/80">
              <div className="p-3 bg-white rounded-2xl border-2 border-cyan-500/50 flex items-center justify-center shadow-lg shadow-cyan-950/50 shrink-0">
                <QRCodeSVG
                  value={broadcasterUrl}
                  size={135}
                  level="M"
                  includeMargin={false}
                  className="rounded-md"
                />
              </div>

              <div className="space-y-2 text-xs flex-1">
                <div className="p-2 bg-slate-900 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-400 block font-mono">DIRECT PAIRING PIN</span>
                  <span className="text-xl font-bold font-mono tracking-wider text-cyan-300">{pairPin}</span>
                </div>

                <p className="text-slate-300 font-medium">
                  Scan this QR code with any smartphone camera to start streaming live footage.
                </p>
                <p className="text-[11px] text-slate-500">
                  Supports iPhone, Android, iPads and secondary laptops with zero app installation.
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] uppercase font-mono text-slate-400 block">Public Broadcaster Link</label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  readOnly
                  value={broadcasterUrl}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-cyan-300 truncate select-all focus:outline-none"
                />
                <button
                  onClick={handleCopyLink}
                  className="px-3 py-2 bg-cyan-600 hover:bg-cyan-500 text-slate-950 rounded-xl text-xs font-bold flex items-center space-x-1.5 shrink-0 transition"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: 6-Digit PIN Pairing */}
        {activeTab === 'PIN_CODE' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="p-5 bg-slate-950/80 rounded-2xl border border-slate-800/80 text-center space-y-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Device Pairing Code</span>
              <div className="inline-flex items-center justify-center px-6 py-3 rounded-2xl bg-cyan-950/50 border-2 border-cyan-500/50 text-3xl sm:text-4xl font-mono font-bold tracking-widest text-cyan-300 shadow-xl shadow-cyan-950">
                {pairPin}
              </div>

              <div className="flex items-center justify-center space-x-2 pt-1">
                <button
                  onClick={handleCopyPin}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-medium flex items-center space-x-1.5 transition"
                >
                  {copiedPin ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPin ? 'PIN Copied' : 'Copy PIN'}</span>
                </button>
              </div>

              <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 text-left text-xs text-slate-300 space-y-1">
                <p className="font-semibold text-white">How to pair using this PIN:</p>
                <p className="text-[11px] text-slate-400">
                  1. Open this website URL on your secondary device or phone.
                </p>
                <p className="text-[11px] text-slate-400">
                  2. Type PIN <strong className="text-cyan-300">{pairPin}</strong> to immediately bind the device to this camera feed.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: 1-Click Test Simulation */}
        {activeTab === 'TEST_SIMULATION' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 text-xs space-y-3">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-white text-sm">Instant Live Feed Test Simulation</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                Want to test real-time AI security camera feeds without needing a physical phone right now? You can transmit simulated AI surveillance frames with bounding boxes and timestamps directly into the SOC monitoring grid.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  onClick={handleLaunchTestFrames}
                  disabled={simTestRunning}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1.5 transition shadow-lg shadow-emerald-950 disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{simTestRunning ? 'Sending Frame...' : 'Transmit Test Frame Now'}</span>
                </button>

                <button
                  onClick={() => {
                    onOpenBroadcasterLocally();
                    onClose();
                  }}
                  className="px-4 py-2 bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-700 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Open Full Broadcaster Window</span>
                </button>
              </div>

              {simSuccessToast && (
                <div className="p-2.5 bg-emerald-950/90 border border-emerald-500 text-emerald-300 rounded-xl text-xs flex items-center space-x-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Test frame transmitted successfully! Feed is now ONLINE in the security grid.</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: ESP32-CAM & IP Cameras */}
        {activeTab === 'ESP32_IP_CAM' && (
          <div className="space-y-4 animate-in fade-in">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-slate-400">ESP32-CAM Arduino C++ Template</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(esp32SampleCode);
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-[11px] flex items-center space-x-1 transition"
                >
                  {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCode ? 'Copied' : 'Copy Code'}</span>
                </button>
              </div>

              <pre className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-[11px] font-mono text-cyan-300 overflow-x-auto max-h-40">
                {esp32SampleCode}
              </pre>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-800">
          <button
            onClick={() => {
              onOpenBroadcasterLocally();
              onClose();
            }}
            className="w-full sm:w-auto px-3 py-2 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 rounded-xl text-xs font-medium flex items-center justify-center space-x-1.5 transition"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Launch Broadcaster On This Device</span>
          </button>

          <button
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
