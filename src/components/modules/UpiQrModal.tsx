import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  QrCode,
  Copy,
  Check,
  CheckCircle2,
  X,
  Building,
  Smartphone,
  ShieldCheck,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import { PaymentInvoice } from '../../types';

interface UpiQrModalProps {
  invoice?: PaymentInvoice | null;
  customAmount?: number;
  customTitle?: string;
  customDueDate?: string;
  currentResidentFlat: string;
  currentResidentName: string;
  onClose: () => void;
  onConfirmPayment: (invoiceId: string) => void;
}

export const UpiQrModal: React.FC<UpiQrModalProps> = ({
  invoice,
  customAmount,
  customTitle,
  customDueDate,
  currentResidentFlat,
  currentResidentName,
  onClose,
  onConfirmPayment,
}) => {
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [settling, setSettling] = useState(false);

  const amount = invoice ? invoice.amount : (customAmount || 4800);
  const invNumber = invoice ? invoice.invoiceNumber : `UPI-PREPAY-${currentResidentFlat}-${Date.now().toString().slice(-4)}`;
  const title = invoice ? invoice.title : (customTitle || 'Maintenance & Utilities Pre-Payment');
  const vpa = 'nexusheights.rwa@hdfcbank';
  const beneficiaryName = 'Nexus Heights RWA Fund';
  const ifsc = 'HDFC0000128';
  const accountNo = '50200099881122';

  // Standard UPI URI format compatible with GPay, PhonePe, Paytm, BHIM, Cred
  const upiUri = `upi://pay?pa=${encodeURIComponent(vpa)}&pn=${encodeURIComponent(
    beneficiaryName
  )}&am=${amount}&tr=${encodeURIComponent(invNumber)}&tn=${encodeURIComponent(
    `Flat ${currentResidentFlat} - ${invNumber}`
  )}&cu=INR`;

  const handleCopyVpa = () => {
    navigator.clipboard.writeText(vpa);
    setCopiedVpa(true);
    setTimeout(() => setCopiedVpa(false), 3000);
  };

  const handleCopyAccount = () => {
    navigator.clipboard.writeText(`A/C: ${accountNo}, IFSC: ${ifsc}`);
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 3000);
  };

  const handleInstantSettlement = () => {
    setSettling(true);
    setTimeout(() => {
      if (invoice) {
        onConfirmPayment(invoice.id);
      }
      setSettling(false);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in">
      <div className="bg-[#0c1322] border border-slate-700 rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-5 text-slate-100 shadow-2xl relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-800/80 hover:bg-slate-700 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center space-y-1.5 pt-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold">
            <QrCode className="w-3.5 h-3.5" />
            <span>Instant Dynamic UPI Payment</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
            Scan & Pay via Any UPI App
          </h3>
          <p className="text-xs text-slate-400">
            Open Google Pay, PhonePe, Paytm, or BHIM to scan and authenticate instant settlement.
          </p>
        </div>

        {/* QR Code Container with High Contrast & Clear Margin */}
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="bg-white p-4 rounded-2xl shadow-xl border-4 border-indigo-600/30 relative flex flex-col items-center">
            <QRCodeSVG
              value={upiUri}
              size={190}
              bgColor="#ffffff"
              fgColor="#090d16"
              level="H"
              includeMargin={false}
            />
            <div className="mt-2 text-center">
              <span className="text-[10px] font-bold text-slate-900 uppercase font-mono tracking-wider">
                Nexus Heights Society UPI
              </span>
            </div>
          </div>

          <div className="text-center space-y-0.5">
            <span className="text-2xl font-black font-mono text-emerald-400">
              ₹{amount.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] text-slate-400 block font-mono">
              For: {invoice ? invoice.invoiceNumber : invNumber} • Flat {currentResidentFlat}
            </span>
          </div>
        </div>

        {/* UPI VPA & Bank Transfer Details */}
        <div className="bg-slate-950/90 rounded-2xl p-4 border border-slate-800 space-y-2.5 text-xs font-mono">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-500 uppercase block">UPI VPA ID</span>
              <span className="font-bold text-indigo-400">{vpa}</span>
            </div>
            <button
              onClick={handleCopyVpa}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[11px] flex items-center gap-1 transition border border-slate-700"
            >
              {copiedVpa ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400 font-bold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 text-slate-400" />
                  <span>Copy UPI ID</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
            <div>
              <span className="text-[10px] text-slate-500 uppercase block">Beneficiary Account (NEFT/RTGS/IMPS)</span>
              <span className="text-slate-300 font-semibold">{accountNo} • {ifsc}</span>
            </div>
            <button
              onClick={handleCopyAccount}
              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[11px] flex items-center gap-1 transition border border-slate-700"
            >
              {copiedAccount ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400 font-bold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 text-slate-400" />
                  <span>Copy Bank Info</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* UPI Apps Supported */}
        <div className="flex items-center justify-center gap-3 text-[11px] text-slate-400 font-mono">
          <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
          <span>Supports Google Pay • PhonePe • Paytm • BHIM • Cred UPI</span>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-1">
          {invoice && (
            <button
              id="confirm-upi-paid-btn"
              onClick={handleInstantSettlement}
              disabled={settling}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition shadow-lg shadow-emerald-950/50 flex items-center justify-center gap-2"
            >
              {settling ? (
                <>
                  <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Verifying UPI UTR Reference...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>I Have Completed UPI Payment (Simulate Instant Settlement)</span>
                </>
              )}
            </button>
          )}

          <button
            onClick={onClose}
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs transition font-semibold"
          >
            Close QR Window
          </button>
        </div>
      </div>
    </div>
  );
};
