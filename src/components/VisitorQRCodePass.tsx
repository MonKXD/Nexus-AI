import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { VisitorLog } from '../types';
import {
  QrCode,
  Clock,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Share2,
  Download,
  ShieldCheck,
  ArrowRight,
  User,
  Phone,
  Home,
  Car,
  Sparkles,
  Lock,
  Unlock,
  Globe
} from 'lucide-react';
import { getPublicAppOrigin, getPublicShareableUrl } from '../utils/urlUtils';

interface VisitorQRCodePassProps {
  pass: Partial<VisitorLog> & {
    validFrom?: string;
    validUntil?: string;
    durationHours?: number;
  };
  onSimulateGateScan?: (pass: Partial<VisitorLog>) => void;
  onClose?: () => void;
}

export const VisitorQRCodePass: React.FC<VisitorQRCodePassProps> = ({
  pass,
  onSimulateGateScan,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [timeLeftStr, setTimeLeftStr] = useState<string>('');
  const [percentRemaining, setPercentRemaining] = useState<number>(100);
  const [isExpired, setIsExpired] = useState<boolean>(false);

  // Compute or fallback validity times
  const validFromTime = pass.validFrom ? new Date(pass.validFrom).getTime() : Date.now();
  const durationMs = (pass.durationHours || 4) * 60 * 60 * 1000;
  const validUntilTime = pass.validUntil
    ? new Date(pass.validUntil).getTime()
    : validFromTime + durationMs;

  // Real-time countdown calculation
  useEffect(() => {
    const updateCountdown = () => {
      const now = Date.now();
      const diff = validUntilTime - now;

      if (diff <= 0) {
        setTimeLeftStr('00:00:00 - EXPIRED');
        setPercentRemaining(0);
        setIsExpired(true);
      } else {
        const totalDuration = validUntilTime - validFromTime || durationMs;
        const pct = Math.max(0, Math.min(100, (diff / totalDuration) * 100));
        setPercentRemaining(pct);
        setIsExpired(false);

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        setTimeLeftStr(
          `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
        );
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [validFromTime, validUntilTime, durationMs]);

  // Direct universal public web pass URL for phone scanning without 404 Google IAP errors
  const publicOrigin = getPublicAppOrigin();
  const queryParams = `mode=pass&code=${encodeURIComponent(
    pass.passCode || 'NX-0000'
  )}&name=${encodeURIComponent(pass.visitorName || 'Guest')}&flat=${encodeURIComponent(
    pass.flatNumber || 'A-101'
  )}&host=${encodeURIComponent(pass.hostResidentName || 'Resident')}&until=${encodeURIComponent(
    new Date(validUntilTime).toISOString()
  )}&type=${encodeURIComponent(pass.visitorType || 'GUEST')}`;
  const passWebUrl = `${publicOrigin}${window.location.pathname || ''}?${queryParams}`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(pass.passCode || 'NX-0000');
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCopyPassLink = () => {
    navigator.clipboard.writeText(passWebUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShare = () => {
    const text = `*Nexus AI Smart Community Visitor Pass*\n\nVisitor: ${pass.visitorName}\nPass Code: ${pass.passCode}\nDestination Flat: ${pass.flatNumber}\nValidity: ${timeLeftStr}\n\nDigital Pass Link: ${passWebUrl}\n\nPresent this QR code at Community Gate 1 Automated Scanner for instant entry.`;
    if (navigator.share) {
      navigator
        .share({
          title: `Nexus AI Visitor Pass - ${pass.passCode}`,
          text,
          url: passWebUrl,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const formatTimeDisplay = (isoStr?: string, timestampFallback?: number) => {
    const d = isoStr ? new Date(isoStr) : timestampFallback ? new Date(timestampFallback) : new Date();
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const formatDateDisplay = (isoStr?: string, timestampFallback?: number) => {
    const d = isoStr ? new Date(isoStr) : timestampFallback ? new Date(timestampFallback) : new Date();
    return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="bg-[#0b1324] border border-cyan-500/40 rounded-3xl p-6 text-slate-100 shadow-2xl max-w-md w-full mx-auto space-y-5 animate-in fade-in zoom-in-95">
      {/* Header Banner */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-sm text-white tracking-wide">COMMUNITY GATE PASS</h3>
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                AUTOMATED ENTRY
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              Valid: {formatDateDisplay(pass.validFrom, validFromTime)}
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition text-sm"
          >
            ✕
          </button>
        )}
      </div>

      {/* QR Code Container */}
      <div className="relative bg-white p-5 rounded-2xl flex flex-col items-center justify-center shadow-lg border-2 border-cyan-500/30 overflow-hidden">
        {/* Holographic scanner laser animation */}
        <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent animate-pulse top-2 pointer-events-none" />

        <QRCodeSVG
          value={passWebUrl}
          size={180}
          level="H"
          includeMargin={false}
          className="rounded-lg shadow-sm"
        />

        <div className="mt-3 text-center">
          <div className="font-mono text-2xl font-black text-slate-900 tracking-widest">
            {pass.passCode || 'NX-PASS'}
          </div>
          <span className="text-[10px] font-mono font-bold text-slate-600 uppercase">
            Scan with phone camera or gate barcode reader
          </span>
        </div>
      </div>

      {/* Time-Limited Countdown & Expiry Warning */}
      <div
        className={`p-3.5 rounded-2xl border transition-all ${
          isExpired
            ? 'bg-rose-950/50 border-rose-800 text-rose-300'
            : percentRemaining < 20
            ? 'bg-amber-950/50 border-amber-700 text-amber-200 animate-pulse'
            : 'bg-slate-900/90 border-cyan-900/60 text-slate-200'
        }`}
      >
        <div className="flex items-center justify-between text-xs font-mono mb-1.5">
          <span className="flex items-center space-x-1.5">
            <Clock className={`w-4 h-4 ${isExpired ? 'text-rose-400' : 'text-cyan-400'}`} />
            <span className="text-slate-400">Pass Validity Window:</span>
          </span>
          <span
            className={`font-bold font-mono px-2 py-0.5 rounded text-[11px] ${
              isExpired
                ? 'bg-rose-900/80 text-rose-200'
                : 'bg-cyan-950 text-cyan-300 border border-cyan-800'
            }`}
          >
            {isExpired ? 'EXPIRED' : `${timeLeftStr} LEFT`}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800 my-2">
          <div
            className={`h-full transition-all duration-1000 ${
              isExpired
                ? 'bg-rose-600'
                : percentRemaining < 25
                ? 'bg-amber-500'
                : 'bg-gradient-to-r from-emerald-500 via-cyan-400 to-blue-500'
            }`}
            style={{ width: `${percentRemaining}%` }}
          />
        </div>

        <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
          <span>Active From: {formatTimeDisplay(pass.validFrom, validFromTime)}</span>
          <span>Expires: {formatTimeDisplay(pass.validUntil, validUntilTime)}</span>
        </div>
      </div>

      {/* Visitor Details Card */}
      <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800/80 font-mono">
        <div className="space-y-0.5">
          <span className="text-[10px] text-slate-500 uppercase flex items-center">
            <User className="w-3 h-3 mr-1 text-slate-400" /> Visitor Name
          </span>
          <span className="font-bold text-white text-xs truncate block">
            {pass.visitorName || 'Guest Visitor'}
          </span>
        </div>

        <div className="space-y-0.5">
          <span className="text-[10px] text-slate-500 uppercase flex items-center">
            <Home className="w-3 h-3 mr-1 text-cyan-400" /> Destination Flat
          </span>
          <span className="font-bold text-cyan-300 text-xs">
            Flat {pass.flatNumber || 'A-101'}
          </span>
        </div>

        {pass.visitorPhone && (
          <div className="space-y-0.5 pt-1 border-t border-slate-900">
            <span className="text-[10px] text-slate-500 uppercase flex items-center">
              <Phone className="w-3 h-3 mr-1 text-slate-400" /> Phone
            </span>
            <span className="text-slate-300 text-xs">{pass.visitorPhone}</span>
          </div>
        )}

        {pass.vehicleNumber && (
          <div className="space-y-0.5 pt-1 border-t border-slate-900">
            <span className="text-[10px] text-slate-500 uppercase flex items-center">
              <Car className="w-3 h-3 mr-1 text-amber-400" /> Vehicle Plate
            </span>
            <span className="text-amber-300 text-xs">{pass.vehicleNumber}</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopyCode}
            className="flex-1 py-2 px-3 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Code'}</span>
          </button>

          <button
            onClick={handleCopyPassLink}
            className="flex-1 py-2 px-3 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-800/80 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition"
          >
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span>Copy Pass Link</span>
          </button>

          <button
            onClick={handleShare}
            className="flex-1 py-2 px-3 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-lg shadow-cyan-950 transition"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        </div>

        <div className="text-center">
          <span className="text-[10px] text-emerald-400/90 font-mono flex items-center justify-center space-x-1">
            <Globe className="w-3 h-3 text-emerald-400" />
            <span>Universal Public Pass Gateway (Works on all mobile devices without Google login)</span>
          </span>
        </div>
      </div>

      {/* Test Gate Automated Scanner Action */}
      {onSimulateGateScan && (
        <div className="pt-2 border-t border-slate-800/80">
          <button
            onClick={() => onSimulateGateScan(pass)}
            className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center space-x-2 shadow-lg transition"
          >
            <Unlock className="w-4 h-4" />
            <span>Simulate Scan at Community Gate (Auto-Open Barrier)</span>
          </button>
        </div>
      )}
    </div>
  );
};
