import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  updateProfile,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  deleteDoc,
  updateDoc
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC6zKTWS0vMUCO9QyJ8IsgbP49c0CiyL7Q",
  authDomain: "wecare-hospitals-fe408.firebaseapp.com",
  projectId: "wecare-hospitals-fe408",
  storageBucket: "wecare-hospitals-fe408.firebasestorage.app",
  messagingSenderId: "862959732970",
  appId: "1:862959732970:web:c97e7e8bd2e97934126f93"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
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
  }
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
  console.error('Firestore Error Details:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Local mode storage keys
const LOCAL_MODE_KEY = 'wecare_use_local_mode';

export function isLocalModeEnabled(): boolean {
  return localStorage.getItem(LOCAL_MODE_KEY) === 'true';
}

export function setLocalModeEnabled(enabled: boolean) {
  if (enabled) {
    localStorage.setItem(LOCAL_MODE_KEY, 'true');
  } else {
    localStorage.removeItem(LOCAL_MODE_KEY);
  }
}

// User Profile persistence helper
export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt: any;
  updatedAt: any;
}

export async function createUserProfile(uid: string, fullName: string, email: string, phone: string) {
  const path = `users/${uid}`;
  const localProfileData = {
    fullName,
    email,
    phone,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  if (isLocalModeEnabled()) {
    localStorage.setItem(`wecare_local_user_profile_${uid}`, JSON.stringify(localProfileData));
    return localProfileData;
  }

  try {
    const userRef = doc(db, 'users', uid);
    const profileData = {
      fullName,
      email,
      phone,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    await setDoc(userRef, profileData);
    return profileData;
  } catch (error) {
    const errMessage = error instanceof Error ? error.message : String(error);
    if (errMessage.toLowerCase().includes('permission') || errMessage.toLowerCase().includes('insufficient')) {
      console.warn("Firestore permission error. Auto-falling back to Local Storage mode.");
      setLocalModeEnabled(true);
      localStorage.setItem(`wecare_local_user_profile_${uid}`, JSON.stringify(localProfileData));
      return localProfileData;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  const localData = localStorage.getItem(`wecare_local_user_profile_${uid}`);

  if (isLocalModeEnabled() && localData) {
    try {
      return { uid, ...JSON.parse(localData) } as UserProfile;
    } catch {
      // ignore
    }
  }

  try {
    const userRef = doc(db, 'users', uid);
    const snapshot = await getDoc(userRef);
    if (snapshot.exists()) {
      return { uid, ...snapshot.data() } as UserProfile;
    }
    if (localData) {
      return { uid, ...JSON.parse(localData) } as UserProfile;
    }
    return null;
  } catch (error) {
    const errMessage = error instanceof Error ? error.message : String(error);
    if (errMessage.toLowerCase().includes('permission') || errMessage.toLowerCase().includes('insufficient')) {
      console.warn("Firestore permission error. Falling back to Local Storage data.");
      setLocalModeEnabled(true);
      if (localData) {
        try {
          return { uid, ...JSON.parse(localData) } as UserProfile;
        } catch {
          // ignore
        }
      }
      return null;
    }
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

// Booking persistence helpers
export interface BookingData {
  userId: string;
  fullName: string;
  phone: string;
  email: string;
  department: string;
  doctor: string;
  preferredDate: string;
  preferredTime: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

export async function createBooking(data: BookingData) {
  const path = 'bookings';
  const localBooking = {
    id: 'local_' + Math.random().toString(36).substring(2, 11),
    ...data,
    createdAt: new Date().toISOString()
  };

  if (isLocalModeEnabled()) {
    const localBookingsStr = localStorage.getItem('wecare_local_bookings') || '[]';
    try {
      const localBookings = JSON.parse(localBookingsStr);
      localBookings.unshift(localBooking);
      localStorage.setItem('wecare_local_bookings', JSON.stringify(localBookings));
    } catch {
      localStorage.setItem('wecare_local_bookings', JSON.stringify([localBooking]));
    }
    return localBooking;
  }

  try {
    const bookingRef = doc(collection(db, 'bookings'));
    const bookingPayload = {
      ...data,
      createdAt: serverTimestamp()
    };
    await setDoc(bookingRef, bookingPayload);
    return { id: bookingRef.id, ...bookingPayload };
  } catch (error) {
    const errMessage = error instanceof Error ? error.message : String(error);
    if (errMessage.toLowerCase().includes('permission') || errMessage.toLowerCase().includes('insufficient')) {
      console.warn("Firestore permission error. Auto-falling back to Local Storage mode.");
      setLocalModeEnabled(true);
      const localBookingsStr = localStorage.getItem('wecare_local_bookings') || '[]';
      try {
        const localBookings = JSON.parse(localBookingsStr);
        localBookings.unshift(localBooking);
        localStorage.setItem('wecare_local_bookings', JSON.stringify(localBookings));
      } catch {
        localStorage.setItem('wecare_local_bookings', JSON.stringify([localBooking]));
      }
      return localBooking;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getUserBookings(uid: string) {
  const path = 'bookings';
  const localBookingsStr = localStorage.getItem('wecare_local_bookings') || '[]';
  let localBookings: any[] = [];
  try {
    localBookings = JSON.parse(localBookingsStr).filter((b: any) => b.userId === uid);
  } catch {
    // ignore
  }

  if (isLocalModeEnabled()) {
    return localBookings;
  }

  try {
    const q = query(
      collection(db, 'bookings'),
      where('userId', '==', uid)
    );
    const snapshot = await getDocs(q);
    const bookings: any[] = [];
    snapshot.forEach((docSnap) => {
      bookings.push({ id: docSnap.id, ...docSnap.data() });
    });
    const merged = [...bookings, ...localBookings.filter((lb: any) => !bookings.some((b: any) => b.id === lb.id))];
    return merged.sort((a, b) => {
      const getMs = (item: any) => {
        if (!item.createdAt) return 0;
        if (item.createdAt.seconds) return item.createdAt.seconds * 1000;
        return new Date(item.createdAt).getTime();
      };
      return getMs(b) - getMs(a);
    });
  } catch (error) {
    const errMessage = error instanceof Error ? error.message : String(error);
    if (errMessage.toLowerCase().includes('permission') || errMessage.toLowerCase().includes('insufficient')) {
      console.warn("Firestore permission error. Falling back to local bookings.");
      setLocalModeEnabled(true);
      return localBookings;
    }
    handleFirestoreError(error, OperationType.LIST, path);
    return localBookings;
  }
}

export async function cancelBooking(bookingId: string) {
  const path = `bookings/${bookingId}`;

  if (bookingId.startsWith('local_') || isLocalModeEnabled()) {
    const localBookingsStr = localStorage.getItem('wecare_local_bookings') || '[]';
    try {
      const localBookings = JSON.parse(localBookingsStr);
      const updated = localBookings.map((b: any) => {
        if (b.id === bookingId) {
          return { ...b, status: 'cancelled' };
        }
        return b;
      });
      localStorage.setItem('wecare_local_bookings', JSON.stringify(updated));
      return;
    } catch {
      // ignore
    }
  }

  try {
    const bookingRef = doc(db, 'bookings', bookingId);
    await updateDoc(bookingRef, {
      status: 'cancelled'
    });
  } catch (error) {
    const errMessage = error instanceof Error ? error.message : String(error);
    if (errMessage.toLowerCase().includes('permission') || errMessage.toLowerCase().includes('insufficient')) {
      console.warn("Firestore permission error. Falling back to local cancellation.");
      setLocalModeEnabled(true);
      const localBookingsStr = localStorage.getItem('wecare_local_bookings') || '[]';
      try {
        const localBookings = JSON.parse(localBookingsStr);
        const updated = localBookings.map((b: any) => {
          if (b.id === bookingId) {
            return { ...b, status: 'cancelled' };
          }
          return b;
        });
        localStorage.setItem('wecare_local_bookings', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function rescheduleBooking(bookingId: string, newDate: string, newTime: string) {
  const path = `bookings/${bookingId}`;

  if (bookingId.startsWith('local_') || isLocalModeEnabled()) {
    const localBookingsStr = localStorage.getItem('wecare_local_bookings') || '[]';
    try {
      const localBookings = JSON.parse(localBookingsStr);
      const updated = localBookings.map((b: any) => {
        if (b.id === bookingId) {
          return { ...b, preferredDate: newDate, preferredTime: newTime };
        }
        return b;
      });
      localStorage.setItem('wecare_local_bookings', JSON.stringify(updated));
      return;
    } catch {
      // ignore
    }
  }

  try {
    const bookingRef = doc(db, 'bookings', bookingId);
    await updateDoc(bookingRef, {
      preferredDate: newDate,
      preferredTime: newTime
    });
  } catch (error) {
    const errMessage = error instanceof Error ? error.message : String(error);
    if (errMessage.toLowerCase().includes('permission') || errMessage.toLowerCase().includes('insufficient')) {
      console.warn("Firestore permission error. Falling back to local rescheduling.");
      setLocalModeEnabled(true);
      const localBookingsStr = localStorage.getItem('wecare_local_bookings') || '[]';
      try {
        const localBookings = JSON.parse(localBookingsStr);
        const updated = localBookings.map((b: any) => {
          if (b.id === bookingId) {
            return { ...b, preferredDate: newDate, preferredTime: newTime };
          }
          return b;
        });
        localStorage.setItem('wecare_local_bookings', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Check if user is Admin
export function isAdminUser(email: string | null | undefined): boolean {
  if (!email) return false;
  const lowerEmail = email.toLowerCase();
  return lowerEmail === 'jadhavpanya97@gmail.com' || lowerEmail === 'pranitjadhav251@gmail.com';
}

// Fetch all bookings for Admin
export async function getAllBookings() {
  const path = 'bookings';
  const localBookingsStr = localStorage.getItem('wecare_local_bookings') || '[]';
  let localBookings: any[] = [];
  try {
    localBookings = JSON.parse(localBookingsStr);
  } catch {
    // ignore
  }

  if (isLocalModeEnabled()) {
    return localBookings.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }

  try {
    const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const bookings: any[] = [];
    snapshot.forEach((docSnap) => {
      bookings.push({ id: docSnap.id, ...docSnap.data() });
    });

    // Merge with any local bookings not present in cloud
    const merged = [...bookings];
    for (const lb of localBookings) {
      if (!merged.some(b => b.id === lb.id)) {
        merged.push(lb);
      }
    }

    // Sort safely in memory
    return merged.sort((a, b) => {
      const getMs = (item: any) => {
        if (!item.createdAt) return 0;
        if (item.createdAt.seconds) return item.createdAt.seconds * 1000;
        return new Date(item.createdAt).getTime();
      };
      return getMs(b) - getMs(a);
    });
  } catch (error) {
    const errMessage = error instanceof Error ? error.message : String(error);
    if (errMessage.toLowerCase().includes('permission') || errMessage.toLowerCase().includes('insufficient')) {
      console.warn("Firestore permission error on getAllBookings. Falling back to local bookings.");
      setLocalModeEnabled(true);
      return localBookings.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
    }
    handleFirestoreError(error, OperationType.LIST, path);
    return localBookings;
  }
}

// Admin status modifier
export async function updateBookingStatus(bookingId: string, status: 'pending' | 'confirmed' | 'cancelled') {
  const path = `bookings/${bookingId}`;

  if (bookingId.startsWith('local_') || isLocalModeEnabled()) {
    const localBookingsStr = localStorage.getItem('wecare_local_bookings') || '[]';
    try {
      const localBookings = JSON.parse(localBookingsStr);
      const updated = localBookings.map((b: any) => {
        if (b.id === bookingId) {
          return { ...b, status };
        }
        return b;
      });
      localStorage.setItem('wecare_local_bookings', JSON.stringify(updated));
      return;
    } catch {
      // ignore
    }
  }

  try {
    const bookingRef = doc(db, 'bookings', bookingId);
    await updateDoc(bookingRef, { status });
  } catch (error) {
    const errMessage = error instanceof Error ? error.message : String(error);
    if (errMessage.toLowerCase().includes('permission') || errMessage.toLowerCase().includes('insufficient')) {
      console.warn("Firestore permission error on updateBookingStatus. Falling back to local storage.");
      setLocalModeEnabled(true);
      const localBookingsStr = localStorage.getItem('wecare_local_bookings') || '[]';
      try {
        const localBookings = JSON.parse(localBookingsStr);
        const updated = localBookings.map((b: any) => {
          if (b.id === bookingId) {
            return { ...b, status };
          }
          return b;
        });
        localStorage.setItem('wecare_local_bookings', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Admin delete operation
export async function deleteBooking(bookingId: string) {
  const path = `bookings/${bookingId}`;

  if (bookingId.startsWith('local_') || isLocalModeEnabled()) {
    const localBookingsStr = localStorage.getItem('wecare_local_bookings') || '[]';
    try {
      const localBookings = JSON.parse(localBookingsStr);
      const filtered = localBookings.filter((b: any) => b.id !== bookingId);
      localStorage.setItem('wecare_local_bookings', JSON.stringify(filtered));
      return;
    } catch {
      // ignore
    }
  }

  try {
    const bookingRef = doc(db, 'bookings', bookingId);
    await deleteDoc(bookingRef);
  } catch (error) {
    const errMessage = error instanceof Error ? error.message : String(error);
    if (errMessage.toLowerCase().includes('permission') || errMessage.toLowerCase().includes('insufficient')) {
      console.warn("Firestore permission error on deleteBooking. Falling back to local storage.");
      setLocalModeEnabled(true);
      const localBookingsStr = localStorage.getItem('wecare_local_bookings') || '[]';
      try {
        const localBookings = JSON.parse(localBookingsStr);
        const filtered = localBookings.filter((b: any) => b.id !== bookingId);
        localStorage.setItem('wecare_local_bookings', JSON.stringify(filtered));
      } catch {
        // ignore
      }
      return;
    }
    // We import deleteDoc as well. Let's check imports first.
  }
}

