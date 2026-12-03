import { UserProfile, UserRole } from '../types';
import { ActiveTab } from '../components/Sidebar';

export interface DemoAccount extends UserProfile {
  password: string;
  tagline: string;
  defaultTab: ActiveTab;
  accentColor: string;
  permissionsList: string[];
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  // ----------------------------------------
  // SUPER ADMIN (Global Nexus AI Controller)
  // ----------------------------------------
  {
    id: 'user-superadmin',
    name: 'System Root',
    email: 'superadmin@nexus.community',
    password: 'root',
    role: 'SUPER_ADMIN',
    designation: 'Nexus AI Central Multi-Society Director',
    phone: '+91 99999 00000',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
    tagline: 'Master multi-society operating system with global analytics, cross-society dispatch & root sovereignty',
    defaultTab: 'GLOBAL_COMMAND_CENTER' as any,
    accentColor: 'purple',
    assignedSocieties: ['nexus-heights', 'skyline-residency', 'greenview-enclave'],
    permissionsList: ['Full Platform Sovereignty', 'Multi-Society Command', 'Hardware Flash/Override', 'Cross-Society Analytics', 'Global Emergency Protocol'],
    approvalStatus: 'APPROVED',
  },

  // ----------------------------------------
  // NEXUS HEIGHTS (Mumbai - Live Prototype)
  // ----------------------------------------
  {
    id: 'user-admin',
    name: 'Priya Sharma',
    email: 'admin@nexus.community',
    password: 'admin',
    role: 'SOCIETY_ADMIN',
    societyId: 'nexus-heights',
    assignedSocieties: ['nexus-heights'],
    designation: 'General Secretary (Nexus Heights RWA)',
    phone: '+91 98101 23456',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
    tagline: 'Nexus Heights RWA governance, resident directory, local utilities & emergency broadcast',
    defaultTab: 'ROLE_DASHBOARD',
    accentColor: 'cyan',
    permissionsList: ['RWA Governance', 'Emergency Broadcast', 'Directory Master', 'Complaints Resolution'],
    approvalStatus: 'APPROVED',
  },
  {
    id: 'user-resident',
    name: 'Vikram Sharma',
    email: 'resident.a101@nexus.community',
    password: 'resident',
    role: 'RESIDENT',
    societyId: 'nexus-heights',
    assignedSocieties: ['nexus-heights'],
    designation: 'Owner & Resident (Flat A-101, Nexus Heights)',
    flatId: 'flat_001',
    flatNumber: 'A-101',
    buildingId: 'bldg-a',
    phone: '+91 98765 43210',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    tagline: 'Maintenance dues payment, visitor pass creation, smart flat automation & amenity bookings',
    defaultTab: 'ROLE_DASHBOARD',
    accentColor: 'emerald',
    permissionsList: ['Pay Maintenance (₹)', 'Generate Visitor Pass', 'Book Amenities', 'Raise Complaints', 'Smart Lock/Lights'],
    approvalStatus: 'APPROVED',
  },
  {
    id: 'user-resident-harsh',
    name: 'Harsh Gosalia',
    username: 'Harsh Gosalia',
    email: 'harsh.gosalia@nexus.community',
    password: 'Harsh123',
    role: 'RESIDENT',
    societyId: 'nexus-heights',
    assignedSocieties: ['nexus-heights'],
    designation: 'Owner & Resident (Flat B-201, Nexus Heights) • ESP32 Telemetry Node',
    flatId: 'flat_003',
    flatNumber: 'B-201',
    buildingId: 'bldg-b',
    phone: '+91 98201 45678',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    tagline: 'Tower B resident portal, smart lock control & ESP32 real-time sensor telemetry',
    defaultTab: 'ROLE_DASHBOARD',
    accentColor: 'emerald',
    permissionsList: ['Pay Maintenance (₹)', 'Generate Visitor Pass', 'Book Amenities', 'Raise Complaints', 'Smart Lock/Lights', 'ESP32 Sensor Telemetry'],
    approvalStatus: 'APPROVED',
  },
  {
    id: 'user-security',
    name: 'Officer Ramesh Singh',
    email: 'security.gate1@nexus.community',
    password: 'security',
    role: 'SECURITY_GUARD',
    societyId: 'nexus-heights',
    assignedSocieties: ['nexus-heights'],
    designation: 'Chief Gate 1 Security Officer (Nexus Heights)',
    station: 'Main Gate 1 & ANPR Booth',
    phone: '+91 98223 34455',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    tagline: 'Live CCTV streams, AI facial auth, ANPR vehicle plate scanning & barrier servo override',
    defaultTab: 'AI_SECURITY',
    accentColor: 'amber',
    permissionsList: ['Live Edge Cameras', 'Face Recognition AI', 'ANPR Vehicle Scanner', 'Servo Gate Control', 'Visitor Verification'],
    approvalStatus: 'APPROVED',
  },
  {
    id: 'user-facility',
    name: 'Amit Kumar',
    email: 'facility@nexus.community',
    password: 'facility',
    role: 'FACILITY_MANAGER',
    societyId: 'nexus-heights',
    assignedSocieties: ['nexus-heights'],
    designation: 'Chief Utilities Engineer (Nexus Heights)',
    phone: '+91 98334 55667',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    tagline: '3D Digital Twin, overhead water reservoir levels, solar-grid substation & pump automation',
    defaultTab: 'DIGITAL_TWIN',
    accentColor: 'blue',
    permissionsList: ['3D Digital Twin', 'Overhead Tank Telemetry', 'Substation & Solar Grid', 'Pump & Valve Controls', 'Asset Health'],
    approvalStatus: 'APPROVED',
  },
  {
    id: 'user-accountant',
    name: 'Neha Gupta',
    email: 'accounts@nexus.community',
    password: 'accounts',
    role: 'ACCOUNTANT',
    societyId: 'nexus-heights',
    assignedSocieties: ['nexus-heights'],
    designation: 'Treasurer & Audit Head (Nexus Heights)',
    phone: '+91 98445 66778',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200',
    tagline: 'Rupee ledger, monthly maintenance invoicing, defaulter tracking & Excel/CSV tax exports',
    defaultTab: 'PAYMENTS',
    accentColor: 'indigo',
    permissionsList: ['Rupee Maintenance Ledger', 'Issue Invoices', 'Payment Reminders', 'Audit & Tax Reports', 'Expense Tracking'],
    approvalStatus: 'APPROVED',
  },
  {
    id: 'user-maintenance',
    name: 'Raju Mechanic',
    email: 'maintenance@nexus.community',
    password: 'maintenance',
    role: 'MAINTENANCE_STAFF',
    societyId: 'nexus-heights',
    assignedSocieties: ['nexus-heights'],
    designation: 'Lead Technician (Nexus Heights)',
    phone: '+91 98556 77889',
    avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=200',
    tagline: 'Hydro-leak alerts, pipeline acoustic sensors, valve actuation & ESP32 calibrations',
    defaultTab: 'WATER_MANAGEMENT',
    accentColor: 'orange',
    permissionsList: ['Acoustic Leak Detection', 'ESP32 Device Calibration', 'Pipeline Actuators', 'Maintenance Work Orders'],
    approvalStatus: 'APPROVED',
  },

