import React, { useState, useEffect } from 'react';
import { UserRole, Building, Flat, Complaint, AmenityBooking } from '../types';
import {
  initAuth,
  googleSignIn,
  googleLogout,
  getAccessToken,
  fetchGmailProfile,
  listGmailMessages,
  sendGmailMessage,
  listCalendarEvents,
  createCalendarEvent,
  deleteCalendarEvent,
  GmailMessageSummary,
  GmailProfile,
  CalendarEventItem,
  WORKSPACE_SCOPES,
} from '../services/googleWorkspace';
import { User } from 'firebase/auth';
import {
  Mail,
  Calendar,
  Sparkles,
  Send,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  MapPin,
  Users,
  ShieldCheck,
  Building2,
  FileText,
  ExternalLink,
  Trash2,
  Lock,
  ChevronRight,
  Inbox,
  AlertCircle,
  Eye,
  X,
  Layers,
  ArrowUpRight,
  Check,
} from 'lucide-react';

interface GoogleWorkspaceHubProps {
  currentRole: UserRole;
  activeSocietyName?: string;
  buildings?: Building[];
  flats?: Flat[];
  complaints?: Complaint[];
  amenities?: AmenityBooking[];
}

export const GoogleWorkspaceHub: React.FC<GoogleWorkspaceHubProps> = ({
  currentRole,
  activeSocietyName = 'Nexus Heights Smart Community',
  buildings = [],
  flats = [],
  complaints = [],
  amenities = [],
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'GMAIL' | 'CALENDAR' | 'PERMISSIONS'>('GMAIL');

  // Gmail States
  const [gmailProfile, setGmailProfile] = useState<GmailProfile | null>(null);
  const [gmailMessages, setGmailMessages] = useState<GmailMessageSummary[]>([]);
  const [loadingGmail, setLoadingGmail] = useState(false);
  const [gmailSearchQuery, setGmailSearchQuery] = useState('');
  const [gmailFilterCategory, setGmailFilterCategory] = useState<'ALL' | 'NOTICES' | 'MAINTENANCE' | 'INVOICES'>('ALL');
  const [selectedMessage, setSelectedMessage] = useState<GmailMessageSummary | null>(null);

  // Compose Email States
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeCc, setComposeCc] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [sendSuccessMessage, setSendSuccessMessage] = useState<string | null>(null);

  // Email Confirmation Dialog (Mandatory for destructive/mutating operations)
  const [emailConfirmModal, setEmailConfirmModal] = useState<{
    isOpen: boolean;
    to: string;
    subject: string;
    body: string;
  } | null>(null);

  // Calendar States
  const [calendarEvents, setCalendarEvents] = useState<CalendarEventItem[]>([]);
  const [loadingCalendar, setLoadingCalendar] = useState(false);
  const [calendarSearchQuery, setCalendarSearchQuery] = useState('');

  // Create Event States
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false);
  const [eventSummary, setEventSummary] = useState('');
  const [eventDescription, setEventDescription] = useState('');
  const [eventLocation, setEventLocation] = useState(`${activeSocietyName} Clubhouse`);
  const [eventStartDate, setEventStartDate] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 1, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [eventEndDate, setEventEndDate] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 2, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [eventAttendees, setEventAttendees] = useState('');
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  const [calendarSuccessMessage, setCalendarSuccessMessage] = useState<string | null>(null);

  // Event Confirmation Dialog (Mandatory)
  const [eventConfirmModal, setEventConfirmModal] = useState<{
    isOpen: boolean;
    summary: string;
    start: string;
    end: string;
    location: string;
    description: string;
    attendees: string[];
  } | null>(null);

  // Delete Event Confirmation
  const [deleteEventModal, setDeleteEventModal] = useState<{
    isOpen: boolean;
    eventId: string;
    summary: string;
  } | null>(null);

  // Initialize Auth on Mount
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setCurrentUser(user);
        setAccessToken(token);
        loadWorkspaceData(token);
      },
      () => {
        setCurrentUser(null);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const loadWorkspaceData = async (token?: string) => {
    const activeToken = token || accessToken;
    if (!activeToken) return;

    // Load Gmail
    setLoadingGmail(true);
    try {
      const profile = await fetchGmailProfile();
      setGmailProfile(profile);
      const messages = await listGmailMessages(20);
      setGmailMessages(messages);
    } catch (err) {
      console.warn('Gmail fetch error:', err);
    } finally {
      setLoadingGmail(false);
    }

    // Load Calendar
    setLoadingCalendar(true);
    try {
      const events = await listCalendarEvents();
      setCalendarEvents(events);
    } catch (err) {
      console.warn('Calendar fetch error:', err);
    } finally {
      setLoadingCalendar(false);
    }
  };

  const handleSignIn = async () => {
    setIsAuthenticating(true);
    try {
      const res = await googleSignIn();
      if (res) {
        setCurrentUser(res.user);
        setAccessToken(res.accessToken);
        await loadWorkspaceData(res.accessToken);
      }
    } catch (err: any) {
      if (
        err?.code === 'auth/popup-closed-by-user' ||
        err?.code === 'auth/cancelled-popup-request' ||
        err?.code === 'auth/user-cancelled' ||
        err?.message?.includes('auth/popup-closed-by-user')
      ) {
        // Ignored benign user cancellation
        return;
      }
      console.error('Sign in error:', err);
      alert('Google Workspace sign in failed: ' + (err.message || 'Please try again.'));
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleSignOut = async () => {
    await googleLogout();
    setCurrentUser(null);
    setAccessToken(null);
    setGmailMessages([]);
    setCalendarEvents([]);
    setGmailProfile(null);
  };

  // Pre-load Template into Email Composer
  const applyEmailTemplate = (type: 'INVOICE' | 'WATER_CUTOFF' | 'AGM_NOTICE' | 'VISITOR_PASS') => {
    setIsComposeOpen(true);
    if (type === 'INVOICE') {
      setComposeSubject(`[${activeSocietyName}] Monthly Society Maintenance Invoice - Flat A-101`);
      setComposeTo('vikram.resident@example.com');
      setComposeBody(
        `Dear Resident,\n\nPlease find the maintenance summary for Flat A-101 for the current billing cycle:\n\n- Society: ${activeSocietyName}\n- Maintenance Dues: ₹4,850\n- Water Surcharge: ₹350\n- Total Payable: ₹5,200\n- Due Date: 15th of the Month\n\nPlease complete payment via the NexusOS resident app or bank transfer.\n\nWarm regards,\nManagement Committee, ${activeSocietyName}`
      );
    } else if (type === 'WATER_CUTOFF') {
      setComposeSubject(`[URGENT NOTICE] Scheduled Water Tank Cleaning & Outage - ${activeSocietyName}`);
      setComposeTo('residents-all@nexuscommunity.org');
      setComposeBody(
        `Dear Residents,\n\nPlease be informed that scheduled semi-annual cleaning and disinfection of the Overhead Water Tanks will take place on Tuesday, from 09:00 AM to 02:00 PM.\n\n- Affected Towers: Tower A (Alpha), Tower B (Beta), Tower C (Gamma)\n- Expected Inflow Resumption: 02:30 PM\n\nPlease store adequate drinking and domestic water beforehand.\n\nThank you for your cooperation.\nFacility Management Office, ${activeSocietyName}`
      );
    } else if (type === 'AGM_NOTICE') {
      setComposeSubject(`Notice: Annual General Meeting (AGM) & Election - ${activeSocietyName}`);
      setComposeTo('members@nexuscommunity.org');
      setComposeBody(
        `Dear Member & Resident,\n\nYou are cordially invited to the Annual General Body Meeting (AGM) of ${activeSocietyName}.\n\n- Date: Sunday, 10:00 AM - 01:00 PM\n- Venue: Central Clubhouse & Banquet Hall (and via Google Meet)\n- Key Agenda:\n  1. Review of Annual Audited Accounts & Solar ROI\n  2. Approval of Rainwater Harvesting Phase 2 Expansion\n  3. Election of New Management Committee Members\n\nWe look forward to your participation.\nSincerely,\nSecretary, ${activeSocietyName}`
      );
    } else if (type === 'VISITOR_PASS') {
      setComposeSubject(`[Gate Pass] Pre-Approved Visitor Access Token - ${activeSocietyName}`);
      setComposeTo('guest@example.com');
      setComposeBody(
        `Hello,\n\nA pre-approved visitor entry token has been generated for your arrival at ${activeSocietyName}:\n\n- Host Flat: Flat A-101 (Vikram Sharma)\n- Valid Gate: Smart Main Gate (SG90 Servo Barrier)\n- Security Pass Code: NX-7824\n\nUpon arrival, show this token to Security or scan the QR code at the automated ANPR terminal.\n\nHave a pleasant visit!\nSecurity Desk, ${activeSocietyName}`
      );
    }
  };

  // Trigger Confirmation Dialog before sending Email
  const handleInitiateSendEmail = () => {
    if (!composeTo || !composeSubject || !composeBody) {
      alert('Please fill in recipient email, subject, and message body.');
      return;
    }
    setEmailConfirmModal({
      isOpen: true,
      to: composeTo,
      subject: composeSubject,
      body: composeBody,
    });
  };

  // Confirmed Send Email Handler
  const handleExecuteSendEmail = async () => {
    if (!emailConfirmModal) return;
    setIsSendingEmail(true);
    try {
      await sendGmailMessage({
        to: emailConfirmModal.to,
        subject: emailConfirmModal.subject,
        bodyText: emailConfirmModal.body,
        cc: composeCc || undefined,
      });
      setEmailConfirmModal(null);
      setIsComposeOpen(false);
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
      setComposeCc('');
      setSendSuccessMessage(`Email successfully dispatched via Gmail to ${emailConfirmModal.to}`);
      setTimeout(() => setSendSuccessMessage(null), 6000);
      // Reload messages list
      await loadWorkspaceData();
    } catch (err: any) {
      alert('Failed to send email via Gmail: ' + (err.message || 'Unknown error'));
    } finally {
      setIsSendingEmail(false);
    }
  };

  // Pre-load Calendar Preset
  const applyCalendarPreset = (type: 'AGM' | 'WATER_CLEANING' | 'FIRE_DRILL' | 'CLUBHOUSE') => {
    setIsCreateEventOpen(true);
    const now = new Date();
    if (type === 'AGM') {
      setEventSummary(`[AGM] Annual General Meeting - ${activeSocietyName}`);
      setEventDescription('Annual review of society financial audits, solar rooftop efficiency, and RWA committee elections.');
      setEventLocation(`${activeSocietyName} Central Clubhouse`);
      const nextSunday = new Date(now);
      nextSunday.setDate(now.getDate() + ((7 - now.getDay()) % 7 || 7));
      nextSunday.setHours(10, 0, 0, 0);
      const endSunday = new Date(nextSunday);
      endSunday.setHours(13, 0, 0, 0);
      setEventStartDate(nextSunday.toISOString().slice(0, 16));
      setEventEndDate(endSunday.toISOString().slice(0, 16));
      setEventAttendees('committee@nexuscommunity.org');
    } else if (type === 'WATER_CLEANING') {
      setEventSummary(`[Maintenance] Overhead Tank Cleaning & Sensor Calibration`);
      setEventDescription('Semi-annual tank disinfection and ultrasonic flow sensor recalibration for Tower A, B, and C.');
      setEventLocation('Terrace Water Reservoirs');
      const nextTues = new Date(now);
      nextTues.setDate(now.getDate() + ((2 - now.getDay() + 7) % 7 || 7));
      nextTues.setHours(9, 0, 0, 0);
      const endTues = new Date(nextTues);
      endTues.setHours(14, 0, 0, 0);
      setEventStartDate(nextTues.toISOString().slice(0, 16));
      setEventEndDate(endTues.toISOString().slice(0, 16));
      setEventAttendees('facility@nexuscommunity.org');
    } else if (type === 'FIRE_DRILL') {
      setEventSummary(`[Safety] Community Fire Drill & Evacuation Practice`);
      setEventDescription('Mandatory residential fire safety demonstration, riser valve testing, and assembly area training.');
      setEventLocation('Main Society Central Lawn');
      const nextSat = new Date(now);
      nextSat.setDate(now.getDate() + ((6 - now.getDay() + 7) % 7 || 7));
      nextSat.setHours(11, 0, 0, 0);
      const endSat = new Date(nextSat);
      endSat.setHours(12, 30, 0, 0);
      setEventStartDate(nextSat.toISOString().slice(0, 16));
      setEventEndDate(endSat.toISOString().slice(0, 16));
      setEventAttendees('security@nexuscommunity.org');
    } else if (type === 'CLUBHOUSE') {
      setEventSummary(`[Booking] Clubhouse Banquet Hall - Resident Celebration`);
      setEventDescription('Private family celebration hosted by Flat A-101 (Vikram Sharma).');
      setEventLocation(`${activeSocietyName} Clubhouse`);
      const nextSat = new Date(now);
      nextSat.setDate(now.getDate() + ((6 - now.getDay() + 7) % 7 || 7));
      nextSat.setHours(18, 0, 0, 0);
      const endSat = new Date(nextSat);
      endSat.setHours(21, 0, 0, 0);
      setEventStartDate(nextSat.toISOString().slice(0, 16));
      setEventEndDate(endSat.toISOString().slice(0, 16));
      setEventAttendees('vikram.resident@example.com');
    }
  };

  // Trigger Confirmation Dialog before creating Calendar Event
  const handleInitiateCreateEvent = () => {
    if (!eventSummary || !eventStartDate || !eventEndDate) {
      alert('Please fill in event title, start date, and end date.');
      return;
    }
    const attendeesList = eventAttendees
      ? eventAttendees.split(',').map((e) => e.trim()).filter(Boolean)
      : [];

    setEventConfirmModal({
      isOpen: true,
      summary: eventSummary,
      start: eventStartDate,
      end: eventEndDate,
      location: eventLocation,
      description: eventDescription,
      attendees: attendeesList,
    });
  };

  // Confirmed Create Event Handler
  const handleExecuteCreateEvent = async () => {
    if (!eventConfirmModal) return;
    setIsCreatingEvent(true);
    try {
      await createCalendarEvent({
        summary: eventConfirmModal.summary,
        description: eventConfirmModal.description,
        location: eventConfirmModal.location,
        startDateTime: new Date(eventConfirmModal.start).toISOString(),
        endDateTime: new Date(eventConfirmModal.end).toISOString(),
        attendees: eventConfirmModal.attendees,
      });
      setEventConfirmModal(null);
      setIsCreateEventOpen(false);
      setEventSummary('');
      setEventDescription('');
      setEventAttendees('');
      setCalendarSuccessMessage(`Event "${eventConfirmModal.summary}" successfully synchronized to your Google Calendar!`);
      setTimeout(() => setCalendarSuccessMessage(null), 6000);
      await loadWorkspaceData();
    } catch (err: any) {
      alert('Failed to create Google Calendar event: ' + (err.message || 'Unknown error'));
    } finally {
      setIsCreatingEvent(false);
    }
  };

  // Confirmed Delete Event Handler
  const handleExecuteDeleteEvent = async () => {
    if (!deleteEventModal) return;
    try {
      await deleteCalendarEvent(deleteEventModal.eventId);
      setCalendarEvents((prev) => prev.filter((e) => e.id !== deleteEventModal.eventId));
      setCalendarSuccessMessage(`Event "${deleteEventModal.summary}" was removed from Google Calendar.`);
      setTimeout(() => setCalendarSuccessMessage(null), 5000);
      setDeleteEventModal(null);
    } catch (err: any) {
      alert('Failed to delete event: ' + (err.message || 'Unknown error'));
    }
  };

  // Filtered Gmail Messages
  const filteredMessages = gmailMessages.filter((msg) => {
    const q = gmailSearchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      msg.subject.toLowerCase().includes(q) ||
      msg.from.toLowerCase().includes(q) ||
      msg.snippet.toLowerCase().includes(q);

    if (!matchesSearch) return false;
    if (gmailFilterCategory === 'ALL') return true;
    if (gmailFilterCategory === 'NOTICES') {
      return (
        msg.subject.toLowerCase().includes('notice') ||
        msg.subject.toLowerCase().includes('circular') ||
        msg.subject.toLowerCase().includes('meeting')
      );
    }
    if (gmailFilterCategory === 'MAINTENANCE') {
      return (
        msg.subject.toLowerCase().includes('maintenance') ||
        msg.subject.toLowerCase().includes('water') ||
        msg.subject.toLowerCase().includes('repair') ||
        msg.subject.toLowerCase().includes('leak')
      );
    }
    if (gmailFilterCategory === 'INVOICES') {
      return (
        msg.subject.toLowerCase().includes('invoice') ||
        msg.subject.toLowerCase().includes('dues') ||
        msg.subject.toLowerCase().includes('payment') ||
        msg.subject.toLowerCase().includes('bill')
      );
    }
    return true;
  });

  return (
    <div id="google-workspace-hub" className="space-y-6 pb-12">
      {/* Top Banner & Title */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950/40 to-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20 border border-blue-400/30">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-xl font-bold text-white tracking-tight">
                    Google Workspace Hub
                  </h1>
                  <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-blue-950 border border-blue-700/60 text-blue-300 font-medium">
                    Gmail & Google Calendar Live
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Direct communication dispatch, resident circulars, maintenance billing emails, and synced society calendars.
                </p>
              </div>
            </div>
          </div>

          {/* Account Status / Sign In Button */}
          <div className="flex items-center space-x-3">
            {currentUser && accessToken ? (
              <div className="flex items-center space-x-3 p-2 bg-slate-950/80 border border-emerald-500/30 rounded-xl">
                <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-500/50 flex items-center justify-center text-emerald-300 font-bold text-xs">
                  {currentUser.displayName ? currentUser.displayName[0] : 'G'}
                </div>
                <div className="text-left pr-2">
                  <div className="flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-semibold text-slate-200">
                      {currentUser.displayName || 'Google Connected'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono truncate max-w-[180px]">
                    {currentUser.email}
                  </p>
                </div>
                <button
                  id="btn-workspace-signout"
                  onClick={handleSignOut}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-xs border border-slate-700/80 transition"
                  title="Disconnect Google Account"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                id="btn-workspace-signin"
                onClick={handleSignIn}
                disabled={isAuthenticating}
                className="flex items-center space-x-2.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-xs transition shadow-lg shadow-white/10 hover:shadow-white/20 active:scale-95 disabled:opacity-50"
              >
                {/* Official Google GSI SVG */}
                <svg className="w-4 h-4" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                <span>{isAuthenticating ? 'Connecting...' : 'Sign in with Google'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Workspace Quick Sub-Tabs */}
        <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4">
          <div className="flex items-center space-x-2">
            <button
              id="tab-gmail-hub"
              onClick={() => setActiveSubTab('GMAIL')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                activeSubTab === 'GMAIL'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Gmail Communications</span>
              {gmailMessages.length > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-blue-950 text-blue-200 text-[10px]">
                  {gmailMessages.length}
                </span>
              )}
            </button>
            <button
              id="tab-calendar-hub"
              onClick={() => setActiveSubTab('CALENDAR')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                activeSubTab === 'CALENDAR'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Google Calendar</span>
              {calendarEvents.length > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-indigo-950 text-indigo-200 text-[10px]">
                  {calendarEvents.length}
                </span>
              )}
            </button>
            <button
              id="tab-permissions-hub"
              onClick={() => setActiveSubTab('PERMISSIONS')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                activeSubTab === 'PERMISSIONS'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>OAuth & Scopes</span>
            </button>
          </div>

          <button
            onClick={() => loadWorkspaceData()}
            disabled={!accessToken || loadingGmail || loadingCalendar}
            className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800 hover:bg-slate-800 transition disabled:opacity-40"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingGmail || loadingCalendar ? 'animate-spin text-blue-400' : ''}`} />
            <span>Sync Live Feed</span>
          </button>
        </div>
      </div>

      {/* Notifications / Success Messages */}
      {sendSuccessMessage && (
        <div className="p-4 bg-emerald-950/80 border border-emerald-500/50 rounded-xl flex items-center justify-between text-emerald-200 text-xs animate-in fade-in">
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{sendSuccessMessage}</span>
          </div>
          <button onClick={() => setSendSuccessMessage(null)} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {calendarSuccessMessage && (
        <div className="p-4 bg-indigo-950/80 border border-indigo-500/50 rounded-xl flex items-center justify-between text-indigo-200 text-xs animate-in fade-in">
          <div className="flex items-center space-x-2.5">
            <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>{calendarSuccessMessage}</span>
          </div>
          <button onClick={() => setCalendarSuccessMessage(null)} className="text-indigo-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Not Signed In Banner (if unauthenticated) */}
      {!accessToken && (
        <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-2xl flex flex-col items-center text-center space-y-4 py-10">
          <div className="w-14 h-14 rounded-2xl bg-blue-950/60 border border-blue-700/40 flex items-center justify-center text-blue-400 shadow-inner">
            <Lock className="w-7 h-7" />
          </div>
          <div className="max-w-md space-y-1">
            <h3 className="text-base font-bold text-white">Google Workspace Access Required</h3>
            <p className="text-xs text-slate-400">
              Sign in with your Google account to read, compose, and send society emails via Gmail, and manage events on Google Calendar with your permission.
            </p>
          </div>
          <button
            onClick={handleSignIn}
            disabled={isAuthenticating}
            className="flex items-center space-x-2.5 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-xl shadow-blue-900/40 transition"
          >
            <span>{isAuthenticating ? 'Authorizing in popup...' : 'Connect Google Workspace Account'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 1: GMAIL COMMUNICATIONS HUB */}
      {/* ========================================================================= */}
      {activeSubTab === 'GMAIL' && (
        <div className="space-y-6">
          {/* Quick Action Dispatch Templates Bar */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-blue-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Official Society Email Dispatch Templates
                </h3>
              </div>
              <button
                id="btn-compose-custom-email"
                onClick={() => {
                  setComposeTo('');
                  setComposeSubject('');
                  setComposeBody('');
                  setComposeCc('');
                  setIsComposeOpen(true);
                }}
                disabled={!accessToken}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition shadow-md shadow-blue-600/20 disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Compose Email</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <button
                onClick={() => applyEmailTemplate('INVOICE')}
                disabled={!accessToken}
                className="p-3 bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-blue-500/50 rounded-xl text-left transition group disabled:opacity-50"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-800/50">
                    Billing & Dues
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-blue-400 transition" />
                </div>
                <div className="text-xs font-semibold text-white group-hover:text-blue-300">
                  Maintenance Invoice
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                  Dispatch monthly maintenance bill & due date.
                </p>
              </button>

              <button
                onClick={() => applyEmailTemplate('WATER_CUTOFF')}
                disabled={!accessToken}
                className="p-3 bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-amber-500/50 rounded-xl text-left transition group disabled:opacity-50"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono font-semibold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-md border border-amber-800/50">
                    Utility Emergency
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 transition" />
                </div>
                <div className="text-xs font-semibold text-white group-hover:text-amber-300">
                  Water Tank Outage Alert
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                  Broadcast scheduled cleaning & outage window.
                </p>
              </button>

              <button
                onClick={() => applyEmailTemplate('AGM_NOTICE')}
                disabled={!accessToken}
                className="p-3 bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-indigo-500/50 rounded-xl text-left transition group disabled:opacity-50"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono font-semibold text-indigo-400 bg-indigo-950/80 px-2 py-0.5 rounded-md border border-indigo-800/50">
                    Governance
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 transition" />
                </div>
                <div className="text-xs font-semibold text-white group-hover:text-indigo-300">
                  AGM Meeting Circular
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                  Official invitation & agenda for general body.
                </p>
              </button>

              <button
                onClick={() => applyEmailTemplate('VISITOR_PASS')}
                disabled={!accessToken}
                className="p-3 bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-purple-500/50 rounded-xl text-left transition group disabled:opacity-50"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono font-semibold text-purple-400 bg-purple-950/80 px-2 py-0.5 rounded-md border border-purple-800/50">
                    AI Gate Pass
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-purple-400 transition" />
                </div>
                <div className="text-xs font-semibold text-white group-hover:text-purple-300">
                  Guest Entry Pass Email
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                  Send pre-verified QR & security token.
                </p>
              </button>
            </div>
          </div>

          {/* Inbox Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setGmailFilterCategory('ALL')}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  gmailFilterCategory === 'ALL'
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                All Messages
              </button>
              <button
                onClick={() => setGmailFilterCategory('NOTICES')}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  gmailFilterCategory === 'NOTICES'
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                Notices & Meetings
              </button>
              <button
                onClick={() => setGmailFilterCategory('MAINTENANCE')}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  gmailFilterCategory === 'MAINTENANCE'
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                Maintenance & Utilities
              </button>
              <button
                onClick={() => setGmailFilterCategory('INVOICES')}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                  gmailFilterCategory === 'INVOICES'
                    ? 'bg-blue-600 text-white font-semibold'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                Invoices & Billing
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search Gmail messages..."
                value={gmailSearchQuery}
                onChange={(e) => setGmailSearchQuery(e.target.value)}
                className="w-full sm:w-64 pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Email Messages Table / List */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/40">
              <div className="flex items-center space-x-2">
                <Inbox className="w-4 h-4 text-blue-400" />
                <h3 className="text-xs font-bold text-white">Gmail Message Feed</h3>
                {gmailProfile && (
                  <span className="text-[11px] text-slate-400 font-mono">
                    ({gmailProfile.emailAddress})
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-500">
                Showing {filteredMessages.length} message{filteredMessages.length === 1 ? '' : 's'}
              </span>
            </div>

            {loadingGmail ? (
              <div className="p-12 text-center space-y-3">
                <RefreshCw className="w-6 h-6 text-blue-400 animate-spin mx-auto" />
                <p className="text-xs text-slate-400">Loading messages from your Gmail account...</p>
              </div>
            ) : filteredMessages.length > 0 ? (
              <div className="divide-y divide-slate-800/60">
                {filteredMessages.map((msg) => (
                  <div
                    key={msg.id}
                    onClick={() => setSelectedMessage(msg)}
                    className="p-4 hover:bg-slate-800/50 cursor-pointer transition flex flex-col md:flex-row md:items-center justify-between gap-3 group"
                  >
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center space-x-2">
                        {msg.isUnread && (
                          <span className="w-2 h-2 rounded-full bg-blue-400 shrink-0" />
                        )}
                        <span className="text-xs font-semibold text-white group-hover:text-blue-300 transition">
                          {msg.subject}
                        </span>
                        {msg.labels && msg.labels.includes('SENT') && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                            Sent
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-1">{msg.snippet}</p>
                      <div className="text-[11px] text-slate-500 font-mono flex items-center space-x-2">
                        <span>From: <strong className="text-slate-400 font-sans">{msg.from}</strong></span>
                        {msg.to && <span>• To: {msg.to}</span>}
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 shrink-0">
                      <span className="text-[11px] text-slate-500 font-mono">{msg.date}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedMessage(msg);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800/80 text-slate-400 hover:text-white border border-slate-700/60"
                        title="View Full Email"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center space-y-2">
                <Mail className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">
                  {accessToken
                    ? 'No Gmail messages found matching your criteria.'
                    : 'Please sign in with Google to view live Gmail messages.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: GOOGLE CALENDAR HUB */}
      {/* ========================================================================= */}
      {activeSubTab === 'CALENDAR' && (
        <div className="space-y-6">
          {/* Quick Calendar Presets Bar */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-indigo-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Sync Society Events & Schedules to Google Calendar
                </h3>
              </div>
              <button
                id="btn-create-custom-calendar-event"
                onClick={() => {
                  setEventSummary('');
                  setEventDescription('');
                  setIsCreateEventOpen(true);
                }}
                disabled={!accessToken}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition shadow-md shadow-indigo-600/20 disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Event to Google Calendar</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <button
                onClick={() => applyCalendarPreset('AGM')}
                disabled={!accessToken}
                className="p-3 bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-indigo-500/50 rounded-xl text-left transition group disabled:opacity-50"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono font-semibold text-indigo-400 bg-indigo-950/80 px-2 py-0.5 rounded-md border border-indigo-800/50">
                    Annual General Body
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 transition" />
                </div>
                <div className="text-xs font-semibold text-white group-hover:text-indigo-300">
                  Annual AGM Meeting
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                  Sunday 10:00 AM at Clubhouse.
                </p>
              </button>

              <button
                onClick={() => applyCalendarPreset('WATER_CLEANING')}
                disabled={!accessToken}
                className="p-3 bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-sky-500/50 rounded-xl text-left transition group disabled:opacity-50"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono font-semibold text-sky-400 bg-sky-950/80 px-2 py-0.5 rounded-md border border-sky-800/50">
                    Tank Maintenance
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-400 transition" />
                </div>
                <div className="text-xs font-semibold text-white group-hover:text-sky-300">
                  Water Tank Cleaning
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                  Tuesday 09:00 AM - 02:00 PM.
                </p>
              </button>

              <button
                onClick={() => applyCalendarPreset('FIRE_DRILL')}
                disabled={!accessToken}
                className="p-3 bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-amber-500/50 rounded-xl text-left transition group disabled:opacity-50"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono font-semibold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded-md border border-amber-800/50">
                    Emergency Drill
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 transition" />
                </div>
                <div className="text-xs font-semibold text-white group-hover:text-amber-300">
                  Fire Drill & Safety Demo
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                  Saturday 11:00 AM on Central Lawn.
                </p>
              </button>

              <button
                onClick={() => applyCalendarPreset('CLUBHOUSE')}
                disabled={!accessToken}
                className="p-3 bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-purple-500/50 rounded-xl text-left transition group disabled:opacity-50"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono font-semibold text-purple-400 bg-purple-950/80 px-2 py-0.5 rounded-md border border-purple-800/50">
                    Amenity Booking
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-purple-400 transition" />
                </div>
                <div className="text-xs font-semibold text-white group-hover:text-purple-300">
                  Clubhouse Banquet Slot
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                  Saturday 06:00 PM - 09:00 PM.
                </p>
              </button>
            </div>
          </div>

          {/* Calendar Events List */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/40">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-indigo-400" />
                <h3 className="text-xs font-bold text-white">Google Calendar Synchronized Events</h3>
              </div>
              <span className="text-xs text-slate-500">
                {calendarEvents.length} event{calendarEvents.length === 1 ? '' : 's'} found
              </span>
            </div>

            {loadingCalendar ? (
              <div className="p-12 text-center space-y-3">
                <RefreshCw className="w-6 h-6 text-indigo-400 animate-spin mx-auto" />
                <p className="text-xs text-slate-400">Loading events from your Google Calendar...</p>
              </div>
            ) : calendarEvents.length > 0 ? (
              <div className="divide-y divide-slate-800/60">
                {calendarEvents.map((evt) => {
                  const startTime = evt.start.dateTime
                    ? new Date(evt.start.dateTime).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : evt.start.date || 'All Day';

                  const endTime = evt.end.dateTime
                    ? new Date(evt.end.dateTime).toLocaleString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : evt.end.date || '';

                  return (
                    <div
                      key={evt.id}
                      className="p-4 hover:bg-slate-800/50 transition flex flex-col md:flex-row md:items-center justify-between gap-3 group"
                    >
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-semibold text-white group-hover:text-indigo-300 transition">
                            {evt.summary}
                          </span>
                          {evt.status === 'confirmed' && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800/60">
                              Confirmed
                            </span>
                          )}
                        </div>
                        {evt.description && (
                          <p className="text-xs text-slate-400 line-clamp-1">{evt.description}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-0.5">
                          <div className="flex items-center space-x-1 text-indigo-300 font-mono">
                            <Clock className="w-3 h-3" />
                            <span>{startTime} {endTime ? `- ${endTime}` : ''}</span>
                          </div>
                          {evt.location && (
                            <div className="flex items-center space-x-1 text-slate-400">
                              <MapPin className="w-3 h-3 text-slate-500" />
                              <span>{evt.location}</span>
                            </div>
                          )}
                          {evt.attendees && evt.attendees.length > 0 && (
                            <div className="flex items-center space-x-1 text-slate-400 font-mono">
                              <Users className="w-3 h-3 text-slate-500" />
                              <span>{evt.attendees.length} attendee{evt.attendees.length === 1 ? '' : 's'}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 shrink-0">
                        {evt.htmlLink && (
                          <a
                            href={evt.htmlLink}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs flex items-center space-x-1"
                            title="Open in Google Calendar Web"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <button
                          onClick={() =>
                            setDeleteEventModal({
                              isOpen: true,
                              eventId: evt.id,
                              summary: evt.summary,
                            })
                          }
                          className="p-2 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 hover:text-red-200 border border-red-800/40 text-xs transition"
                          title="Delete Event from Calendar"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-12 text-center space-y-2">
                <Calendar className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">
                  {accessToken
                    ? 'No upcoming events found on your Google Calendar.'
                    : 'Please sign in with Google to view synchronized calendar events.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: PERMISSIONS & OAUTH SCOPES */}
      {/* ========================================================================= */}
      {activeSubTab === 'PERMISSIONS' && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div>
            <h3 className="text-sm font-bold text-white">Configured Google Workspace Scopes</h3>
            <p className="text-xs text-slate-400 mt-1">
              The following OAuth permissions are granted to enable full two-way communication and scheduling capabilities with permission from users.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center space-x-2 text-blue-400 font-semibold text-xs">
                <Mail className="w-4 h-4" />
                <span>Gmail API Capabilities</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5">
                <li className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Read resident messages, maintenance tickets, & notices</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Send official maintenance bills, dues receipts, & emergency alerts</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Compose and dispatch meeting circulars and visitor entry passes</span>
                </li>
              </ul>
            </div>

            <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center space-x-2 text-indigo-400 font-semibold text-xs">
                <Calendar className="w-4 h-4" />
                <span>Google Calendar Capabilities</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5">
                <li className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Read user's primary calendar and community bookings</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Add AGM meetings, fire drills, and water cleaning schedules</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Synchronize clubhouse & sports amenity reservations</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
            <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider">
              Active Scopes Declared:
            </h4>
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
              {WORKSPACE_SCOPES.map((sc, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300"
                >
                  {sc}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: COMPOSE EMAIL */}
      {/* ========================================================================= */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b101b] border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-blue-400" />
                <h3 className="font-bold text-sm text-white">Compose Society Email (via Gmail)</h3>
              </div>
              <button
                onClick={() => setIsComposeOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">To (Recipient Email)*:</label>
                <input
                  type="email"
                  placeholder="resident@example.com or group address"
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Cc (Optional):</label>
                <input
                  type="text"
                  placeholder="secretary@nexuscommunity.org"
                  value={composeCc}
                  onChange={(e) => setComposeCc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Subject*:</label>
                <input
                  type="text"
                  placeholder="Notice Subject"
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Message Body*:</label>
                <textarea
                  rows={7}
                  placeholder="Type your official email message here..."
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-blue-500 font-sans"
                />
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
              <button
                onClick={() => setIsComposeOpen(false)}
                className="px-4 py-2 rounded-xl text-slate-400 hover:text-white bg-slate-900 border border-slate-800 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                id="btn-confirm-send-email-init"
                onClick={handleInitiateSendEmail}
                className="flex items-center space-x-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-600/30 transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Review & Dispatch</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MANDATORY CONFIRMATION MODAL: SEND EMAIL */}
      {/* ========================================================================= */}
      {emailConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0d1322] border border-blue-500/40 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-slate-800 bg-blue-950/40 flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
                <AlertTriangle className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white">Confirm Email Dispatch</h3>
                <p className="text-[11px] text-slate-400">
                  Please verify before sending via your authenticated Gmail account.
                </p>
              </div>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                <div>
                  <span className="text-slate-500 font-mono">Recipient:</span>{' '}
                  <strong className="text-white">{emailConfirmModal.to}</strong>
                </div>
                <div>
                  <span className="text-slate-500 font-mono">Subject:</span>{' '}
                  <strong className="text-slate-200">{emailConfirmModal.subject}</strong>
                </div>
                <div className="pt-2 border-t border-slate-800/80">
                  <span className="text-slate-500 font-mono block mb-1">Body Preview:</span>
                  <p className="text-slate-300 bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 max-h-32 overflow-y-auto whitespace-pre-line text-[11px]">
                    {emailConfirmModal.body}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
              <button
                onClick={() => setEmailConfirmModal(null)}
                disabled={isSendingEmail}
                className="px-4 py-2 rounded-xl text-slate-400 hover:text-white bg-slate-900 border border-slate-800 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                id="btn-confirm-send-email-exec"
                onClick={handleExecuteSendEmail}
                disabled={isSendingEmail}
                className="flex items-center space-x-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg shadow-blue-600/30 transition disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isSendingEmail ? 'Sending via Gmail...' : 'Confirm & Send Email'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: VIEW FULL EMAIL DETAIL */}
      {/* ========================================================================= */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b101b] border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-blue-400" />
                <h3 className="font-bold text-sm text-white truncate max-w-md">
                  {selectedMessage.subject}
                </h3>
              </div>
              <button
                onClick={() => setSelectedMessage(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1 text-[11px] font-mono">
                <div>From: <strong className="text-white font-sans">{selectedMessage.from}</strong></div>
                {selectedMessage.to && <div>To: {selectedMessage.to}</div>}
                <div>Date: {selectedMessage.date}</div>
              </div>

              <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 text-slate-200 leading-relaxed font-sans text-xs whitespace-pre-line">
                {selectedMessage.bodyText || selectedMessage.snippet}
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
              <button
                onClick={() => {
                  setComposeTo(selectedMessage.from.replace(/.*<(.+)>/, '$1'));
                  setComposeSubject(`Re: ${selectedMessage.subject}`);
                  setComposeBody(`\n\n--- In reply to:\n${selectedMessage.snippet}`);
                  setSelectedMessage(null);
                  setIsComposeOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center space-x-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Reply via Gmail</span>
              </button>
              <button
                onClick={() => setSelectedMessage(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: CREATE CALENDAR EVENT */}
      {/* ========================================================================= */}
      {isCreateEventOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b101b] border border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-indigo-400" />
                <h3 className="font-bold text-sm text-white">Create Google Calendar Event</h3>
              </div>
              <button
                onClick={() => setIsCreateEventOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Event Title / Summary*:</label>
                <input
                  type="text"
                  placeholder="e.g. Society AGM Meeting or Tank Cleaning"
                  value={eventSummary}
                  onChange={(e) => setEventSummary(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">Start Date & Time*:</label>
                  <input
                    type="datetime-local"
                    value={eventStartDate}
                    onChange={(e) => setEventStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-slate-400 font-semibold">End Date & Time*:</label>
                  <input
                    type="datetime-local"
                    value={eventEndDate}
                    onChange={(e) => setEventEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Location:</label>
                <input
                  type="text"
                  placeholder="e.g. Central Community Clubhouse"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Attendee Emails (comma separated):</label>
                <input
                  type="text"
                  placeholder="resident1@example.com, secretary@nexus.org"
                  value={eventAttendees}
                  onChange={(e) => setEventAttendees(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-slate-400 font-semibold">Description / Agenda:</label>
                <textarea
                  rows={4}
                  placeholder="Event details or agenda notes..."
                  value={eventDescription}
                  onChange={(e) => setEventDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
              <button
                onClick={() => setIsCreateEventOpen(false)}
                className="px-4 py-2 rounded-xl text-slate-400 hover:text-white bg-slate-900 border border-slate-800 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                id="btn-confirm-create-calendar-init"
                onClick={handleInitiateCreateEvent}
                className="flex items-center space-x-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Review & Sync to Calendar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MANDATORY CONFIRMATION MODAL: CREATE CALENDAR EVENT */}
      {/* ========================================================================= */}
      {eventConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0d1322] border border-indigo-500/40 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-slate-800 bg-indigo-950/40 flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                <Calendar className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white">Confirm Google Calendar Sync</h3>
                <p className="text-[11px] text-slate-400">
                  This will create a live scheduled event on your primary Google Calendar.
                </p>
              </div>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2">
                <div>
                  <span className="text-slate-500 font-mono">Title:</span>{' '}
                  <strong className="text-white">{eventConfirmModal.summary}</strong>
                </div>
                <div>
                  <span className="text-slate-500 font-mono">Start:</span>{' '}
                  <span className="text-indigo-300 font-mono">
                    {new Date(eventConfirmModal.start).toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 font-mono">End:</span>{' '}
                  <span className="text-indigo-300 font-mono">
                    {new Date(eventConfirmModal.end).toLocaleString()}
                  </span>
                </div>
                {eventConfirmModal.location && (
                  <div>
                    <span className="text-slate-500 font-mono">Location:</span>{' '}
                    <span className="text-slate-300">{eventConfirmModal.location}</span>
                  </div>
                )}
                {eventConfirmModal.description && (
                  <div className="pt-2 border-t border-slate-800">
                    <span className="text-slate-500 font-mono block mb-1">Description:</span>
                    <p className="text-slate-300 text-[11px]">{eventConfirmModal.description}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
              <button
                onClick={() => setEventConfirmModal(null)}
                disabled={isCreatingEvent}
                className="px-4 py-2 rounded-xl text-slate-400 hover:text-white bg-slate-900 border border-slate-800 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                id="btn-confirm-create-calendar-exec"
                onClick={handleExecuteCreateEvent}
                disabled={isCreatingEvent}
                className="flex items-center space-x-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>{isCreatingEvent ? 'Syncing to Google Calendar...' : 'Confirm & Create Event'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MANDATORY CONFIRMATION MODAL: DELETE CALENDAR EVENT */}
      {/* ========================================================================= */}
      {deleteEventModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#150a0a] border border-red-500/40 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="p-4 border-b border-red-900/40 bg-red-950/40 flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-red-600/20 text-red-400 border border-red-500/30">
                <AlertCircle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white">Delete Google Calendar Event</h3>
                <p className="text-[11px] text-red-300">
                  This action will permanently remove the event from your Google Calendar.
                </p>
              </div>
            </div>

            <div className="p-5 space-y-2 text-xs">
              <p className="text-slate-300">
                Are you sure you want to delete <strong className="text-white">"{deleteEventModal.summary}"</strong>?
              </p>
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
              <button
                onClick={() => setDeleteEventModal(null)}
                className="px-4 py-2 rounded-xl text-slate-400 hover:text-white bg-slate-900 border border-slate-800 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                id="btn-confirm-delete-calendar-exec"
                onClick={handleExecuteDeleteEvent}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs shadow-lg shadow-red-600/30 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirm Deletion</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
