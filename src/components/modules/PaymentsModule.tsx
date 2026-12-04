import React, { useState, useMemo } from 'react';
import { isNativeApp } from '../../platform/native';
import { shareElementAsPdf } from '../../platform/pdfExports';
import { PaymentInvoice, UserRole, SecurityAlert } from '../../types';
import {
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Download,
  Calendar,
  FileText,
  Search,
  ArrowUpRight,
  ShieldCheck,
  Building,
  User,
  Check,
  Receipt,
  QrCode,
  DollarSign,
  TrendingUp,
  Clock,
  Printer,
  X,
  HelpCircle,
  BellRing,
  Send,
  Sparkles,
  Zap,
  Droplet,
  Tag,
  Filter,
  ExternalLink
} from 'lucide-react';
import { PaymentForecast } from './PaymentForecast';
import { PaymentTrendChart } from './PaymentTrendChart';
import { UpiQrModal } from './UpiQrModal';

interface PaymentsModuleProps {
  invoices: PaymentInvoice[];
  onPayInvoice: (id: string, method: PaymentInvoice['paymentMethod']) => void;
  onAddSecurityAlert?: (alert: Omit<SecurityAlert, 'id' | 'timestamp' | 'resolved'>) => void;
  activeSocietyId?: string;
  currentUserRole?: UserRole;
  currentResidentFlat?: string;
  currentResidentName?: string;
}

export type LedgerTag = 'MAINTENANCE' | 'UTILITY' | 'AMENITY' | 'PAYMENT_CREDIT';

interface LedgerEntry {
  id: string;
  date: string;
  referenceNo: string;
  description: string;
  category: 'MAINTENANCE' | 'WATER' | 'POWER' | 'PARKING' | 'PENALTY' | 'PAYMENT_CREDIT';
  tag: LedgerTag;
  debit?: number;
  credit?: number;
  balance: number;
  status: 'SETTLED' | 'PENDING';
  receiptUrl?: string;
}