  // ----------------------------------------
  // SKYLINE RESIDENCY (Pune - Demo Society)
  // ----------------------------------------
  {
    id: 'user-admin-skyline',
    name: 'Kavita Joshi',
    email: 'admin.skyline@nexus.community',
    password: 'admin',
    role: 'SOCIETY_ADMIN',
    societyId: 'skyline-residency',
    assignedSocieties: ['skyline-residency'],
    designation: 'President (Skyline Residency Association)',
    phone: '+91 98220 54321',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
    tagline: 'Skyline Residency luxury twin tower operations, peak energy balancing & amenity oversight',
    defaultTab: 'ROLE_DASHBOARD',
    accentColor: 'cyan',
    permissionsList: ['Skyline RWA Management', 'Peak Power Management', 'Visitor Directory', 'Complaints'],
    approvalStatus: 'APPROVED',
  },
  {
    id: 'user-resident-skyline',
    name: 'Arjun Deshmukh',
    email: 'resident.zenith@nexus.community',
    password: 'resident',
    role: 'RESIDENT',
    societyId: 'skyline-residency',
    assignedSocieties: ['skyline-residency'],
    designation: 'Owner (Flat Z-101, Tower Zenith, Skyline Residency)',
    flatId: 'flat-skr-z-101',
    flatNumber: 'Z-101',
    buildingId: 'skyline-bldg-z',
    phone: '+91 98230 11223',
    avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200',
    tagline: 'Skyline resident portal, podium EV charger access & digital clubhouse reservations',
    defaultTab: 'ROLE_DASHBOARD',
    accentColor: 'emerald',
    permissionsList: ['Pay Dues', 'EV Fast Charging', 'Book Badminton/Pool', 'Visitor Pass'],
    approvalStatus: 'APPROVED',
  },
  {
    id: 'user-security-skyline',
    name: 'Guard Sachin Patil',
    email: 'security.skyline@nexus.community',
    password: 'security',
    role: 'SECURITY_GUARD',
    societyId: 'skyline-residency',
    assignedSocieties: ['skyline-residency'],
    designation: 'North Highway Barrier Gate Officer (Skyline)',
    station: 'Skyline North Gate 1',
    phone: '+91 98231 66778',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200',
    tagline: 'Skyline North Gate ANPR vehicle processing & podium visitor parking assignments',
    defaultTab: 'AI_SECURITY',
    accentColor: 'amber',
    permissionsList: ['Gate AI Verification', 'ANPR Vehicle Gate', 'Podium Parking Control'],
    approvalStatus: 'APPROVED',
  },

