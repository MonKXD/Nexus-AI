import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getDatabase, 
  ref as rtdbRef, 
  set as rtdbSet, 
  onValue as rtdbOnValue, 
  push as rtdbPush, 
  update as rtdbUpdate, 
  remove as rtdbRemove,
  Database as FirebaseRealtimeDatabase
} from 'firebase/database';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  orderBy,
  getDocFromServer,
  writeBatch
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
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

// 1. Firebase App & Services Initialization
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// CRITICAL: Initialize Firestore with firestoreDatabaseId from config if provided
const firestoreDbId = (firebaseConfig as any).firestoreDatabaseId;
export const db = firestoreDbId ? getFirestore(app, firestoreDbId) : getFirestore(app);
export const auth = getAuth(app);

// 1b. Firebase Realtime Database (RTDB) Initialization
export const SENSOR_RTDB_URL = 'https://test123-b1f7d-default-rtdb.firebaseio.com';
export const ESP32_DEVICE_PATH = 'devices/ESP32-001';

export const rtdbUrl = (firebaseConfig as any).databaseURL || SENSOR_RTDB_URL;
let rtdbInstance: FirebaseRealtimeDatabase | null = null;
try {
  rtdbInstance = getDatabase(app, rtdbUrl);
} catch (e) {
  console.warn('Realtime Database fallback init:', e);
  try {
    rtdbInstance = getDatabase(app, SENSOR_RTDB_URL);
  } catch {
    try {
      rtdbInstance = getDatabase(app);
    } catch {
      // Graceful fallback if RTDB is pending creation in console
    }
  }
}
export const rtdb = rtdbInstance;
export const sensorRtdb = rtdbInstance;
export { rtdbRef, rtdbSet, rtdbOnValue, rtdbPush, rtdbUpdate, rtdbRemove };

// 2. Strict Error Handling
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  return errInfo;
}

/**
 * Strips out `undefined` fields recursively so Firestore setDoc/updateDoc
 * never throws "Unsupported field value: undefined".
 */
export function sanitizeForFirestore<T>(data: T): T {
  if (data === null || data === undefined) {
    return null as any;
  }
  if (Array.isArray(data)) {
    return data.map((item) => sanitizeForFirestore(item)) as any;
  }
  if (typeof data === 'object' && !(data instanceof Date)) {
    const cleaned: Record<string, any> = {};
    for (const [key, value] of Object.entries(data as Record<string, any>)) {
      if (value !== undefined) {
        cleaned[key] = sanitizeForFirestore(value);
      }
    }
    return cleaned as T;
  }
  return data;
}

// 3. Test Connection
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore is offline. Check configuration or network.');
      return false;
    }
    // Expected to fail with missing doc or permission, but proves network handshake worked
    return true;
  }
}

// 4. Initial Seed Function (Seeds sample community data if collections are empty)
export async function seedFirestoreIfEmpty(): Promise<boolean> {
  try {
    const buildingsSnapshot = await getDocs(collection(db, 'buildings'));
    if (!buildingsSnapshot.empty) {
      return false; // Already populated
    }

    console.log('Seeding initial community dataset to Firestore...');
    const batch = writeBatch(db);

    INITIAL_BUILDINGS.forEach((b) => {
      batch.set(doc(db, 'buildings', b.id), sanitizeForFirestore(b));
    });

    INITIAL_FLATS.forEach((f) => {
      batch.set(doc(db, 'flats', f.id), sanitizeForFirestore(f));
    });

    INITIAL_COMPLAINTS.forEach((c) => {
      batch.set(doc(db, 'complaints', c.id), sanitizeForFirestore(c));
    });

    INITIAL_VISITOR_LOGS.forEach((v) => {
      batch.set(doc(db, 'visitors', v.id), sanitizeForFirestore(v));
    });

    INITIAL_SECURITY_ALERTS.forEach((a) => {
      batch.set(doc(db, 'securityAlerts', a.id), sanitizeForFirestore(a));
    });

    INITIAL_INVOICES.forEach((inv) => {
      batch.set(doc(db, 'invoices', inv.id), sanitizeForFirestore(inv));
    });

    INITIAL_AMENITIES.forEach((ab) => {
      batch.set(doc(db, 'amenityBookings', ab.id), sanitizeForFirestore(ab));
    });

    INITIAL_IOT_DEVICES.forEach((d) => {
      batch.set(doc(db, 'iotDevices', d.id), sanitizeForFirestore(d));
    });

    await batch.commit();
    console.log('Firestore seed completed successfully.');
    return true;
  } catch (err) {
    console.warn('Seeding skipped or permission denied:', err);
    return false;
  }
}

// 5. Authentication Helpers
export async function loginWithGoogle(): Promise<User | null> {
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error) {
    console.error('Google Sign-In Error:', error);
    throw error;
  }
}

export async function logoutUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Sign-Out Error:', error);
  }
}
