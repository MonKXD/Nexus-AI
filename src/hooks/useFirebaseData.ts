import { useState, useEffect, useCallback } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';
import { 
  db, 
  auth, 
  testFirestoreConnection, 
  seedFirestoreIfEmpty, 
  handleFirestoreError, 
  sanitizeForFirestore,
  OperationType 
} from '../lib/firebase';
import {
  Building,
  Flat,
  Complaint,
  VisitorLog,
  SecurityAlert,
  PaymentInvoice,
  AmenityBooking,
  IoTDevice
} from '../types';
import {
  INITIAL_BUILDINGS,
  INITIAL_FLATS,
  INITIAL_COMPLAINTS,
  INITIAL_VISITOR_LOGS,
  INITIAL_SECURITY_ALERTS,
  INITIAL_INVOICES,
  INITIAL_AMENITIES,
  INITIAL_IOT_DEVICES
} from '../data/mockData';
import { syncFlatsWithRegisteredUsers } from '../data/allFlatsData';

export function useFirebaseData() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [firestoreConnected, setFirestoreConnected] = useState(true);
  const [isSeeded, setIsSeeded] = useState(false);

  // Entities state
  const [buildings, setBuildings] = useState<Building[]>(INITIAL_BUILDINGS);
  const [flats, setFlats] = useState<Flat[]>(() => syncFlatsWithRegisteredUsers(INITIAL_FLATS));
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);
  const [visitorLogs, setVisitorLogs] = useState<VisitorLog[]>(INITIAL_VISITOR_LOGS);
  const [alerts, setAlerts] = useState<SecurityAlert[]>(INITIAL_SECURITY_ALERTS);
  const [invoices, setInvoices] = useState<PaymentInvoice[]>(INITIAL_INVOICES);
  const [amenities, setAmenities] = useState<AmenityBooking[]>(INITIAL_AMENITIES);
  const [iotDevices, setIotDevices] = useState<IoTDevice[]>(INITIAL_IOT_DEVICES);

  // Track Firebase Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Validate Firestore Connection and Seed Default Data
  useEffect(() => {
    let isMounted = true;
    async function initFirestore() {
      const connected = await testFirestoreConnection();
      if (isMounted) setFirestoreConnected(connected);
      if (connected) {
        await seedFirestoreIfEmpty();
        if (isMounted) setIsSeeded(true);
      }
    }
    initFirestore();
    return () => {
      isMounted = false;
    };
  }, []);

  // Listen for registration / login changes in localStorage to re-sync flats
  useEffect(() => {
    const handleStorage = () => {
      setFlats((prev) => syncFlatsWithRegisteredUsers(prev));
    };
    window.addEventListener('storage', handleStorage);
    // Also re-sync on focus/mount
    window.addEventListener('focus', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleStorage);
    };
  }, []);

  // Real-time Firestore Listeners
  useEffect(() => {
    // 1. Buildings Listener
    const unsubBuildings = onSnapshot(
      collection(db, 'buildings'),
      (snapshot) => {
        if (!snapshot.empty) {
          const list: Building[] = [];
          snapshot.forEach((docSnap) => list.push(docSnap.data() as Building));
          setBuildings(list);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'buildings');
      }
    );

    // 2. Flats Listener
    const unsubFlats = onSnapshot(
      collection(db, 'flats'),
      (snapshot) => {
        if (!snapshot.empty) {
          const list: Flat[] = [];
          snapshot.forEach((docSnap) => list.push(docSnap.data() as Flat));
          setFlats(syncFlatsWithRegisteredUsers(list.length > 0 ? list : INITIAL_FLATS));
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'flats');
      }
    );

    // 3. Complaints Listener
    const unsubComplaints = onSnapshot(
      collection(db, 'complaints'),
      (snapshot) => {
        if (!snapshot.empty) {
          const list: Complaint[] = [];
          snapshot.forEach((docSnap) => list.push(docSnap.data() as Complaint));
          setComplaints(list);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'complaints');
      }
    );

    // 4. Visitors Listener
    const unsubVisitors = onSnapshot(
      collection(db, 'visitors'),
      (snapshot) => {
        if (!snapshot.empty) {
          const list: VisitorLog[] = [];
          const seen = new Set<string>();
          snapshot.forEach((docSnap) => {
            const data = docSnap.data() as VisitorLog;
            const id = data.id || docSnap.id;
            if (!seen.has(id)) {
              seen.add(id);
              list.push({ ...data, id });
            }
          });
          setVisitorLogs(list);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'visitors');
      }
    );

    // 5. Security Alerts Listener
    const unsubAlerts = onSnapshot(
      collection(db, 'securityAlerts'),
      (snapshot) => {
        if (!snapshot.empty) {
          const list: SecurityAlert[] = [];
          const seen = new Set<string>();
          snapshot.forEach((docSnap) => {
            const data = docSnap.data() as SecurityAlert;
            const id = data.id || docSnap.id;
            if (!seen.has(id)) {
              seen.add(id);
              list.push({ ...data, id });
            }
          });
          setAlerts(list);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'securityAlerts');
      }
    );

    // 6. Invoices Listener
    const unsubInvoices = onSnapshot(
      collection(db, 'invoices'),
      (snapshot) => {
        if (!snapshot.empty) {
          const list: PaymentInvoice[] = [];
          snapshot.forEach((docSnap) => list.push(docSnap.data() as PaymentInvoice));
          setInvoices(list);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'invoices');
      }
    );

    // 7. Amenity Bookings Listener
    const unsubAmenities = onSnapshot(
      collection(db, 'amenityBookings'),
      (snapshot) => {
        if (!snapshot.empty) {
          const list: AmenityBooking[] = [];
          snapshot.forEach((docSnap) => list.push(docSnap.data() as AmenityBooking));
          setAmenities(list);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'amenityBookings');
      }
    );

    // 8. IoT Devices Listener
    const unsubIot = onSnapshot(
      collection(db, 'iotDevices'),
      (snapshot) => {
        if (!snapshot.empty) {
          const list: IoTDevice[] = [];
          snapshot.forEach((docSnap) => list.push(docSnap.data() as IoTDevice));
          setIotDevices(list);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'iotDevices');
      }
    );

    return () => {
      unsubBuildings();
      unsubFlats();
      unsubComplaints();
      unsubVisitors();
      unsubAlerts();
      unsubInvoices();
      unsubAmenities();
      unsubIot();
    };
  }, []);

  // CRUD Actions with optimistic local fallback and Firestore sync
  const addComplaint = useCallback(async (newCmp: Partial<Complaint>) => {
    const created: Complaint = {
      id: `cmp-${Date.now()}`,
      flatNumber: newCmp.flatNumber || 'A-101',
      residentName: newCmp.residentName || (currentUser?.displayName || 'Resident'),
      category: newCmp.category || 'PLUMBING',
      title: newCmp.title || 'Maintenance Request',
      description: newCmp.description || '',
      priority: newCmp.priority || 'MEDIUM',
      status: 'OPEN',
      createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      ...(newCmp.assignedStaff ? { assignedStaff: newCmp.assignedStaff } : {}),
    };

    setComplaints((prev) => [created, ...prev]);

    try {
      await setDoc(doc(db, 'complaints', created.id), sanitizeForFirestore(created));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `complaints/${created.id}`);
    }
  }, [currentUser]);

  const addAmenityBooking = useCallback(async (newBk: Partial<AmenityBooking>) => {
    const bk: AmenityBooking = {
      id: `bk-${Date.now()}`,
      amenityName: newBk.amenityName || 'CLUBHOUSE',
      flatNumber: newBk.flatNumber || 'A-101',
      residentName: newBk.residentName || (currentUser?.displayName || 'Resident'),
      date: newBk.date || new Date().toISOString().split('T')[0],
      timeSlot: newBk.timeSlot || '18:00 - 21:00',
      status: 'CONFIRMED',
      amountPaid: newBk.amountPaid || 30,
    };

    setAmenities((prev) => [bk, ...prev]);

    try {
      await setDoc(doc(db, 'amenityBookings', bk.id), sanitizeForFirestore(bk));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `amenityBookings/${bk.id}`);
    }
  }, [currentUser]);

  const addVisitorPass = useCallback(async (v: Partial<VisitorLog>) => {
    const pass: VisitorLog = {
      id: v.id || `vis-${Date.now()}`,
      visitorName: v.visitorName || 'Guest',
      visitorPhone: v.visitorPhone || '+91 98000 00000',
      visitorType: v.visitorType || 'GUEST',
      flatNumber: v.flatNumber || 'A-101',
      hostResidentName: v.hostResidentName || (currentUser?.displayName || 'Resident'),
      entryTime: v.entryTime || 'Expected',
      passCode: v.passCode || `NX-${Math.floor(1000 + Math.random() * 9000)}`,
      status: v.status || 'EXPECTED',
      ...(v.vehicleNumber ? { vehicleNumber: v.vehicleNumber } : {}),
      ...(v.faceMatchScore !== undefined ? { faceMatchScore: v.faceMatchScore } : {}),
      ...(v.photoUrl ? { photoUrl: v.photoUrl } : {}),
      ...(v.validFrom ? { validFrom: v.validFrom } : {}),
      ...(v.validUntil ? { validUntil: v.validUntil } : {}),
      ...(v.durationHours !== undefined ? { durationHours: v.durationHours } : {}),
      ...(v.qrToken ? { qrToken: v.qrToken } : {}),
      ...(v.exitTime ? { exitTime: v.exitTime } : {}),
    };

    setVisitorLogs((prev) => [pass, ...prev]);

    try {
      await setDoc(doc(db, 'visitors', pass.id), sanitizeForFirestore(pass));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `visitors/${pass.id}`);
    }
  }, [currentUser]);

  const addSecurityAlert = useCallback(async (newAlert: Partial<SecurityAlert>) => {
    const alertItem: SecurityAlert = {
      id: newAlert.id || `alt-${Date.now()}`,
      title: newAlert.title || 'Security Notification',
      severity: newAlert.severity || 'MEDIUM',
      type: newAlert.type || 'SYSTEM_INSPECTION',
      location: newAlert.location || 'Central Auth Gateway',
      timestamp: newAlert.timestamp || 'Just now',
      resolved: newAlert.resolved ?? false,
      details: newAlert.details || '',
      societyId: newAlert.societyId || 'nexus-heights',
      ...(newAlert.category ? { category: newAlert.category } : {}),
      ...(newAlert.telemetryMetric ? { telemetryMetric: newAlert.telemetryMetric } : {}),
      ...(newAlert.iotDeviceId ? { iotDeviceId: newAlert.iotDeviceId } : {}),
      ...(newAlert.resolvedBy ? { resolvedBy: newAlert.resolvedBy } : {}),
      ...(newAlert.targetUserId ? { targetUserId: newAlert.targetUserId } : {}),
      ...(newAlert.targetUserEmail ? { targetUserEmail: newAlert.targetUserEmail } : {}),
      ...(newAlert.targetRole ? { targetRole: newAlert.targetRole } : {}),
      ...(newAlert.targetFlatNumber ? { targetFlatNumber: newAlert.targetFlatNumber } : {}),
    };

    setAlerts((prev) => [alertItem, ...prev]);

    try {
      await setDoc(doc(db, 'securityAlerts', alertItem.id), sanitizeForFirestore(alertItem));
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `securityAlerts/${alertItem.id}`);
    }
  }, []);

  const resolveAlert = useCallback(async (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, resolved: true, resolvedBy: currentUser?.displayName || 'Super Admin' } : a))
    );

    try {
      await updateDoc(doc(db, 'securityAlerts', id), sanitizeForFirestore({
        resolved: true,
        resolvedBy: currentUser?.displayName || 'Super Admin',
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `securityAlerts/${id}`);
    }
  }, [currentUser]);

  const payInvoice = useCallback(async (id: string, method: PaymentInvoice['paymentMethod']) => {
    const today = new Date().toISOString().split('T')[0];
    setInvoices((prev) =>
      prev.map((i) =>
        i.id === id
          ? {
              ...i,
              status: 'PAID',
              paymentDate: today,
              paymentMethod: method,
            }
          : i
      )
    );

    try {
      await updateDoc(doc(db, 'invoices', id), sanitizeForFirestore({
        status: 'PAID',
        paymentDate: today,
        paymentMethod: method,
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `invoices/${id}`);
    }
  }, []);

  const calibrateDevice = useCallback(async (id: string) => {
    const nowStr = 'Calibrated Just Now';
    setIotDevices((prev) =>
      prev.map((d) => (d.id === id ? { ...d, lastTelemetryTime: nowStr } : d))
    );

    try {
      await updateDoc(doc(db, 'iotDevices', id), sanitizeForFirestore({
        lastTelemetryTime: nowStr,
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `iotDevices/${id}`);
    }
  }, []);

  return {
    currentUser,
    authReady,
    firestoreConnected,
    isSeeded,
    buildings,
    flats,
    complaints,
    visitorLogs,
    alerts,
    invoices,
    amenities,
    iotDevices,
    setVisitorLogs,
    setComplaints,
    setAlerts,
    setInvoices,
    setAmenities,
    setIotDevices,
    addComplaint,
    addAmenityBooking,
    addVisitorPass,
    addSecurityAlert,
    resolveAlert,
    payInvoice,
    calibrateDevice,
  };
}