  // ----------------------------------------
  // GREENVIEW ENCLAVE (Thane - Eco Township)
  // ----------------------------------------
  {
    id: 'user-admin-greenview',
    name: 'Rajendra Kulkarni',
    email: 'admin.greenview@nexus.community',
    password: 'admin',
    role: 'SOCIETY_ADMIN',
    societyId: 'greenview-enclave',
    assignedSocieties: ['greenview-enclave'],
    designation: 'Chairman (Greenview Enclave Eco Council)',
    phone: '+91 98201 99887',
    avatarUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=200',
    tagline: 'Greenview eco-township stewardship, solar microgrid analytics & retention lake telemetry',
    defaultTab: 'ROLE_DASHBOARD',
    accentColor: 'cyan',
    permissionsList: ['Eco-Council Governance', 'Microgrid Oversight', 'Lake Retention Telemetry'],
    approvalStatus: 'APPROVED',
  },
  {
    id: 'user-resident-greenview',
    name: 'Dr. Siddharth Sen',
    email: 'resident.cedar@nexus.community',
    password: 'resident',
    role: 'RESIDENT',
    societyId: 'greenview-enclave',
    assignedSocieties: ['greenview-enclave'],
    designation: 'Resident (Cedar Block C-101, Greenview Enclave)',
    flatId: 'flat-gve-c-101',
    flatNumber: 'C-101',
    buildingId: 'gve-bldg-c',
    phone: '+91 98199 88776',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    tagline: 'Greenview resident solar tracking, tennis court scheduling & smart bio-waste tracking',
    defaultTab: 'ROLE_DASHBOARD',
    accentColor: 'emerald',
    permissionsList: ['Solar Dashboard', 'Book Tennis Court', 'Bio-Waste Tracker', 'Visitor Pass'],
    approvalStatus: 'APPROVED',
  },

