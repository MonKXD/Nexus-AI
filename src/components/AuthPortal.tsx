import React, { useState } from 'react';
import { UserRole, SecurityAlert } from '../types';
import { ActiveTab } from './Sidebar';
import { ALL_SOCIETIES } from '../data/societiesData';
import {
  DEMO_ACCOUNTS,
  DemoAccount,
  getRegisteredUsers,
  registerNewUser,
  saveActiveSessionUser,
  isFlatOccupied,
  getOccupiedFlatsMap,
  hasSuperAdmin,
  getSuperAdminCount,
  updateUserApprovalStatus,
} from '../data/demoAccounts';
import {
  Building2,
  Building,
  Layers,
  Hash,
  Shield,
  ShieldCheck,
  Home,
  UserCheck,
  CreditCard,
  Droplets,
  Zap,
  Sparkles,
  ArrowRight,
  LogIn,
  UserPlus,
  Lock,
  Mail,
  User as UserIcon,
  Phone,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  KeyRound,
  Boxes,
  Cpu,
  Eye,
  EyeOff,
  ChevronRight,
  Edit3,
  Check,
  Crown,
  UserX,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { loginWithGoogle } from '../lib/firebase';

interface AuthPortalProps {
  onAuthenticated: (account: DemoAccount, targetTab?: ActiveTab) => void;
  firestoreConnected?: boolean;
  onAlertGenerated?: (alert: Partial<SecurityAlert>) => void;
}

export const AuthPortal: React.FC<AuthPortalProps> = ({
  onAuthenticated,
  firestoreConnected = true,
  onAlertGenerated,
}) => {
  const [authView, setAuthView] = useState<'DEMO' | 'SIGN_IN' | 'SIGN_UP' | 'PENDING_APPROVAL'>('DEMO');
  const [pendingApprovalUser, setPendingApprovalUser] = useState<DemoAccount | null>(null);

  // Sign In Form State
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Sign Up Form State
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState('');
  const [signUpPhone, setSignUpPhone] = useState('');
  const [signUpSocietyId, setSignUpSocietyId] = useState('nexus-heights');
  const [signUpRole, setSignUpRole] = useState<UserRole>('RESIDENT');
  
  // Dynamic Tower, Floor, and Flat/Unit Selection
  const [signUpTower, setSignUpTower] = useState('A');
  const [signUpCustomTower, setSignUpCustomTower] = useState('');
  const [signUpFloor, setSignUpFloor] = useState('1');
  const [signUpCustomFloor, setSignUpCustomFloor] = useState('');
  const [signUpUnit, setSignUpUnit] = useState('01');
  const [signUpCustomUnit, setSignUpCustomUnit] = useState('');
  const [useCustomFlatNumber, setUseCustomFlatNumber] = useState(false);
  const [customFlatNumberInput, setCustomFlatNumberInput] = useState('');

  const [signUpResidentType, setSignUpResidentType] = useState<'OWNER' | 'TENANT'>('OWNER');
  const [signUpStation, setSignUpStation] = useState('Main Gate 1');
  const [signUpError, setSignUpError] = useState<string | null>(null);
  const [signUpSuccess, setSignUpSuccess] = useState(false);

  const isSuperAdminOccupied = hasSuperAdmin();

  const getTowerOptionsForSociety = (socId: string) => {
    if (socId === 'skyline-residency') {
      return [
        { value: 'A', label: 'Tower A (Aspen Block) — Solar Terrace' },
        { value: 'B', label: 'Tower B (Birch Block) — East Park View' },
        { value: 'C', label: 'Tower C (Cedar Block) — Central Plaza' },
        { value: 'CUSTOM', label: '+ Custom Tower / Wing' },
      ];
    }
    if (socId === 'greenview-enclave') {
      return [
        { value: 'A', label: 'Block A (Oak Block) — Eco Garden' },
        { value: 'B', label: 'Block B (Maple Block) — Rainwater Area' },
        { value: 'C', label: 'Block C (Pine Block) — Tennis Court' },
        { value: 'CUSTOM', label: '+ Custom Tower / Wing' },
      ];
    }
    return [
      { value: 'A', label: 'Tower A (Alpha) — East Wing (3D Twin)' },
      { value: 'B', label: 'Tower B (Beta) — West Wing (3D Twin)' },
      { value: 'C', label: 'Tower C (Gamma) — Clubhouse Wing (3D Twin)' },
      { value: 'D', label: 'Tower D (Delta) — North Garden (3D Twin)' },
      { value: 'E', label: 'Tower E (South View)' },
      { value: 'F', label: 'Tower F (Central Courtyard)' },
      { value: 'G', label: 'Tower G (Skyline)' },
      { value: 'H', label: 'Tower H (Executive)' },
      { value: 'CUSTOM', label: '+ Custom Tower / Wing' },
    ];
  };

  // Compute effective dynamic flat number
  const getEffectiveTower = () => {
    if (signUpTower === 'CUSTOM') {
      return (signUpCustomTower.trim().toUpperCase() || 'A');
    }
    return signUpTower.replace('Tower ', '').trim();
  };

  const getEffectiveFloor = () => {
    if (signUpFloor === 'CUSTOM') {
      return (signUpCustomFloor.trim() || '1');
    }
    return signUpFloor;
  };

  const getEffectiveUnit = () => {
    if (signUpUnit === 'CUSTOM') {
      return (signUpCustomUnit.trim() || '01');
    }
    return signUpUnit;
  };

  const computedResidentFlatNumber = useCustomFlatNumber
    ? (customFlatNumberInput.trim().toUpperCase() || `${getEffectiveTower()}-${getEffectiveFloor()}${getEffectiveUnit().padStart(2, '0')}`)
    : `${getEffectiveTower()}-${getEffectiveFloor()}${getEffectiveUnit().padStart(2, '0')}`;

  // Handle Demo One-Click Login
  const handleSelectDemoAccount = (account: DemoAccount) => {
    saveActiveSessionUser(account);

    // Notify Super Admin on login if not Super Admin
    if (account.role !== 'SUPER_ADMIN' && onAlertGenerated) {
      onAlertGenerated({
        title: `Member Session Login: ${account.name}`,
        severity: 'LOW',
        type: 'LOGIN_AUDIT',
        location: account.flatNumber ? `Apartment ${account.flatNumber}` : 'Auth Gateway',
        timestamp: 'Just now',
        details: `${account.name} (${account.role.replace('_', ' ')}) authenticated into Nexus AI. Identity verified.`,
        targetUserId: account.id,
        targetUserEmail: account.email,
        targetRole: account.role,
        targetFlatNumber: account.flatNumber,
      });
    }

    onAuthenticated(account, account.defaultTab);
  };

  // Handle Email/Password Sign In
  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSignInError(null);

    if (!signInEmail.trim() || !signInPassword.trim()) {
      setSignInError('Please enter both your registered email and password.');
      return;
    }

    setIsSigningIn(true);

    setTimeout(() => {
      const allUsers = getRegisteredUsers();
      const query = signInEmail.trim().toLowerCase();
      const found = allUsers.find(
        (u) =>
          u.email.toLowerCase() === query ||
          (u.username && u.username.toLowerCase() === query) ||
          u.name.toLowerCase() === query
      );

      if (!found) {
        setSignInError('No account found with this email or username. Please check your credentials or create a new account.');
        setIsSigningIn(false);
        return;
      }

      // Check password (supports demo password or user password)
      if (found.password && found.password !== signInPassword) {
        setSignInError('Incorrect password. For demo accounts, click one of the quick demo buttons or check demo credentials.');
        setIsSigningIn(false);
        return;
      }

      setIsSigningIn(false);

      // Super Administrator Account Check
      if (found.role === 'SUPER_ADMIN') {
        saveActiveSessionUser(found);
        onAuthenticated(found, found.defaultTab);
        return;
      }

      // Anti-Fraud Approval Check: If account is pending review by Super Admin
      if (found.approvalStatus === 'PENDING') {
        setPendingApprovalUser(found);
        setAuthView('PENDING_APPROVAL');

        // Send alert notification to Super Admin
        if (onAlertGenerated) {
          onAlertGenerated({
            title: `Anti-Fraud Approval Pending: ${found.name}`,
            severity: 'HIGH',
            type: 'NEW_ACCOUNT_APPROVAL',
            location: 'Central Identity Gateway',
            timestamp: 'Just now',
            details: `User ${found.email} (${found.role}) attempted sign-in. Account awaits Super Administrator sovereign approval.`,
            targetUserId: found.id,
            targetUserEmail: found.email,
            targetRole: found.role,
            targetFlatNumber: found.flatNumber,
          });
        }
        return;
      }

      if (found.approvalStatus === 'REJECTED') {
        setSignInError('This account has been suspended or rejected by the Super Administrator. Please contact central administration.');
        return;
      }

      // Successful verified login
      saveActiveSessionUser(found);

      // Dispatch login audit alert for Super Admin
      if (onAlertGenerated) {
        onAlertGenerated({
          title: `Member Session Login: ${found.name}`,
          severity: 'LOW',
          type: 'LOGIN_AUDIT',
          location: found.flatNumber ? `Flat ${found.flatNumber}` : 'Auth Gateway',
          timestamp: 'Just now',
          details: `Registered member ${found.name} (${found.email}) logged in successfully. Status: APPROVED.`,
          targetUserId: found.id,
          targetUserEmail: found.email,
          targetRole: found.role,
          targetFlatNumber: found.flatNumber,
        });
      }

      onAuthenticated(found, found.defaultTab);
    }, 400);
  };

  // Handle Google Auth
  const handleGoogleSignIn = async () => {
    try {
      setIsSigningIn(true);
      const user = await loginWithGoogle();
      if (user) {
        const customAcc: DemoAccount = {
          id: user.uid,
          name: user.displayName || 'Google Resident',
          email: user.email || 'user@google.com',
          password: '',
          role: 'RESIDENT',
          flatNumber: 'A-101',
          designation: 'Verified Resident',
          phone: '+91 98000 00000',
          avatarUrl: user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.displayName || 'User')}`,
          tagline: 'Google Verified Resident Account',
          defaultTab: 'ROLE_DASHBOARD',
          accentColor: 'emerald',
          permissionsList: ['Google Verified', 'Resident Dashboard Access'],
          approvalStatus: 'APPROVED',
        };
        saveActiveSessionUser(customAcc);
        onAuthenticated(customAcc, 'ROLE_DASHBOARD');
      }
    } catch (e: any) {
      setSignInError(e?.message || 'Google sign in was cancelled or failed.');
    } finally {
      setIsSigningIn(false);
    }
  };

  // Instant Verification Demo Action for pending accounts
  const handleInstantApproveDemo = (user: DemoAccount) => {
    const approved = updateUserApprovalStatus(user.id, 'APPROVED');
    if (approved) {
      saveActiveSessionUser(approved);
      if (onAlertGenerated) {
        onAlertGenerated({
          title: `Account Approved: ${approved.name}`,
          severity: 'LOW',
          type: 'NEW_ACCOUNT_APPROVAL',
          location: 'Central Identity Gateway',
          timestamp: 'Just now',
          details: `Account for ${approved.email} (${approved.role}) was approved by Super Admin.`,
          targetUserId: approved.id,
          targetUserEmail: approved.email,
          targetRole: approved.role,
        });
      }
      onAuthenticated(approved, approved.defaultTab);
    }
  };

  // Switch to Super Admin
  const handleSwitchToSuperAdmin = () => {
    const superAdminAcc = DEMO_ACCOUNTS.find((a) => a.role === 'SUPER_ADMIN') || {
      id: 'user-superadmin',
      name: 'System Root',
      email: 'superadmin@nexus.community',
      password: 'root',
      role: 'SUPER_ADMIN' as UserRole,
      designation: 'Nexus AI Central Multi-Tower Director',
      phone: '+91 99999 00000',
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
      tagline: 'Master multi-tower operating system with deep hardware overrides & full administrative sovereignty',
      defaultTab: 'EXECUTIVE_ANALYTICS' as ActiveTab,
      accentColor: 'purple',
      permissionsList: ['Full System Sovereignty', 'Hardware Flash/Override', 'Multi-Tower Analytics', 'System Configuration'],
      approvalStatus: 'APPROVED',
    };

    saveActiveSessionUser(superAdminAcc);
    onAuthenticated(superAdminAcc, 'EXECUTIVE_ANALYTICS');
  };

  // Handle New Account Sign Up
  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSignUpError(null);

    if (!signUpName.trim()) {
      setSignUpError('Full name is required.');
      return;
    }
    if (!signUpEmail.trim() || !signUpEmail.includes('@')) {
      setSignUpError('Please enter a valid email address.');
      return;
    }
    if (signUpPassword.length < 4) {
      setSignUpError('Password must be at least 4 characters long.');
      return;
    }
    if (signUpPassword !== signUpConfirmPassword) {
      setSignUpError('Passwords do not match.');
      return;
    }

    // Prevent public creation as Super Administrator
    if (signUpRole === 'SUPER_ADMIN') {
      setSignUpError(
        'Super Administrator account creation is disabled for public registration. Only the existing Super Administrator can assign or reassign someone to the Super Administrator role from the Sovereign Admin Console.'
      );
      return;
    }

    if (signUpRole === 'RESIDENT') {
      const occupancy = isFlatOccupied(computedResidentFlatNumber, signUpEmail.trim());
      if (occupancy.isOccupied) {
        setSignUpError(
          `Flat "${computedResidentFlatNumber}" is already registered and occupied by ${occupancy.residentName || 'another resident'}. In Nexus AI, each apartment cannot be registered by someone else. Please choose an unoccupied flat or contact society admin.`
        );
        return;
      }
    }

    try {
      const newAcc = registerNewUser({
        name: signUpName.trim(),
        email: signUpEmail.trim(),
        password: signUpPassword,
        role: signUpRole,
        societyId: signUpSocietyId,
        phone: signUpPhone.trim() || '+91 98000 00000',
        flatNumber: signUpRole === 'RESIDENT' ? computedResidentFlatNumber : undefined,
        designation:
          signUpRole === 'RESIDENT'
            ? `${signUpResidentType === 'OWNER' ? 'Owner' : 'Tenant'} - Flat ${computedResidentFlatNumber}`
            : signUpRole === 'SECURITY_GUARD'
            ? `Security Officer (${signUpStation})`
            : undefined,
        station: signUpRole === 'SECURITY_GUARD' ? signUpStation : undefined,
      });

      // Dispatch real-time security alert for Super Administrator
      if (onAlertGenerated) {
        onAlertGenerated({
          title: `New Account Pending Approval: ${newAcc.name}`,
          severity: 'HIGH',
          type: 'NEW_ACCOUNT_APPROVAL',
          location: 'Central Identity Gateway',
          timestamp: 'Just now',
          details: `New registration created for ${newAcc.email} requesting role [${newAcc.role}]${newAcc.flatNumber ? ` in Flat ${newAcc.flatNumber}` : ''}. Awaiting Super Admin anti-fraud verification.`,
          targetUserId: newAcc.id,
          targetUserEmail: newAcc.email,
          targetRole: newAcc.role,
          targetFlatNumber: newAcc.flatNumber,
        });
      }

      setSignUpSuccess(true);
      setPendingApprovalUser(newAcc);
      setTimeout(() => {
        setAuthView('PENDING_APPROVAL');
      }, 700);
    } catch (err: any) {
      setSignUpError(err?.message || 'Failed to create account. Please try again.');
    }
  };

  // Quick auto-fill helper for sign in
  const fillCredentials = (email: string, pass: string) => {
    setSignInEmail(email);
    setSignInPassword(pass);
    setSignInError(null);
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return <Cpu className="w-5 h-5 text-purple-400" />;
      case 'SOCIETY_ADMIN':
        return <Building2 className="w-5 h-5 text-cyan-400" />;
      case 'RESIDENT':
        return <Home className="w-5 h-5 text-emerald-400" />;
      case 'SECURITY_GUARD':
        return <ShieldCheck className="w-5 h-5 text-amber-400" />;
      case 'FACILITY_MANAGER':
        return <Boxes className="w-5 h-5 text-blue-400" />;
      case 'ACCOUNTANT':
        return <CreditCard className="w-5 h-5 text-indigo-400" />;
      case 'MAINTENANCE_STAFF':
        return <Droplets className="w-5 h-5 text-orange-400" />;
      case 'VISITOR':
        return <UserCheck className="w-5 h-5 text-slate-400" />;
    }
  };

  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'border-purple-500/30 bg-purple-500/10 text-purple-300';
      case 'SOCIETY_ADMIN':
        return 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300';
      case 'RESIDENT':
        return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';
      case 'SECURITY_GUARD':
        return 'border-amber-500/30 bg-amber-500/10 text-amber-300';
      case 'FACILITY_MANAGER':
        return 'border-blue-500/30 bg-blue-500/10 text-blue-300';
      case 'ACCOUNTANT':
        return 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300';
      case 'MAINTENANCE_STAFF':
        return 'border-orange-500/30 bg-orange-500/10 text-orange-300';
      case 'VISITOR':
        return 'border-slate-500/30 bg-slate-500/10 text-slate-300';
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#070b14] text-slate-100 flex flex-col justify-between selection:bg-cyan-500 selection:text-black overflow-y-auto overflow-x-hidden">
      {/* Top Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-cyan-600/15 via-blue-600/5 to-transparent blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 py-8 md:py-12 flex-1 flex flex-col">
        {/* Header Branding */}
        <div className="text-center mb-8 md:mb-10">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-4 shadow-lg shadow-cyan-900/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Nexus AI Smart Residential Community Portal</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white mb-3">
            Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400">Nexus AI Society</span>
          </h1>
          <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto">
            Select your role for instant one-click demo access, sign in with your registered account, or create a new community member profile.
          </p>

          {/* Quick Stats Pills */}
          <div className="flex flex-wrap justify-center items-center gap-3 mt-5 text-xs text-slate-400">
            <span className="px-3 py-1 rounded-md bg-slate-900/80 border border-slate-800 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-cyan-400" /> 96 Flats across 4 Towers
            </span>
            <span className="px-3 py-1 rounded-md bg-slate-900/80 border border-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> AI ANPR & Face Auth Gate
            </span>
            <span className="px-3 py-1 rounded-md bg-slate-900/80 border border-slate-800 flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-sky-400" /> Smart Water AI & 75kL RWH
            </span>
            <span className="px-3 py-1 rounded-md bg-slate-900/80 border border-slate-800 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" /> 100% Solar-Assisted Substation
            </span>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-slate-900/90 p-1 rounded-xl border border-slate-800/80 flex space-x-1 shadow-xl">
            <button
              id="tab-demo-logins"
              onClick={() => setAuthView('DEMO')}
              className={`px-5 py-2.5 rounded-lg text-xs md:text-sm font-semibold transition-all flex items-center gap-2 ${
                authView === 'DEMO'
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              <span>Explore Roles (1-Click Demo)</span>
            </button>
            <button
              id="tab-sign-in"
              onClick={() => setAuthView('SIGN_IN')}
              className={`px-5 py-2.5 rounded-lg text-xs md:text-sm font-semibold transition-all flex items-center gap-2 ${
                authView === 'SIGN_IN'
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </button>
            <button
              id="tab-sign-up"
              onClick={() => setAuthView('SIGN_UP')}
              className={`px-5 py-2.5 rounded-lg text-xs md:text-sm font-semibold transition-all flex items-center gap-2 ${
                authView === 'SIGN_UP'
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>Create Account</span>
            </button>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* VIEW 1: ONE-CLICK DEMO ROLES                                  */}
        {/* ------------------------------------------------------------- */}
        {authView === 'DEMO' && (
          <div className="animate-in fade-in duration-300">
            <div className="flex items-center justify-between mb-4 px-1">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-cyan-400" />
                  Select Desired Role to Launch Portal
                </h2>
                <p className="text-xs text-slate-400">
                  Click any role card below to immediately log in and access that persona's customized dashboard, live telemetry, and permissions.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {DEMO_ACCOUNTS.map((account) => {
                return (
                  <div
                    key={account.id}
                    id={`demo-card-${account.role.toLowerCase()}`}
                    className="group relative bg-[#0e1626]/90 hover:bg-[#131d32] border border-slate-800 hover:border-cyan-500/50 rounded-xl p-5 transition-all duration-200 flex flex-col justify-between hover:shadow-xl hover:shadow-cyan-950/40 hover:-translate-y-0.5"
                  >
                    <div>
                      {/* Top Role Badge & Avatar */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={account.avatarUrl}
                            alt={account.name}
                            className="w-11 h-11 rounded-full object-cover border-2 border-slate-700 group-hover:border-cyan-500/60 shadow-md"
                          />
                          <div>
                            <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors">
                              {account.name}
                            </h3>
                            <p className="text-xs text-slate-400 line-clamp-1">{account.designation}</p>
                          </div>
                        </div>
                      </div>

                      {/* Role Pill & Society Scope */}
                      <div className="mb-3 flex flex-wrap items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getRoleBadgeStyle(account.role)}`}>
                          {getRoleIcon(account.role)}
                          {account.role.replace('_', ' ')}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-800/80 text-slate-300 border border-slate-700/60">
                          <Building className="w-2.5 h-2.5 text-cyan-400" />
                          {account.role === 'SUPER_ADMIN' ? 'All Societies' : account.societyId === 'skyline-residency' ? 'Skyline Residency' : account.societyId === 'greenview-enclave' ? 'Greenview' : 'Nexus Heights'}
                        </span>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-slate-300 mb-3 line-clamp-2 leading-relaxed">
                        {account.tagline}
                      </p>

                      {/* Key Permissions */}
                      <div className="space-y-1 mb-4">
                        <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Features & Privileges</div>
                        <div className="flex flex-wrap gap-1">
                          {account.permissionsList.slice(0, 3).map((perm, idx) => (
                            <span key={idx} className="text-[11px] px-2 py-0.5 rounded bg-slate-900/80 border border-slate-800/80 text-slate-300">
                              {perm}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <button
                      onClick={() => handleSelectDemoAccount(account)}
                      className="w-full py-2.5 px-3 rounded-lg bg-gradient-to-r from-cyan-600/20 to-blue-600/20 hover:from-cyan-600 hover:to-blue-600 border border-cyan-500/40 hover:border-transparent text-cyan-300 hover:text-white text-xs font-bold transition-all flex items-center justify-center gap-2 group-hover:shadow-md group-hover:shadow-cyan-600/30"
                    >
                      <span>Enter as {account.name.split(' ')[0]}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* VIEW 2: SIGN IN                                               */}
        {/* ------------------------------------------------------------- */}
        {authView === 'SIGN_IN' && (
          <div className="max-w-md mx-auto w-full animate-in fade-in duration-300">
            <div className="bg-[#0e1626]/95 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl">
              <div className="text-center mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-600 p-0.5 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-cyan-600/30">
                  <div className="w-full h-full bg-[#0e1626] rounded-[10px] flex items-center justify-center">
                    <LogIn className="w-6 h-6 text-cyan-400" />
                  </div>
                </div>
                <h2 className="text-xl font-bold text-white">Community Sign In</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Access your flat dashboard, staff console, or administrative portal
                </p>
              </div>

              {signInError && (
                <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{signInError}</span>
                </div>
              )}

              <form onSubmit={handleSignInSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Email Address or Username
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      id="signin-email-input"
                      type="text"
                      required
                      placeholder="e.g. Harsh Gosalia or harsh.gosalia@nexus.community"
                      value={signInEmail}
                      onChange={(e) => setSignInEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      id="signin-password-input"
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter password"
                      value={signInPassword}
                      onChange={(e) => setSignInPassword(e.target.value)}
                      className="w-full pl-9 pr-10 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-500 hover:text-slate-300"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Quick Auto-Fill Demo Pills */}
                <div className="pt-1">
                  <span className="text-[11px] text-slate-400 block mb-1.5 font-medium">Quick Credentials:</span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => fillCredentials('Harsh Gosalia', 'Harsh123')}
                      className="text-[10px] px-2 py-1 rounded bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700 text-emerald-300 transition-colors font-medium flex items-center gap-1"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      Harsh Gosalia (Harsh123)
                    </button>
                    <button
                      type="button"
                      onClick={() => fillCredentials('resident.a101@nexus.community', 'resident')}
                      className="text-[10px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-300 transition-colors"
                    >
                      Resident (A-101)
                    </button>
                    <button
                      type="button"
                      onClick={() => fillCredentials('admin@nexus.community', 'admin')}
                      className="text-[10px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 transition-colors"
                    >
                      Society Admin
                    </button>
                    <button
                      type="button"
                      onClick={() => fillCredentials('security.gate1@nexus.community', 'security')}
                      className="text-[10px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 transition-colors"
                    >
                      Guard (Gate 1)
                    </button>
                    <button
                      type="button"
                      onClick={() => fillCredentials('accounts@nexus.community', 'accounts')}
                      className="text-[10px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-indigo-300 transition-colors"
                    >
                      Accountant
                    </button>
                  </div>
                </div>

                <button
                  id="btn-submit-signin"
                  type="submit"
                  disabled={isSigningIn}
                  className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-cyan-600/30 transition-all flex items-center justify-center gap-2 mt-4"
                >
                  {isSigningIn ? (
                    <span>Authenticating...</span>
                  ) : (
                    <>
                      <span>Sign In to Society Portal</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-800" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-[#0e1626] px-3 text-slate-500">Or continue with</span>
                </div>
              </div>

              {/* Google Sign In */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold transition-all flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>Sign in with Google Account</span>
              </button>

              <div className="text-center mt-5">
                <span className="text-xs text-slate-400">New member in Nexus AI Society? </span>
                <button
                  type="button"
                  onClick={() => setAuthView('SIGN_UP')}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold underline"
                >
                  Create an account
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* VIEW 3: CREATE NEW ACCOUNT                                    */}
        {/* ------------------------------------------------------------- */}
        {authView === 'SIGN_UP' && (
          <div className="max-w-2xl mx-auto w-full animate-in fade-in duration-300">
            <div className="bg-[#0e1626]/95 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl">
              <div className="text-center mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-600 to-cyan-600 p-0.5 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-emerald-600/30">
                  <div className="w-full h-full bg-[#0e1626] rounded-[10px] flex items-center justify-center">
                    <UserPlus className="w-6 h-6 text-emerald-400" />
                  </div>
                </div>
                <h2 className="text-xl font-bold text-white">Create New Community Account</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Register your personal profile and select your society role to get dedicated workspace access
                </p>
              </div>

              {signUpError && (
                <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>{signUpError}</span>
                </div>
              )}

              {signUpSuccess && (
                <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                  <span>Account registered successfully! Entering your personalized portal...</span>
                </div>
              )}

              <form onSubmit={handleSignUpSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Full Name *
                    </label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                      <input
                        id="signup-name-input"
                        type="text"
                        required
                        placeholder="e.g. Arjun Kapoor"
                        value={signUpName}
                        onChange={(e) => setSignUpName(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                      <input
                        id="signup-email-input"
                        type="email"
                        required
                        placeholder="e.g. arjun@nexus.community"
                        value={signUpEmail}
                        onChange={(e) => setSignUpEmail(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                      <input
                        id="signup-password-input"
                        type="password"
                        required
                        placeholder="Min 4 characters"
                        value={signUpPassword}
                        onChange={(e) => setSignUpPassword(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                      <input
                        id="signup-confirm-password-input"
                        type="password"
                        required
                        placeholder="Re-enter password"
                        value={signUpConfirmPassword}
                        onChange={(e) => setSignUpConfirmPassword(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Choose Society */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Choose Society / Community *</span>
                      </span>
                      <span className="text-[10px] text-cyan-400 font-mono">
                        {ALL_SOCIETIES.find((s) => s.id === signUpSocietyId)?.city || 'Mumbai'}
                      </span>
                    </label>
                    <select
                      id="signup-society-select"
                      value={signUpSocietyId}
                      onChange={(e) => {
                        setSignUpSocietyId(e.target.value);
                        setSignUpTower('A');
                      }}
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                    >
                      {ALL_SOCIETIES.map((soc) => (
                        <option key={soc.id} value={soc.id}>
                          {soc.name} ({soc.code}) — {soc.city}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Mobile Number
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                      <input
                        id="signup-phone-input"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={signUpPhone}
                        onChange={(e) => setSignUpPhone(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center justify-between">
                    <span>Desired Community Role *</span>
                    <span className="text-[10px] text-purple-400 font-mono flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Managed by Super Admin
                    </span>
                  </label>
                  <select
                    id="signup-role-select"
                    value={signUpRole}
                    onChange={(e) => setSignUpRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700/80 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                  >
                    <option value="RESIDENT">Resident (Flat Owner/Tenant)</option>
                    <option value="SOCIETY_ADMIN">Society Admin / RWA Board</option>
                    <option value="SECURITY_GUARD">Security Guard / Gate Officer</option>
                    <option value="FACILITY_MANAGER">Facility & Utilities Manager</option>
                    <option value="ACCOUNTANT">Accountant / Treasurer</option>
                    <option value="MAINTENANCE_STAFF">Maintenance & IoT Technician</option>
                    <option value="VISITOR">Visitor / Delivery Pass</option>
                  </select>

                  {/* Super Admin Approval Notice */}
                  <div className="mt-2 p-2.5 rounded-lg bg-purple-950/30 border border-purple-800/40 text-[11px] flex items-center gap-2 text-purple-300">
                    <Clock className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>All newly created accounts require Super Admin approval before activation.</span>
                  </div>
                </div>

                {/* Role Specific Conditional Fields */}
                {signUpRole === 'RESIDENT' && (
                  <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-4 animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                        <Home className="w-4 h-4" /> Resident Apartment Allocation — {ALL_SOCIETIES.find((s) => s.id === signUpSocietyId)?.name || 'Society'}
                      </div>
                      <button
                        type="button"
                        onClick={() => setUseCustomFlatNumber(!useCustomFlatNumber)}
                        className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold underline flex items-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>{useCustomFlatNumber ? 'Use Dropdown Pickers' : 'Custom Format / Villa'}</span>
                      </button>
                    </div>

                    {!useCustomFlatNumber ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {/* 1. Tower Selection */}
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center gap-1">
                              <Building className="w-3.5 h-3.5 text-emerald-400" />
                              <span>1. Tower / Block *</span>
                            </label>
                            <select
                              id="signup-tower-select"
                              value={signUpTower}
                              onChange={(e) => setSignUpTower(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                            >
                              {getTowerOptionsForSociety(signUpSocietyId).map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                            {signUpTower === 'CUSTOM' && (
                              <input
                                id="signup-custom-tower-input"
                                type="text"
                                placeholder="e.g. Wing-K or Block-3"
                                value={signUpCustomTower}
                                onChange={(e) => setSignUpCustomTower(e.target.value)}
                                className="w-full mt-1.5 px-2.5 py-1.5 bg-slate-900 border border-emerald-500/60 rounded-md text-xs text-white placeholder-slate-500 focus:outline-none"
                              />
                            )}
                          </div>

                          {/* 2. Floor Selection */}
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center gap-1">
                              <Layers className="w-3.5 h-3.5 text-emerald-400" />
                              <span>2. Floor Level *</span>
                            </label>
                            <select
                              id="signup-floor-select"
                              value={signUpFloor}
                              onChange={(e) => setSignUpFloor(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                            >
                              <option value="G">Ground Floor (G)</option>
                              {Array.from({ length: 25 }, (_, i) => i + 1).map((floorNum) => (
                                <option key={floorNum} value={floorNum.toString()}>
                                  Floor {floorNum} {floorNum <= 8 ? `(3D Model Level ${floorNum})` : `(${floorNum}th Floor)`}
                                </option>
                              ))}
                              <option value="CUSTOM">+ Custom Floor Number</option>
                            </select>
                            {signUpFloor === 'CUSTOM' && (
                              <input
                                id="signup-custom-floor-input"
                                type="text"
                                placeholder="e.g. 28 or Penthouse"
                                value={signUpCustomFloor}
                                onChange={(e) => setSignUpCustomFloor(e.target.value)}
                                className="w-full mt-1.5 px-2.5 py-1.5 bg-slate-900 border border-emerald-500/60 rounded-md text-xs text-white placeholder-slate-500 focus:outline-none"
                              />
                            )}
                          </div>

                          {/* 3. Flat / Unit Number Selection */}
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center gap-1">
                              <Hash className="w-3.5 h-3.5 text-emerald-400" />
                              <span>3. Flat / Unit *</span>
                            </label>
                            <select
                              id="signup-flat-select"
                              value={signUpUnit}
                              onChange={(e) => setSignUpUnit(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                            >
                              <option value="01">Unit 01 (East Bay • 3D Mesh)</option>
                              <option value="02">Unit 02 (West Bay • 3D Mesh)</option>
                              <option value="03">Unit 03 (North-East • 3D Mesh)</option>
                              <option value="04">Unit 04 (North-West • 3D Mesh)</option>
                              {['05', '06', '07', '08', '09', '10', '11', '12'].map((u) => (
                                <option key={u} value={u}>
                                  Unit {u}
                                </option>
                              ))}
                              <option value="CUSTOM">+ Custom Door / Unit</option>
                            </select>
                            {signUpUnit === 'CUSTOM' && (
                              <input
                                id="signup-custom-unit-input"
                                type="text"
                                placeholder="e.g. 14A or Penthouse-1"
                                value={signUpCustomUnit}
                                onChange={(e) => setSignUpCustomUnit(e.target.value)}
                                className="w-full mt-1.5 px-2.5 py-1.5 bg-slate-900 border border-emerald-500/60 rounded-md text-xs text-white placeholder-slate-500 focus:outline-none"
                              />
                            )}
                          </div>
                        </div>

                        {/* Live Computed Flat Preview Badge & Occupancy Status & Occupancy Type */}
                        {(() => {
                          const occupancy = isFlatOccupied(computedResidentFlatNumber, signUpEmail.trim());
                          return (
                            <div className="space-y-2 pt-1">
                              {occupancy.isOccupied ? (
                                <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-600/80 text-rose-300 text-xs flex items-start gap-2">
                                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                                  <div className="text-[11px] leading-tight">
                                    <span className="font-bold text-rose-200 block mb-0.5">
                                      Flat {computedResidentFlatNumber} is already occupied!
                                    </span>
                                    <span>
                                      Allocated to <strong>{occupancy.residentName}</strong>. A flat cannot be registered twice. Please select another flat or unit.
                                    </span>
                                  </div>
                                </div>
                              ) : null}

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className={`p-2.5 rounded-lg border flex items-center justify-between ${
                                  occupancy.isOccupied
                                    ? 'bg-rose-950/30 border-rose-700/60'
                                    : 'bg-emerald-950/40 border-emerald-800/60'
                                }`}>
                                  <div className="text-[11px] text-slate-300">
                                    <span className="text-slate-400 block text-[10px]">Computed Flat Code:</span>
                                    <span className={`font-mono font-bold text-sm ${
                                      occupancy.isOccupied ? 'text-rose-300' : 'text-emerald-300'
                                    }`}>
                                      {computedResidentFlatNumber}
                                    </span>
                                  </div>
                                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono flex items-center gap-1 border ${
                                    occupancy.isOccupied
                                      ? 'bg-rose-900/80 text-rose-300 border-rose-700'
                                      : 'bg-emerald-900/80 text-emerald-300 border-emerald-700'
                                  }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${
                                      occupancy.isOccupied ? 'bg-rose-400' : 'bg-emerald-400 animate-pulse'
                                    }`} />
                                    <span>{occupancy.isOccupied ? 'Occupied (Locked)' : 'Available • 3D Synced'}</span>
                                  </span>
                                </div>

                                <div>
                                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                                    Occupancy Type *
                                  </label>
                                  <select
                                    id="signup-resident-type"
                                    value={signUpResidentType}
                                    onChange={(e) => setSignUpResidentType(e.target.value as 'OWNER' | 'TENANT')}
                                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                                  >
                                    <option value="OWNER">Apartment Owner / Landlord</option>
                                    <option value="TENANT">Tenant / Resident Family</option>
                                  </select>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    ) : (
                      /* Custom Flat Format Input View */
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                              Enter Custom Flat / Residence Number *
                            </label>
                            <input
                              id="signup-custom-flat-input"
                              type="text"
                              required
                              placeholder="e.g. Villa-24, PH-301, C-402B"
                              value={customFlatNumberInput}
                              onChange={(e) => setCustomFlatNumberInput(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-900 border border-emerald-500/70 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                            <p className="text-[10px] text-slate-400 mt-1">
                              Specify any custom flat identifier across Green Valley Heights.
                            </p>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                              Occupancy Type *
                            </label>
                            <select
                              id="signup-custom-resident-type"
                              value={signUpResidentType}
                              onChange={(e) => setSignUpResidentType(e.target.value as 'OWNER' | 'TENANT')}
                              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500"
                            >
                              <option value="OWNER">Apartment Owner / Landlord</option>
                              <option value="TENANT">Tenant / Resident Family</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {signUpRole === 'SECURITY_GUARD' && (
                  <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-3 animate-in fade-in">
                    <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" /> Security Post Assignment
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        Duty Station
                      </label>
                      <select
                        value={signUpStation}
                        onChange={(e) => setSignUpStation(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-amber-500"
                      >
                        <option value="Main Gate 1 & ANPR Booth">Main Gate 1 & ANPR Booth</option>
                        <option value="Service Gate 2 (Heavy Vehicles)">Service Gate 2 (Heavy Vehicles)</option>
                        <option value="Tower B Lobby Security Desk">Tower B Lobby Security Desk</option>
                        <option value="Clubhouse & Pool Watch">Clubhouse & Pool Watch</option>
                      </select>
                    </div>
                  </div>
                )}

                <button
                  id="btn-submit-signup"
                  type="submit"
                  className="w-full py-3 px-4 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2 mt-4"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account & Launch Portal</span>
                </button>
              </form>

              <div className="text-center mt-5">
                <span className="text-xs text-slate-400">Already registered? </span>
                <button
                  type="button"
                  onClick={() => setAuthView('SIGN_IN')}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold underline"
                >
                  Sign in to existing account
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------- */}
        {/* VIEW 4: PENDING SUPER ADMIN APPROVAL CARD                     */}
        {/* ------------------------------------------------------------- */}
        {authView === 'PENDING_APPROVAL' && pendingApprovalUser && (
          <div className="max-w-xl mx-auto w-full animate-in zoom-in-95 duration-300">
            <div className="bg-[#0e1626]/95 border border-purple-800/60 rounded-3xl p-6 md:p-8 shadow-2xl space-y-6 relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

              {/* Status Header */}
              <div className="text-center space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-amber-950/80 border border-amber-600/60 flex items-center justify-center mx-auto shadow-lg shadow-amber-950/50">
                  <Clock className="w-8 h-8 text-amber-400 animate-pulse" />
                </div>

                <div className="space-y-1">
                  <span className="px-3 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-700/80 text-[11px] font-mono font-bold uppercase inline-flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                    Awaiting Super Administrator Sovereign Approval
                  </span>
                  <h2 className="text-xl font-bold text-white">Account Created & Submitted for Review</h2>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                    To prevent impersonation and fraudulence, Nexus AI enforces single-root verification. Your registration is queued and a priority notification has been dispatched to the <strong>Super Administrator</strong>.
                  </p>
                </div>
              </div>

              {/* Registered Account Summary Box */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                  Registration Details
                </div>

                <div className="flex items-center gap-3.5">
                  <img
                    src={pendingApprovalUser.avatarUrl}
                    alt={pendingApprovalUser.name}
                    className="w-12 h-12 rounded-xl border border-slate-700 object-cover bg-slate-800 shrink-0"
                  />
                  <div className="space-y-0.5">
                    <div className="font-bold text-sm text-white">{pendingApprovalUser.name}</div>
                    <div className="text-xs text-slate-400 font-mono">{pendingApprovalUser.email}</div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800 text-[10px] font-mono font-bold">
                        Requested: {pendingApprovalUser.role.replace('_', ' ')}
                      </span>
                      {pendingApprovalUser.flatNumber && (
                        <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-mono font-bold flex items-center gap-1">
                          <Home className="w-3 h-3" /> Flat {pendingApprovalUser.flatNumber}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                {/* 1. Instant Demo Approval Override for seamless testing */}
                <button
                  id="btn-instant-verify-demo"
                  onClick={() => handleInstantApproveDemo(pendingApprovalUser)}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>⚡ Instant Verify & Launch Workspace (Demo Override)</span>
                </button>

                {/* 2. Switch to Super Admin to inspect approval workflow */}
                <button
                  id="btn-switch-superadmin-approval"
                  onClick={handleSwitchToSuperAdmin}
                  className="w-full py-2.5 px-4 rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-700/80 text-purple-200 font-semibold text-xs flex items-center justify-center gap-2 transition"
                >
                  <Crown className="w-4 h-4 text-purple-400" />
                  <span>Sign In as Super Administrator to Review & Approve</span>
                </button>

                {/* 3. Return to Sign In */}
                <button
                  onClick={() => setAuthView('SIGN_IN')}
                  className="w-full py-2 text-xs text-slate-400 hover:text-slate-200 transition text-center"
                >
                  ← Return to Sign In Screen
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Branding */}
      <footer className="relative z-10 py-4 px-6 border-t border-slate-800/80 bg-[#0c121e]/80 text-center text-xs text-slate-500 flex flex-col md:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-cyan-500" />
          <span className="text-slate-400 font-medium">Nexus AI Smart Residential Society</span>
          <span className="text-slate-600">|</span>
          <span className="text-emerald-400">Online Telemetry Connected</span>
        </div>
        <div className="text-slate-500">
          Integrated Multi-Tower RWA Operating System • Real-Time Cloud Firestore Sync
        </div>
      </footer>
    </div>
  );
};