export const PaymentsModule: React.FC<PaymentsModuleProps> = ({
  invoices,
  onPayInvoice,
  onAddSecurityAlert,
  activeSocietyId = 'nexus-heights',
  currentUserRole = 'RESIDENT',
  currentResidentFlat = 'A-101',
  currentResidentName = 'Resident',
}) => {
  const isResident = currentUserRole === 'RESIDENT' || currentUserRole === 'VISITOR';
  const isAdminOrAccountant =
    currentUserRole === 'SUPER_ADMIN' ||
    currentUserRole === 'SOCIETY_ADMIN' ||
    currentUserRole === 'ACCOUNTANT';

  const [activeSubTab, setActiveSubTab] = useState<'INVOICES' | 'LEDGER' | 'ANALYTICS'>('INVOICES');
  const [selectedInvoice, setSelectedInvoice] = useState<PaymentInvoice | null>(null);
  const [viewingReceiptInvoice, setViewingReceiptInvoice] = useState<PaymentInvoice | null>(null);
  const [showLedgerPdfPreview, setShowLedgerPdfPreview] = useState(false);
  const [showUpiQrModal, setShowUpiQrModal] = useState(false);
  const [qrModalInvoice, setQrModalInvoice] = useState<PaymentInvoice | null>(null);
  const [qrModalCustomData, setQrModalCustomData] = useState<{ amount: number; title: string; dueDate: string } | null>(null);
  const [payMethod, setPayMethod] = useState<PaymentInvoice['paymentMethod']>('UPI');
  const [paying, setPaying] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PAID' | 'DUE' | 'OVERDUE'>('ALL');
  const [ledgerTagFilter, setLedgerTagFilter] = useState<'ALL' | LedgerTag>('ALL');
  const [alertSuccessMsg, setAlertSuccessMsg] = useState<string | null>(null);

  // Normalize resident flat
  const normalizedResidentFlat = (currentResidentFlat || 'A-101').trim().toUpperCase();

  // Resident scoped invoices
  const residentInvoices = useMemo(() => {
    const matched = invoices.filter(
      (i) => i.flatNumber.trim().toUpperCase() === normalizedResidentFlat
    );

    if (matched.length > 0) {
      return matched;
    }

    // Fallback default ledger and invoice record for the logged in resident
    const fallbackInvoices: PaymentInvoice[] = [
      {
        id: `inv-aug-${normalizedResidentFlat}`,
        invoiceNumber: `INV-NX-2026-AUG-${normalizedResidentFlat.replace(/[^A-Z0-9]/g, '')}`,
        flatNumber: normalizedResidentFlat,
        residentName: currentResidentName || 'Resident',
        title: 'August 2026 Monthly Maintenance & Smart Utility Dues',
        amount: 4800,
        dueDate: '2026-08-10',
        status: 'UNPAID',
        breakdown: {
          maintenanceFee: 3200,
          waterCharges: 650,
          electricityCharges: 550,
          parkingFee: 400,
        },
      },
      {
        id: `inv-jul-${normalizedResidentFlat}`,
        invoiceNumber: `INV-NX-2026-JUL-${normalizedResidentFlat.replace(/[^A-Z0-9]/g, '')}`,
        flatNumber: normalizedResidentFlat,
        residentName: currentResidentName || 'Resident',
        title: 'July 2026 Monthly Maintenance & Smart Utility Dues',
        amount: 4750,
        dueDate: '2026-07-10',
        status: 'PAID',
        paymentDate: '2026-07-06',
        paymentMethod: 'UPI',
        breakdown: {
          maintenanceFee: 3200,
          waterCharges: 620,
          electricityCharges: 530,
          parkingFee: 400,
        },
      },
      {
        id: `inv-jun-${normalizedResidentFlat}`,
        invoiceNumber: `INV-NX-2026-JUN-${normalizedResidentFlat.replace(/[^A-Z0-9]/g, '')}`,
        flatNumber: normalizedResidentFlat,
        residentName: currentResidentName || 'Resident',
        title: 'June 2026 Monthly Maintenance & Smart Utility Dues',
        amount: 4680,
        dueDate: '2026-06-10',
        status: 'PAID',
        paymentDate: '2026-06-08',
        paymentMethod: 'NET_BANKING',
        breakdown: {
          maintenanceFee: 3200,
          waterCharges: 580,
          electricityCharges: 500,
          parkingFee: 400,
        },
      },
    ];

    return fallbackInvoices;
  }, [invoices, normalizedResidentFlat, currentResidentName]);

  // Display invoices based on role
  const displayedInvoices = useMemo(() => {
    if (isResident) {
      return residentInvoices;
    }

    return invoices.filter((inv) => {
      const matchSearch =
        inv.flatNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.residentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'PAID' && inv.status === 'PAID') ||
        (statusFilter === 'OVERDUE' && inv.status === 'OVERDUE') ||
        (statusFilter === 'DUE' && inv.status === 'UNPAID');

      return matchSearch && matchStatus;
    });
  }, [isResident, residentInvoices, invoices, searchQuery, statusFilter]);

  // Resident Personal Ledger Computation with Rich Automatic Visual Tagging
  const residentLedgerEntries: LedgerEntry[] = useMemo(() => {
    return [
      {
        id: 'ledg-01',
        date: '2026-08-01',
        referenceNo: `BILL-AUG-MAINT-${normalizedResidentFlat}`,
        description: 'August 2026 Base Maintenance (Security, Lifts, Common Area Upkeep)',
        category: 'MAINTENANCE',
        tag: 'MAINTENANCE',
        debit: 3200,
        balance: 4800,
        status: 'PENDING',
      },
      {
        id: 'ledg-02',
        date: '2026-08-01',
        referenceNo: `BILL-AUG-UTIL-${normalizedResidentFlat}`,
        description: 'August 2026 IoT Metered Water & Substation Electricity Consumption',
        category: 'WATER',
        tag: 'UTILITY',
        debit: 1200,
        balance: 1600,
        status: 'PENDING',
      },
      {
        id: 'ledg-03',
        date: '2026-08-01',
        referenceNo: `BILL-AUG-AMEN-${normalizedResidentFlat}`,
        description: 'Reserved Basement Parking Slot #P-42 & Clubhouse Access',
        category: 'PARKING',
        tag: 'AMENITY',
        debit: 400,
        balance: 400,
        status: 'PENDING',
      },
      {
        id: 'ledg-04',
        date: '2026-07-06',
        referenceNo: `TXN-UPI-${normalizedResidentFlat}-7782`,
        description: 'Payment Received via UPI (Razorpay UTR: RZP_78291)',
        category: 'PAYMENT_CREDIT',
        tag: 'PAYMENT_CREDIT',
        credit: 4750,
        balance: 0,
        status: 'SETTLED',
      },
      {
        id: 'ledg-05',
        date: '2026-07-01',
        referenceNo: `BILL-JUL-MAINT-${normalizedResidentFlat}`,
        description: 'July 2026 Base Maintenance Fee',
        category: 'MAINTENANCE',
        tag: 'MAINTENANCE',
        debit: 3200,
        balance: 4750,
        status: 'SETTLED',
      },
      {
        id: 'ledg-06',
        date: '2026-07-01',
        referenceNo: `BILL-JUL-UTIL-${normalizedResidentFlat}`,
        description: 'July 2026 Smart Water & Power Metered Usage Share',
        category: 'POWER',
        tag: 'UTILITY',
        debit: 1150,
        balance: 1550,
        status: 'SETTLED',
      },
      {
        id: 'ledg-07',
        date: '2026-07-01',
        referenceNo: `BILL-JUL-AMEN-${normalizedResidentFlat}`,
        description: 'Basement Parking Slot #P-42 Maintenance & EV Charger Readiness',
        category: 'PARKING',
        tag: 'AMENITY',
        debit: 400,
        balance: 400,
        status: 'SETTLED',
      },
      {
        id: 'ledg-08',
        date: '2026-06-08',
        referenceNo: `TXN-NETBANK-${normalizedResidentFlat}-3319`,
        description: 'Payment Received via HDFC NetBanking (Ref: HDFC9901)',
        category: 'PAYMENT_CREDIT',
        tag: 'PAYMENT_CREDIT',
        credit: 4680,
        balance: 0,
        status: 'SETTLED',
      },
      {
        id: 'ledg-09',
        date: '2026-06-01',
        referenceNo: `BILL-JUN-MAINT-${normalizedResidentFlat}`,
        description: 'June 2026 Base Maintenance Fee',
        category: 'MAINTENANCE',
        tag: 'MAINTENANCE',
        debit: 3200,
        balance: 4680,
        status: 'SETTLED',
      },
      {
        id: 'ledg-10',
        date: '2026-06-01',
        referenceNo: `BILL-JUN-UTIL-${normalizedResidentFlat}`,
        description: 'June 2026 Water Metering & Power Dues',
        category: 'WATER',
        tag: 'UTILITY',
        debit: 1080,
        balance: 1480,
        status: 'SETTLED',
      },
      {
        id: 'ledg-11',
        date: '2026-06-01',
        referenceNo: `BILL-JUN-AMEN-${normalizedResidentFlat}`,
        description: 'Basement Parking Slot #P-42 Maintenance',
        category: 'PARKING',
        tag: 'AMENITY',
        debit: 400,
        balance: 400,
        status: 'SETTLED',
      },
    ];
  }, [normalizedResidentFlat]);

  // Filtered ledger entries based on visual tags
  const filteredLedgerEntries = useMemo(() => {
    if (ledgerTagFilter === 'ALL') return residentLedgerEntries;
    return residentLedgerEntries.filter((item) => item.tag === ledgerTagFilter);
  }, [residentLedgerEntries, ledgerTagFilter]);

  // Totals for Resident
  const residentOutstanding = residentInvoices
    .filter((i) => i.status !== 'PAID')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const residentTotalPaid = residentInvoices
    .filter((i) => i.status === 'PAID')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const latestPaidInvoice = residentInvoices.find((i) => i.status === 'PAID');
  const activeUnpaidInvoice = residentInvoices.find((i) => i.status !== 'PAID');

  // Totals for Admin
  const adminTotalCollected = invoices
    .filter((i) => i.status === 'PAID')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const adminTotalOutstanding = invoices
    .filter((i) => i.status !== 'PAID')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const handleSimulatePayment = () => {
    if (!selectedInvoice) return;
    setPaying(true);
    setTimeout(() => {
      onPayInvoice(selectedInvoice.id, payMethod);
      
      // Trigger in-app notification for payment completion
      if (onAddSecurityAlert) {
        onAddSecurityAlert({
          title: `Payment Received: Invoice ${selectedInvoice.invoiceNumber}`,
          severity: 'LOW',
          type: 'PAYMENT_RECEIVED',
          category: 'BILLING_PAYMENTS',
          location: `Flat ${selectedInvoice.flatNumber}`,
          societyId: activeSocietyId,
          targetFlatNumber: selectedInvoice.flatNumber,
          targetRole: 'RESIDENT',
          details: `Full payment of ₹${selectedInvoice.amount.toLocaleString('en-IN')} confirmed via ${payMethod}. Official GST tax receipt generated.`,
          telemetryMetric: {
            label: 'Amount Paid',
            value: `₹${selectedInvoice.amount.toLocaleString('en-IN')}`,
            unit: 'INR',
          },
        });
      }

      setSelectedInvoice(null);
      setPaying(false);
      setAlertSuccessMsg(`Payment of ₹${selectedInvoice.amount.toLocaleString('en-IN')} confirmed! An in-app receipt alert was dispatched.`);
      setTimeout(() => setAlertSuccessMsg(null), 5000);
    }, 1000);
  };

  // Open UPI QR Modal for specific invoice
  const handleOpenUpiQrForInvoice = (inv: PaymentInvoice) => {
    setQrModalInvoice(inv);
    setQrModalCustomData(null);
    setShowUpiQrModal(true);
  };

  // Open UPI QR Modal for upcoming forecast dues
  const handleOpenUpiQrForForecast = (amount: number, title: string, dueDate: string) => {
    setQrModalInvoice(null);
    setQrModalCustomData({ amount, title, dueDate });
    setShowUpiQrModal(true);
  };

  // Confirm payment via QR modal
  const handleUpiQrPaymentConfirmed = (invoiceId: string) => {
    onPayInvoice(invoiceId, 'UPI');
    if (onAddSecurityAlert) {
      onAddSecurityAlert({
        title: `UPI QR Payment Settled: Flat ${normalizedResidentFlat}`,
        severity: 'LOW',
        type: 'PAYMENT_RECEIVED',
        category: 'BILLING_PAYMENTS',
        location: `Flat ${normalizedResidentFlat}`,
        societyId: activeSocietyId,
        targetFlatNumber: normalizedResidentFlat,
        targetRole: 'RESIDENT',
        details: `UPI dynamic transfer verified. Official digital receipt generated for Flat ${normalizedResidentFlat}.`,
        telemetryMetric: {
          label: 'UPI Transfer',
          value: `₹${residentOutstanding || 4800}`,
          unit: 'INR',
        },
      });
    }
    setAlertSuccessMsg(`UPI transfer settled successfully! Thank you for the on-time payment.`);
    setTimeout(() => setAlertSuccessMsg(null), 5000);
  };

  // Trigger in-app notification for new invoice or overdue (Accountant desk)
  const handleTriggerInvoiceAlert = (type: 'NEW_INVOICE' | 'OVERDUE') => {
    if (!onAddSecurityAlert) return;

    if (type === 'NEW_INVOICE') {
      const inv = activeUnpaidInvoice || residentInvoices[0];
      const invNumber = inv ? inv.invoiceNumber : `INV-NX-2026-AUG-${normalizedResidentFlat}`;
      const amount = inv ? inv.amount : 4800;
      const dueDate = inv ? inv.dueDate : '2026-08-10';

      onAddSecurityAlert({
        title: `New Maintenance Invoice Generated: ${invNumber}`,
        severity: 'MEDIUM',
        type: 'NEW_INVOICE_GENERATED',
        category: 'BILLING_PAYMENTS',
        location: `Flat ${normalizedResidentFlat}`,
        societyId: activeSocietyId,
        targetFlatNumber: normalizedResidentFlat,
        targetRole: 'RESIDENT',
        details: `Monthly maintenance & IoT smart utilities invoice for August 2026 is generated for Flat ${normalizedResidentFlat}. Total amount due: ₹${amount.toLocaleString('en-IN')} by ${dueDate}.`,
        telemetryMetric: {
          label: 'Invoice Amount',
          value: `₹${amount.toLocaleString('en-IN')}`,
          unit: 'INR',
        },
      });

      setAlertSuccessMsg(`In-app alert for "New Invoice Generated (${invNumber})" has been broadcast to the Notification Center!`);
      setTimeout(() => setAlertSuccessMsg(null), 5000);
    } else {
      const inv = activeUnpaidInvoice || residentInvoices[0];
      const amount = inv ? inv.amount : 4800;

      onAddSecurityAlert({
        title: `Payment Overdue Notice: Flat ${normalizedResidentFlat}`,
        severity: 'HIGH',
        type: 'PAYMENT_OVERDUE',
        category: 'BILLING_PAYMENTS',
        location: `Flat ${normalizedResidentFlat}`,
        societyId: activeSocietyId,
        targetFlatNumber: normalizedResidentFlat,
        targetRole: 'RESIDENT',
        details: `Urgent: Maintenance & utility dues of ₹${amount.toLocaleString('en-IN')} for Flat ${normalizedResidentFlat} are overdue. Please pay immediately via UPI/Cards to prevent utility penalty charges.`,
        telemetryMetric: {
          label: 'Overdue Dues',
          value: `₹${amount.toLocaleString('en-IN')}`,
          unit: 'INR',
        },
      });

      setAlertSuccessMsg(`In-app alert for "Payment Overdue Warning" has been sent to the Notification Center!`);
      setTimeout(() => setAlertSuccessMsg(null), 5000);
    }
  };

  // Printable statement handler
  const handlePrintStatement = () => {
    if (isNativeApp()) {
      void shareElementAsPdf('printable-statement-sheet', 'nexus_resident_statement.pdf');
      return;
    }
    window.print();
  };

  const handlePrintReceipt = () => {
    if (isNativeApp()) {
      void shareElementAsPdf('gst-receipt-card', `nexus_receipt_${viewingReceiptInvoice?.invoiceNumber || 'invoice'}.pdf`);
      return;
    }
    window.print();
  };

  // Helper for rendering visual tags
  const renderLedgerTagBadge = (tag: LedgerTag) => {
    switch (tag) {
      case 'MAINTENANCE':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-blue-950/80 text-blue-300 border border-blue-700/60 shadow-sm">
            <Building className="w-2.5 h-2.5 text-blue-400" />
            <span>Maintenance</span>
          </span>
        );
      case 'UTILITY':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-amber-950/80 text-amber-300 border border-amber-700/60 shadow-sm">
            <Zap className="w-2.5 h-2.5 text-amber-400" />
            <span>Utility</span>
          </span>
        );
      case 'AMENITY':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-purple-950/80 text-purple-300 border border-purple-700/60 shadow-sm">
            <Sparkles className="w-2.5 h-2.5 text-purple-400" />
            <span>Amenity</span>
          </span>
        );
      case 'PAYMENT_CREDIT':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-700/60 shadow-sm">
            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
            <span>Payment Credit</span>
          </span>
        );
    }
  };

  return (
    <div id="payments-module-container" className="p-4 sm:p-6 space-y-6 text-slate-200">
      {/* SUCCESS BANNER */}
      {alertSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs flex items-center justify-between shadow-lg animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-medium">{alertSuccessMsg}</span>
          </div>
          <button
            onClick={() => setAlertSuccessMsg(null)}
            className="text-slate-400 hover:text-white p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                {isResident
                  ? `My Maintenance Invoicing & Financial Ledger`
                  : `Smart Payments, Invoicing & Society Financial Ledger`}
              </h2>
              <p className="text-xs text-slate-400">
                {isResident
                  ? `Personal billing statement, automated GST receipts, utility breakdown & UPI payments for Flat ${normalizedResidentFlat} (${currentResidentName})`
                  : `Centralized community revenue ledger, automated maintenance billing & compliance tracking`}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls Header */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Generate QR for UPI Header Button */}
          {isResident && (
            <button
              id="header-generate-qr-btn"
              onClick={() => {
                const targetInv = activeUnpaidInvoice || residentInvoices[0];
                handleOpenUpiQrForInvoice(targetInv);
              }}
              className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-md shadow-emerald-950/50"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Generate QR for UPI</span>
            </button>
          )}

          {/* Notification Trigger Console - Restricted to Society Accountant / Admins only */}
          {isAdminOrAccountant && (
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1.5 rounded-xl">
              <div className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono text-emerald-400 uppercase font-semibold border-r border-slate-800 mr-1">
                <Sparkles className="w-3 h-3 text-emerald-400" />
                <span>Accountant Desk</span>
              </div>
              <button
                id="trigger-new-invoice-alert-btn"
                onClick={() => handleTriggerInvoiceAlert('NEW_INVOICE')}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition text-[11px]"
                title="Accountant tool: Broadcast new billing alert"
              >
                <BellRing className="w-3.5 h-3.5 text-cyan-400" />
                <span>Dispatch Bill Alert</span>
              </button>
              <button
                id="trigger-overdue-alert-btn"
                onClick={() => handleTriggerInvoiceAlert('OVERDUE')}
                className="px-2.5 py-1.5 bg-red-950/50 hover:bg-red-900/60 text-red-300 border border-red-800/40 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition text-[11px]"
                title="Accountant tool: Broadcast overdue notice"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                <span>Dispatch Overdue Notice</span>
              </button>
            </div>
          )}

          {/* Flat Badge for Resident */}
          {isResident && (
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3.5 py-1.5 rounded-xl text-xs">
              <User className="w-4 h-4 text-cyan-400" />
              <div>
                <span className="text-[10px] text-slate-500 block uppercase font-mono">Logged-in Resident</span>
                <span className="font-bold text-white font-mono">
                  Flat {normalizedResidentFlat} • {currentResidentName}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* PAYMENT FORECAST COMPONENT (TOP OF PAYMENTS MODULE) */}
      {isResident && (
        <PaymentForecast
          currentResidentFlat={normalizedResidentFlat}
          currentResidentName={currentResidentName}
          outstandingAmount={residentOutstanding}
          onGenerateQrForUpcoming={handleOpenUpiQrForForecast}
        />
      )}

      {/* METRIC CARDS (SCOPED FOR RESIDENT OR ADMIN) */}
      {isResident ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Outstanding Due */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-medium">My Outstanding Due</span>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                  residentOutstanding === 0
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    : 'bg-amber-950 text-amber-400 border border-amber-800'
                }`}
              >
                {residentOutstanding === 0 ? 'All Cleared' : 'Payment Due'}
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white font-mono">
              ₹{residentOutstanding.toLocaleString('en-IN')}
            </div>
            <div className="flex items-center justify-between pt-1">
              <p className="text-[11px] text-slate-400">
                {residentOutstanding > 0
                  ? 'Due by 10th August 2026. Zero late penalty if paid today.'
                  : 'No pending dues on your account. Thank you!'}
              </p>
              {residentOutstanding > 0 && (
                <button
                  onClick={() => {
                    const targetInv = activeUnpaidInvoice || residentInvoices[0];
                    handleOpenUpiQrForInvoice(targetInv);
                  }}
                  className="text-[10px] text-emerald-400 hover:text-emerald-300 font-mono font-bold flex items-center gap-1"
                >
                  <QrCode className="w-3 h-3" />
                  <span>Scan QR</span>
                </button>
              )}
            </div>
          </div>

          {/* Last Payment */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-medium">My Last Payment</span>
              <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Auto-Receipt Generated
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-emerald-400 font-mono">
              ₹{(latestPaidInvoice?.amount || 4750).toLocaleString('en-IN')}
            </div>
            <p className="text-[11px] text-slate-400">
              Settled via {latestPaidInvoice?.paymentMethod || 'UPI'} on{' '}
              {latestPaidInvoice?.paymentDate || '2026-07-06'}
            </p>
          </div>

          {/* Total Paid This Year */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-medium">Total Paid (FY 2026-27)</span>
              <span className="text-[10px] font-mono text-cyan-400">GST Input Eligible</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-indigo-400 font-mono">
              ₹{residentTotalPaid.toLocaleString('en-IN')}
            </div>
            <div className="flex items-center justify-between pt-1">
              <p className="text-[11px] text-slate-400">
                Official GST Tax receipts available for download below.
              </p>
              <button
                id="btn-download-ledger-summary-quick"
                onClick={() => setShowLedgerPdfPreview(true)}
                className="text-[10px] text-cyan-400 underline hover:text-cyan-300 font-mono whitespace-nowrap ml-2"
              >
                Statement PDF
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Admin Society-Wide Metric Cards */
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">Total August Revenue Collected</span>
            <span className="text-2xl font-bold text-emerald-400 font-mono">₹{adminTotalCollected.toLocaleString('en-IN')}</span>
            <span className="text-[10px] text-slate-400 font-mono block">Auto GST Receipts Generated</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">Outstanding Dues (Community)</span>
            <span className="text-2xl font-bold text-amber-400 font-mono">₹{adminTotalOutstanding.toLocaleString('en-IN')}</span>
            <span className="text-[10px] text-amber-400/80 font-mono block">Pending Collection</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1">
            <span className="text-[10px] text-slate-500 font-mono uppercase block">On-Time Payment Compliance</span>
            <span className="text-2xl font-bold text-indigo-400 font-mono">92.8%</span>
            <span className="text-[10px] text-slate-400 font-mono block">UPI & WhatsApp Reminders Active</span>
          </div>
        </div>
      )}

      {/* VISUAL TREND CHART: 6-MONTH SPENDING OVERVIEW SCOPED TO FLAT */}
      {isResident && (
        <PaymentTrendChart
          currentResidentFlat={normalizedResidentFlat}
          currentResidentName={currentResidentName}
          invoices={residentInvoices}
        />
      )}

      {/* TABS: Invoices vs Personal Ledger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-2 gap-3">
        <div className="flex items-center gap-2">
          <button
            id="tab-invoices-btn"
            onClick={() => setActiveSubTab('INVOICES')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
              activeSubTab === 'INVOICES'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{isResident ? `My Invoices & Utility Bills` : `All Invoices & Bills`}</span>
          </button>
          <button
            id="tab-ledger-btn"
            onClick={() => setActiveSubTab('LEDGER')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
              activeSubTab === 'LEDGER'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/30'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>{isResident ? `My Flat Financial Ledger` : `Society Financial Ledger`}</span>
          </button>
        </div>

        {/* Ledger PDF Button & Filters */}
        <div className="flex items-center gap-2">
          {isResident && (
            <>
              <button
                id="btn-quick-generate-qr"
                onClick={() => {
                  const targetInv = activeUnpaidInvoice || residentInvoices[0];
                  handleOpenUpiQrForInvoice(targetInv);
                }}
                className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
              >
                <QrCode className="w-3.5 h-3.5 text-emerald-400" />
                <span>Generate QR for UPI</span>
              </button>
              <button
                id="btn-open-pdf-statement-modal"
                onClick={() => setShowLedgerPdfPreview(true)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
              >
                <Download className="w-3.5 h-3.5 text-indigo-400" />
                <span>PDF Statement</span>
              </button>
            </>
          )}

          {/* Admin Filters */}
          {!isResident && activeSubTab === 'INVOICES' && (
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search flat / resident..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
              >
                <option value="ALL">All Status</option>
                <option value="PAID">Paid</option>
                <option value="DUE">Due</option>
                <option value="OVERDUE">Overdue</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* SUBTAB 1: INVOICES & UTILITY BILLS */}
      {activeSubTab === 'INVOICES' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-white">
              {isResident
                ? `Itemized Maintenance & Utility Invoices for Flat ${normalizedResidentFlat}`
                : `Community Maintenance Invoices (Rupee Ledger)`}
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              Showing {displayedInvoices.length} {displayedInvoices.length === 1 ? 'Invoice' : 'Invoices'}
            </span>
          </div>

          <div className="space-y-3">
            {displayedInvoices.map((inv) => (
              <div
                key={inv.id}
                className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-5 transition hover:border-slate-700/80"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-xs text-indigo-400 bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-800/40">
                      {inv.invoiceNumber}
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-slate-800 text-slate-200 text-xs font-bold font-mono">
                      Flat {inv.flatNumber} • {inv.residentName}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                        inv.status === 'PAID'
                          ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                          : inv.status === 'OVERDUE'
                          ? 'bg-red-950 text-red-400 border border-red-800'
                          : 'bg-amber-950 text-amber-400 border border-amber-800'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-white">{inv.title}</p>

                  {/* Breakdown summary */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono pt-1">
                    <div className="bg-slate-950/70 p-2 rounded-xl border border-slate-800/80">
                      <span className="text-slate-500 block text-[10px]">Maintenance</span>
                      <span className="font-bold text-slate-300">₹{inv.breakdown.maintenanceFee.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="bg-slate-950/70 p-2 rounded-xl border border-slate-800/80">
                      <span className="text-slate-500 block text-[10px]">Water Charges</span>
                      <span className="font-bold text-sky-400">₹{inv.breakdown.waterCharges.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="bg-slate-950/70 p-2 rounded-xl border border-slate-800/80">
                      <span className="text-slate-500 block text-[10px]">Electricity Share</span>
                      <span className="font-bold text-amber-400">₹{inv.breakdown.electricityCharges.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="bg-slate-950/70 p-2 rounded-xl border border-slate-800/80">
                      <span className="text-slate-500 block text-[10px]">Reserved Parking</span>
                      <span className="font-bold text-slate-300">₹{inv.breakdown.parkingFee.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {inv.breakdown.penalties && inv.breakdown.penalties > 0 && (
                    <div className="text-xs text-red-400 font-mono">
                      Late Payment Penalty: +₹{inv.breakdown.penalties.toLocaleString('en-IN')}
                    </div>
                  )}
                </div>

                {/* Amount & Actions */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-800 gap-3 min-w-[200px]">
                  <div className="text-left sm:text-right">
                    <span className="text-2xl font-bold font-mono text-white block">
                      ₹{inv.amount.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {inv.status === 'PAID' ? `Paid on ${inv.paymentDate || '2026-08-02'}` : `Due by ${inv.dueDate}`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {inv.status !== 'PAID' ? (
                      <>
                        <button
                          id={`btn-generate-qr-${inv.id}`}
                          onClick={() => handleOpenUpiQrForInvoice(inv)}
                          className="px-3 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                          title="Generate instant QR code for UPI apps"
                        >
                          <QrCode className="w-3.5 h-3.5 text-emerald-400" />
                          <span>UPI QR</span>
                        </button>
                        <button
                          id={`btn-pay-inv-${inv.id}`}
                          onClick={() => setSelectedInvoice(inv)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-950/50 transition flex items-center gap-1.5"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Pay Now</span>
                        </button>
                      </>
                    ) : (
                      <button
                        id={`btn-receipt-${inv.id}`}
                        onClick={() => setViewingReceiptInvoice(inv)}
                        className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs flex items-center space-x-1.5 transition border border-slate-700/60"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-400" />
                        <span>GST Tax Receipt</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 2: FINAL FINANCIAL LEDGER WITH VISUAL TAGGING */}
      {activeSubTab === 'LEDGER' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-400" />
                <span>
                  {isResident
                    ? `Account Statement & Financial Ledger — Flat ${normalizedResidentFlat}`
                    : `Society General Ledger & Account Book`}
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                {isResident
                  ? `Chronological log of billed charges and payment credits with automated category tagging.`
                  : `Comprehensive financial audit trail for all flats and resident accounts.`}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="text-xs text-slate-400 font-mono">
                Current Balance:{' '}
                <strong className={residentOutstanding > 0 ? 'text-amber-400' : 'text-emerald-400'}>
                  ₹{residentOutstanding.toLocaleString('en-IN')}
                </strong>
              </span>

              {/* Download PDF Button */}
              <button
                id="btn-download-pdf-ledger-tab"
                onClick={() => setShowLedgerPdfPreview(true)}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-950/50 transition flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Download PDF Statement</span>
              </button>
            </div>
          </div>

          {/* Visual Tagging Filter Bar */}
          <div className="flex flex-wrap items-center gap-2 bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold mr-2 font-mono">
              <Tag className="w-3.5 h-3.5 text-indigo-400" />
              <span>Category Filter:</span>
            </div>
            {[
              { id: 'ALL', label: 'All Entries' },
              { id: 'MAINTENANCE', label: 'Maintenance' },
              { id: 'UTILITY', label: 'Utility' },
              { id: 'AMENITY', label: 'Amenity' },
              { id: 'PAYMENT_CREDIT', label: 'Payment Credits' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setLedgerTagFilter(cat.id as any)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition ${
                  ledgerTagFilter === cat.id
                    ? 'bg-indigo-600 text-white shadow'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 uppercase font-mono text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Tag</th>
                  <th className="py-3 px-4">Ref / Txn ID</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-right">Debit (Charges)</th>
                  <th className="py-3 px-4 text-right">Credit (Paid)</th>
                  <th className="py-3 px-4 text-right">Balance</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {filteredLedgerEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4 text-slate-300 whitespace-nowrap">{entry.date}</td>
                    <td className="py-3 px-4 whitespace-nowrap">{renderLedgerTagBadge(entry.tag)}</td>
                    <td className="py-3 px-4 text-indigo-400 font-semibold">{entry.referenceNo}</td>
                    <td className="py-3 px-4 font-sans text-slate-200">{entry.description}</td>
                    <td className="py-3 px-4 text-right text-red-400 font-bold">
                      {entry.debit ? `₹${entry.debit.toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-400 font-bold">
                      {entry.credit ? `₹${entry.credit.toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td className="py-3 px-4 text-right text-white font-bold">
                      ₹{entry.balance.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          entry.status === 'SETTLED'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                            : 'bg-amber-950 text-amber-400 border border-amber-800'
                        }`}
                      >
                        {entry.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/60 font-mono gap-2">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <ShieldCheck className="w-4 h-4" /> Digitally Verified Ledger (SHA-256 Signed by RWA Treasurer)
            </span>
            <div className="flex items-center gap-3">
              <span>All amounts in INR (₹)</span>
              <button
                onClick={() => setShowLedgerPdfPreview(true)}
                className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1"
              >
                <span>Printable Copy</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE PDF STATEMENT MODAL */}
      {showLedgerPdfPreview && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-3xl w-full p-6 sm:p-8 space-y-6 text-slate-100 shadow-2xl relative">
            {/* Modal Controls Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2 text-emerald-400">
                <FileText className="w-5 h-5" />
                <span className="font-bold text-sm tracking-wide uppercase">Printable Resident Financial Statement</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  id="print-statement-now-btn"
                  onClick={handlePrintStatement}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 transition shadow"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save as PDF</span>
                </button>
                <button
                  onClick={() => setShowLedgerPdfPreview(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Formatted Statement Paper Sheet */}
            <div id="printable-statement-sheet" className="bg-white text-slate-900 rounded-xl p-6 sm:p-8 space-y-6 shadow-inner font-sans border border-slate-300">
              {/* Society Header */}
              <div className="border-b-2 border-slate-900 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900">
                    NEXUS HEIGHTS CO-OPERATIVE HOUSING SOCIETY
                  </h1>
                  <p className="text-xs text-slate-600 font-medium">
                    Plot 12-B, Bandra Kurla Complex (BKC), Mumbai, Maharashtra - 400051
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Registration No: BOM/HSG/2024/7719 • GSTIN: 27AAACN1234F1Z8
                  </p>
                </div>
                <div className="text-right sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0">
                  <span className="text-[10px] uppercase font-bold text-indigo-700 block font-mono">Official Resident Ledger</span>
                  <span className="text-xs font-mono text-slate-600">Generated: {new Date().toLocaleDateString('en-GB')}</span>
                </div>
              </div>

              {/* Resident Profile Box */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 font-mono uppercase block">Resident Name</span>
                  <span className="font-bold text-slate-900">{currentResidentName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-mono uppercase block">Unit / Flat No</span>
                  <span className="font-black text-indigo-700 font-mono text-sm">Flat {normalizedResidentFlat}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-mono uppercase block">Billing Period</span>
                  <span className="font-semibold text-slate-800">Q1-Q2 (FY 2026-27)</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-mono uppercase block">Closing Balance</span>
                  <span className="font-black font-mono text-sm text-slate-900">
                    ₹{residentOutstanding.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Ledger Table */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 font-mono">
                  Detailed Itemized Ledger Entries (With Category Tags)
                </h4>
                <table className="w-full text-left text-xs border-collapse border border-slate-300">
                  <thead className="bg-slate-100 text-slate-700 font-mono text-[10px] uppercase">
                    <tr>
                      <th className="p-2 border border-slate-300">Date</th>
                      <th className="p-2 border border-slate-300">Category</th>
                      <th className="p-2 border border-slate-300">Reference No</th>
                      <th className="p-2 border border-slate-300">Particulars / Description</th>
                      <th className="p-2 border border-slate-300 text-right">Debit (₹)</th>
                      <th className="p-2 border border-slate-300 text-right">Credit (₹)</th>
                      <th className="p-2 border border-slate-300 text-right">Balance (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-mono text-[11px]">
                    {residentLedgerEntries.map((row) => (
                      <tr key={row.id}>
                        <td className="p-2 border border-slate-300 text-slate-700">{row.date}</td>
                        <td className="p-2 border border-slate-300 font-bold text-[10px] text-indigo-800">{row.tag}</td>
                        <td className="p-2 border border-slate-300 font-semibold text-indigo-900">{row.referenceNo}</td>
                        <td className="p-2 border border-slate-300 text-slate-800 font-sans">{row.description}</td>
                        <td className="p-2 border border-slate-300 text-right text-red-700 font-bold">
                          {row.debit ? row.debit.toLocaleString('en-IN') : '—'}
                        </td>
                        <td className="p-2 border border-slate-300 text-right text-emerald-700 font-bold">
                          {row.credit ? row.credit.toLocaleString('en-IN') : '—'}
                        </td>
                        <td className="p-2 border border-slate-300 text-right font-bold text-slate-900">
                          {row.balance.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary and Seal */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-300 items-end">
                <div className="space-y-1.5 text-xs text-slate-600">
                  <p className="font-bold text-slate-800">Important Notes:</p>
                  <p className="text-[11px]">• Maintenance dues are due on the 10th of every calendar month.</p>
                  <p className="text-[11px]">• Payments are accepted via UPI, IMPS, RTGS, or automated NACH mandate.</p>
                  <p className="text-[11px]">• For any billing discrepancies, contact accounts@nexusheights.smart</p>
                </div>

                <div className="text-right space-y-3 font-mono">
                  <div className="inline-block border border-dashed border-slate-400 p-2.5 rounded text-center bg-slate-50">
                    <span className="text-[10px] text-slate-500 block uppercase">Digitally Authenticated by</span>
                    <span className="font-bold text-xs text-indigo-900">RWA Treasurer & Auditor</span>
                    <span className="text-[9px] text-emerald-700 block font-mono">SHA-256: 9F8A2B...31E4</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Modal Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowLedgerPdfPreview(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs transition"
              >
                Close Preview
              </button>
              <button
                onClick={handlePrintStatement}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition shadow-lg shadow-indigo-950/50"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Statement</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DYNAMIC UPI QR MODAL */}
      {showUpiQrModal && (
        <UpiQrModal
          invoice={qrModalInvoice}
          customAmount={qrModalCustomData?.amount}
          customTitle={qrModalCustomData?.title}
          customDueDate={qrModalCustomData?.dueDate}
          currentResidentFlat={normalizedResidentFlat}
          currentResidentName={currentResidentName}
          onClose={() => {
            setShowUpiQrModal(false);
            setQrModalInvoice(null);
            setQrModalCustomData(null);
          }}
          onConfirmPayment={handleUpiQrPaymentConfirmed}
        />
      )}

      {/* STANDARD PAYMENT GATEWAY MODAL */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#0d1526] border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 text-slate-200 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-base text-white">Pay Invoice {selectedInvoice.invoiceNumber}</h3>
                <p className="text-xs text-slate-400">
                  Flat {selectedInvoice.flatNumber} • {selectedInvoice.residentName}
                </p>
              </div>
              <span className="text-xl font-mono font-bold text-indigo-400">
                ₹{selectedInvoice.amount.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <label className="text-slate-400 block font-medium">Select Instant Payment Method</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'UPI', label: 'UPI (GPay / PhonePe / Paytm)' },
                  { id: 'NET_BANKING', label: 'NetBanking (SBI/HDFC/ICICI)' },
                  { id: 'CREDIT_CARD', label: 'Credit / Debit Card' },
                  { id: 'AUTO_DEBIT', label: 'Auto-Debit NACH' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setPayMethod(item.id as any)}
                    className={`py-2 px-2.5 rounded-xl text-[11px] font-mono border text-left transition ${
                      payMethod === item.id
                        ? 'bg-indigo-950 text-indigo-300 border-indigo-600 font-bold'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] text-slate-400 space-y-1 font-mono">
              <div className="flex justify-between">
                <span>Maintenance Fee:</span>
                <span className="text-slate-200 font-bold">
                  ₹{selectedInvoice.breakdown.maintenanceFee.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Water & Electricity Meter Share:</span>
                <span className="text-slate-200 font-bold">
                  ₹{(selectedInvoice.breakdown.waterCharges + selectedInvoice.breakdown.electricityCharges).toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Parking Slot Reservation:</span>
                <span className="text-slate-200 font-bold">
                  ₹{selectedInvoice.breakdown.parkingFee.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-800 text-white font-bold text-xs">
                <span>Total Payable:</span>
                <span className="text-indigo-400">₹{selectedInvoice.amount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setSelectedInvoice(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs transition"
              >
                Cancel
              </button>
              <button
                id="confirm-pay-now-btn"
                onClick={handleSimulatePayment}
                disabled={paying}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-indigo-950/50 transition flex items-center gap-1.5"
              >
                {paying ? (
                  <>
                    <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Pay ₹{selectedInvoice.amount.toLocaleString('en-IN')} Now</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GST TAX RECEIPT MODAL */}
      {viewingReceiptInvoice && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div id="gst-receipt-card" className="bg-[#0f172a] border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-4 text-slate-200 shadow-2xl relative">
            <button
              onClick={() => setViewingReceiptInvoice(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-800 pb-4 text-center space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold block">
                Official GST Tax Invoice & Payment Receipt
              </span>
              <h3 className="font-bold text-lg text-white">NEXUS HEIGHTS RESIDENTIAL WELFARE ASSOCIATION</h3>
              <p className="text-[11px] text-slate-400">
                GSTIN: 27AAACN1234F1Z8 • Reg No: MH/RWA/2024/9912 • Bandra Kurla Complex, Mumbai
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono">
              <div>
                <span className="text-slate-500 block text-[10px]">Receipt Number</span>
                <span className="text-indigo-400 font-bold">{viewingReceiptInvoice.invoiceNumber}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Payment Date</span>
                <span className="text-white font-bold">{viewingReceiptInvoice.paymentDate || '2026-08-02'}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Billed To</span>
                <span className="text-white font-bold">{viewingReceiptInvoice.residentName}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">Flat / Unit Number</span>
                <span className="text-emerald-400 font-bold">Flat {viewingReceiptInvoice.flatNumber}</span>
              </div>
            </div>

            {/* Line Items */}
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between py-1 border-b border-slate-800 text-slate-400 text-[10px] uppercase">
                <span>Description (HSN 999598)</span>
                <span>Amount (INR)</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Society Common Area Maintenance</span>
                <span>₹{viewingReceiptInvoice.breakdown.maintenanceFee.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>IoT Metered Water Share</span>
                <span>₹{viewingReceiptInvoice.breakdown.waterCharges.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Sub-Station Power Share</span>
                <span>₹{viewingReceiptInvoice.breakdown.electricityCharges.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Smart Sensor Parking Slot</span>
                <span>₹{viewingReceiptInvoice.breakdown.parkingFee.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-700 text-white font-bold text-sm">
                <span>Total Amount Paid:</span>
                <span className="text-emerald-400">₹{viewingReceiptInvoice.amount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-[11px] text-slate-400 font-mono">
              <div className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>Paid via {viewingReceiptInvoice.paymentMethod || 'UPI'} • Verified</span>
              </div>
              <button
                onClick={handlePrintReceipt}
                className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg text-xs flex items-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