  // ----------------------------------------
  // GENERAL VISITOR
  // ----------------------------------------
  {
    id: 'user-visitor',
    name: 'Delivery / Guest',
    email: 'visitor@nexus.community',
    password: 'guest',
    role: 'VISITOR',
    societyId: 'nexus-heights',
    assignedSocieties: ['nexus-heights', 'skyline-residency', 'greenview-enclave'],
    designation: 'Self-Service Visitor Portal',
    phone: '+91 98000 11223',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
    tagline: 'Dynamic QR entry pass, GPS direction wayfinding & instant host resident call connect',
    defaultTab: 'ROLE_DASHBOARD',
    accentColor: 'slate',
    permissionsList: ['Digital QR Gate Pass', 'Wayfinding Map', 'Resident Ping', 'Parking Locator'],
    approvalStatus: 'APPROVED',
  },
];

const LOCAL_STORAGE_USERS_KEY = 'nexus_registered_users';
const LOCAL_STORAGE_SESSION_KEY = 'nexus_session_user';
const LOCAL_STORAGE_CUSTOM_FLATS_KEY = 'nexus_custom_flats';

export function normalizeFlatNumber(flat: string): string {
  if (!flat) return '';
  return flat.trim().toUpperCase().replace(/\s+/g, '');
}

export function getRegisteredUsers(): DemoAccount[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_USERS_KEY);
    if (!raw) {
      return DEMO_ACCOUNTS;
    }
    const customUsers: DemoAccount[] = JSON.parse(raw);
    // Combine demo accounts with custom users
    const all = [...DEMO_ACCOUNTS];
    customUsers.forEach((cu) => {
      if (!all.some((a) => a.email.toLowerCase() === cu.email.toLowerCase())) {
        all.push(cu);
      }
    });
    return all;
  } catch (e) {
    return DEMO_ACCOUNTS;
  }
}

/**
 * Checks if a flat is already occupied / taken by a registered resident or demo account.
 * Prevents double-allocation or hijacking of flats.
 */
export function isFlatOccupied(
  flatNumber: string,
  excludeEmail?: string
): { isOccupied: boolean; residentName?: string; email?: string } {
  if (!flatNumber) return { isOccupied: false };
  const target = normalizeFlatNumber(flatNumber);
  const users = getRegisteredUsers();

  for (const user of users) {
    if (user.role === 'RESIDENT' && user.flatNumber) {
      if (excludeEmail && user.email.toLowerCase() === excludeEmail.toLowerCase()) {
        continue;
      }
      if (normalizeFlatNumber(user.flatNumber) === target) {
        return {
          isOccupied: true,
          residentName: user.name,
          email: user.email,
        };
      }
    }
  }

  return { isOccupied: false };
}

/**
 * Returns a map of all occupied flats -> resident name and email
 */
export function getOccupiedFlatsMap(): Record<string, { residentName: string; email: string }> {
  const map: Record<string, { residentName: string; email: string }> = {};
  const users = getRegisteredUsers();

  for (const user of users) {
    if (user.role === 'RESIDENT' && user.flatNumber) {
      const norm = normalizeFlatNumber(user.flatNumber);
      map[norm] = {
        residentName: user.name,
        email: user.email,
      };
    }
  }

  return map;
}

/**
 * Looks up resident info for a given flat from registered users or demo accounts.
 */
export function getSynchronizedResidentForFlat(flatNumber: string): {
  residentName: string;
  ownerName: string;
  contactNumber: string;
  isRegistered: boolean;
} | null {
  if (!flatNumber) return null;
  const target = normalizeFlatNumber(flatNumber);
  const users = getRegisteredUsers();

  const user = users.find(
    (u) => u.role === 'RESIDENT' && u.flatNumber && normalizeFlatNumber(u.flatNumber) === target
  );

  if (user) {
    return {
      residentName: user.name,
      ownerName: user.name,
      contactNumber: user.phone || '+91 98765 43210',
      isRegistered: true,
    };
  }

  return null;
}

export function getSuperAdminCount(): number {
  const users = getRegisteredUsers();
  return users.filter((u) => u.role === 'SUPER_ADMIN').length;
}

export function hasSuperAdmin(): boolean {
  return getSuperAdminCount() >= 1;
}

export function getPendingApprovalUsers(): DemoAccount[] {
  const users = getRegisteredUsers();
  return users.filter((u) => u.approvalStatus === 'PENDING');
}

export function updateUserRole(
  userIdOrEmail: string,
  newRole: UserRole,
  newDesignation?: string,
  newFlatNumber?: string
): DemoAccount | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_USERS_KEY);
    let existing: DemoAccount[] = raw ? JSON.parse(raw) : [];

    // Ensure all demo accounts exist in custom list if not already
    DEMO_ACCOUNTS.forEach((demo) => {
      if (!existing.some((e) => e.email.toLowerCase() === demo.email.toLowerCase())) {
        existing.push(demo);
      }
    });

    const targetIndex = existing.findIndex(
      (u) =>
        u.id === userIdOrEmail ||
        u.email.toLowerCase() === userIdOrEmail.toLowerCase()
    );

    if (targetIndex === -1) {
      return null;
    }

    const defaultTabForRole: Record<UserRole, ActiveTab> = {
      SOCIETY_ADMIN: 'ROLE_DASHBOARD',
      RESIDENT: 'ROLE_DASHBOARD',
      SECURITY_GUARD: 'AI_SECURITY',
      FACILITY_MANAGER: 'DIGITAL_TWIN',
      ACCOUNTANT: 'PAYMENTS',
      MAINTENANCE_STAFF: 'WATER_MANAGEMENT',
      SUPER_ADMIN: 'EXECUTIVE_ANALYTICS',
      VISITOR: 'ROLE_DASHBOARD',
    };

    const colorsForRole: Record<UserRole, string> = {
      SOCIETY_ADMIN: 'cyan',
      RESIDENT: 'emerald',
      SECURITY_GUARD: 'amber',
      FACILITY_MANAGER: 'blue',
      ACCOUNTANT: 'indigo',
      MAINTENANCE_STAFF: 'orange',
      SUPER_ADMIN: 'purple',
      VISITOR: 'slate',
    };

    const permissionsForRole: Record<UserRole, string[]> = {
      SUPER_ADMIN: ['Full System Sovereignty', 'Hardware Flash/Override', 'Multi-Tower Analytics', 'System Configuration', 'Role Governance'],
      SOCIETY_ADMIN: ['RWA Governance', 'Emergency Broadcast', 'Directory Master', 'Complaints Resolution'],
      RESIDENT: ['Pay Maintenance (₹)', 'Generate Visitor Pass', 'Book Amenities', 'Raise Complaints', 'Smart Lock/Lights'],
      SECURITY_GUARD: ['Live Edge Cameras', 'Face Recognition AI', 'ANPR Vehicle Scanner', 'Servo Gate Control', 'Visitor Verification'],
      FACILITY_MANAGER: ['3D Digital Twin', 'Overhead Tank Telemetry', 'Substation & Solar Grid', 'Pump & Valve Controls', 'Asset Health'],
      ACCOUNTANT: ['Rupee Maintenance Ledger', 'Issue Invoices', 'Payment Reminders', 'Audit & Tax Reports', 'Expense Tracking'],
      MAINTENANCE_STAFF: ['Acoustic Leak Detection', 'ESP32 Device Calibration', 'Pipeline Actuators', 'Maintenance Work Orders'],
      VISITOR: ['Digital QR Gate Pass', 'Wayfinding Map', 'Resident Ping', 'Parking Locator'],
    };

    // If reassigning someone to SUPER_ADMIN, ensure single Super Admin policy by transferring sovereignty
    if (newRole === 'SUPER_ADMIN') {
      existing = existing.map((u, idx) => {
        if (idx !== targetIndex && u.role === 'SUPER_ADMIN') {
          return {
            ...u,
            role: 'SOCIETY_ADMIN',
            designation: 'Senior Society Admin (Former Super Admin)',
            defaultTab: 'ROLE_DASHBOARD',
            accentColor: 'cyan',
            permissionsList: permissionsForRole.SOCIETY_ADMIN,
          };
        }
        return u;
      });
    }

    const targetUser = existing[targetIndex];
    const updated: DemoAccount = {
      ...targetUser,
      role: newRole,
      defaultTab: defaultTabForRole[newRole] || targetUser.defaultTab,
      accentColor: colorsForRole[newRole] || targetUser.accentColor,
      permissionsList: permissionsForRole[newRole] || targetUser.permissionsList,
      // If promoted to SUPER_ADMIN or authorized role by admin, guarantee approved status
      approvalStatus: newRole === 'SUPER_ADMIN' ? 'APPROVED' : targetUser.approvalStatus,
      designation:
        newDesignation !== undefined
          ? newDesignation
          : newRole === 'SUPER_ADMIN'
          ? 'Nexus AI Central Multi-Tower Director'
          : newRole === 'RESIDENT'
          ? `Resident (Flat ${newFlatNumber || targetUser.flatNumber || 'A-101'})`
          : newRole.replace('_', ' '),
      flatNumber:
        newFlatNumber !== undefined
          ? newFlatNumber
          : newRole === 'RESIDENT'
          ? targetUser.flatNumber || 'A-101'
          : undefined,
    };

    existing[targetIndex] = updated;
    localStorage.setItem(LOCAL_STORAGE_USERS_KEY, JSON.stringify(existing));

    // Also update active session if this is the active user
    const currentActive = getActiveSessionUser();
    if (
      currentActive &&
      (currentActive.id === targetUser.id ||
        currentActive.email.toLowerCase() === targetUser.email.toLowerCase())
    ) {
      saveActiveSessionUser(updated);
    }

    return updated;
  } catch (e) {
    console.error('Failed to update user role:', e);
    return null;
  }
}

export function updateUserApprovalStatus(
  userIdOrEmail: string,
  newStatus: 'APPROVED' | 'PENDING' | 'REJECTED'
): DemoAccount | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_USERS_KEY);
    let existing: DemoAccount[] = raw ? JSON.parse(raw) : [];

    DEMO_ACCOUNTS.forEach((demo) => {
      if (!existing.some((e) => e.email.toLowerCase() === demo.email.toLowerCase())) {
        existing.push(demo);
      }
    });

    const targetIndex = existing.findIndex(
      (u) =>
        u.id === userIdOrEmail ||
        u.email.toLowerCase() === userIdOrEmail.toLowerCase()
    );

    if (targetIndex === -1) {
      return null;
    }

    const updated: DemoAccount = {
      ...existing[targetIndex],
      approvalStatus: newStatus,
    };

    existing[targetIndex] = updated;
    localStorage.setItem(LOCAL_STORAGE_USERS_KEY, JSON.stringify(existing));

    const currentActive = getActiveSessionUser();
    if (
      currentActive &&
      (currentActive.id === updated.id ||
        currentActive.email.toLowerCase() === updated.email.toLowerCase())
    ) {
      saveActiveSessionUser(updated);
    }

    return updated;
  } catch (e) {
    console.error('Failed to update approval status:', e);
    return null;
  }
}

export function deleteRegisteredUser(userIdOrEmail: string): boolean {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_USERS_KEY);
    let existing: DemoAccount[] = raw ? JSON.parse(raw) : [];

    const filtered = existing.filter(
      (u) =>
        u.id !== userIdOrEmail &&
        u.email.toLowerCase() !== userIdOrEmail.toLowerCase()
    );

    localStorage.setItem(LOCAL_STORAGE_USERS_KEY, JSON.stringify(filtered));
    return true;
  } catch (e) {
    console.error('Failed to delete user:', e);
    return false;
  }
}

export function registerNewUser(newUser: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone: string;
  societyId?: string;
  flatNumber?: string;
  designation?: string;
  station?: string;
}): DemoAccount {
  // Strictly prevent public account creation as Super Administrator
  if (newUser.role === 'SUPER_ADMIN') {
    throw new Error(
      'Super Administrator account creation is disabled for public registration. Only the existing Super Administrator can assign or reassign someone to the Super Administrator role from the Sovereign Admin Console.'
    );
  }

  const defaultTabForRole: Record<UserRole, ActiveTab> = {
    SOCIETY_ADMIN: 'ROLE_DASHBOARD',
    RESIDENT: 'ROLE_DASHBOARD',
    SECURITY_GUARD: 'AI_SECURITY',
    FACILITY_MANAGER: 'DIGITAL_TWIN',
    ACCOUNTANT: 'PAYMENTS',
    MAINTENANCE_STAFF: 'WATER_MANAGEMENT',
    SUPER_ADMIN: 'EXECUTIVE_ANALYTICS',
    VISITOR: 'ROLE_DASHBOARD',
  };

  const colorsForRole: Record<UserRole, string> = {
    SOCIETY_ADMIN: 'cyan',
    RESIDENT: 'emerald',
    SECURITY_GUARD: 'amber',
    FACILITY_MANAGER: 'blue',
    ACCOUNTANT: 'indigo',
    MAINTENANCE_STAFF: 'orange',
    SUPER_ADMIN: 'purple',
    VISITOR: 'slate',
  };

  const formattedFlat = newUser.flatNumber ? newUser.flatNumber.trim().toUpperCase() : undefined;
  const effectiveSocietyId = newUser.societyId || 'nexus-heights';

  // Newly created accounts are marked PENDING for Super Admin review and approval to prevent fraud
  const initialApprovalStatus: 'APPROVED' | 'PENDING' = 'PENDING';

  const account: DemoAccount = {
    id: `user-${Date.now()}`,
    name: newUser.name.trim(),
    email: newUser.email.trim().toLowerCase(),
    password: newUser.password,
    role: newUser.role,
    societyId: effectiveSocietyId,
    assignedSocieties: [effectiveSocietyId],
    phone: newUser.phone || '+91 98000 00000',
    flatNumber: formattedFlat,
    designation: newUser.designation || (newUser.role === 'RESIDENT' ? `Resident (Flat ${formattedFlat || 'A-101'})` : `${newUser.role.replace('_', ' ')}`),
    station: newUser.station,
    avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(newUser.name)}`,
    tagline: `Custom registered account for ${newUser.name}`,
    defaultTab: defaultTabForRole[newUser.role] || 'ROLE_DASHBOARD',
    accentColor: colorsForRole[newUser.role] || 'cyan',
    permissionsList: ['Custom Authorized Member', 'Role-Specific Dashboard Access'],
    createdAt: new Date().toISOString(),
    approvalStatus: initialApprovalStatus,
    lastLoginAt: new Date().toISOString(),
  };

  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_USERS_KEY);
    const existing: DemoAccount[] = raw ? JSON.parse(raw) : [];
    const filtered = existing.filter((u) => u.email.toLowerCase() !== account.email.toLowerCase());
    filtered.push(account);
    localStorage.setItem(LOCAL_STORAGE_USERS_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Failed to save user to localStorage:', e);
  }

  return account;
}

export function getActiveSessionUser(): DemoAccount | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DemoAccount;
  } catch (e) {
    return null;
  }
}

export function saveActiveSessionUser(user: DemoAccount): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_SESSION_KEY, JSON.stringify(user));
  } catch (e) {
    console.error('Failed to set active session:', e);
  }
}

export function clearActiveSessionUser(): void {
  try {
    localStorage.removeItem(LOCAL_STORAGE_SESSION_KEY);
  } catch (e) {
    console.error('Failed to clear active session:', e);
  }
}
