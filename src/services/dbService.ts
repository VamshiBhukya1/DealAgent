import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  collection, 
  getDocs,
  addDoc
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

// Compliance with the error handling specification from class/Skill documentation
enum OperationType {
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

function handleFirestoreError(error: any, operationType: OperationType, path: string | null) {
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
  throw new Error(JSON.stringify(errInfo));
}

// Interfaces representation matching firebase-blueprint.json
export interface TrackedProduct {
  id?: string;
  productId: string;
  productName: string;
  currentPrice: number;
  targetPrice: number;
  trackingStatus: 'active' | 'reached' | 'disabled';
  image: string;
  brand: string;
  category: string;
  createdAt: string;
}

export interface UserPreferences {
  budgetPreference: number | null;
  favoriteBrands: string[];
  searchHistory: string[];
}

const LOCAL_STORAGE_ALERTS_KEY = 'global_alerts_dealagent';
const LOCAL_STORAGE_PREFS_KEY = 'global_prefs_dealagent';

// -------------------------------------------------------------------------
// PRICE TRACKING & PRICE DROP ALERTS
// -------------------------------------------------------------------------

export async function trackProductPrice(
  pId: string,
  name: string,
  curPrice: number,
  tgtPrice: number,
  brand: string,
  cat: string,
  imageStr: string
): Promise<void> {
  const currentUser = auth.currentUser;
  
  const newItem: TrackedProduct = {
    productId: pId,
    productName: name,
    currentPrice: curPrice,
    targetPrice: tgtPrice,
    trackingStatus: curPrice <= tgtPrice ? 'reached' : 'active',
    brand: brand || 'Generic',
    category: cat || 'Electronics',
    image: imageStr || '',
    createdAt: new Date().toISOString()
  };

  // Sync to local storage for robust fallback and offline users
  const localSaved = localStorage.getItem(LOCAL_STORAGE_ALERTS_KEY);
  const currentLocal: TrackedProduct[] = localSaved ? JSON.parse(localSaved) : [];
  // Ensure we don't duplicate on same product
  const filteredLocal = currentLocal.filter(item => item.productId !== pId);
  filteredLocal.push({ ...newItem, id: pId });
  localStorage.setItem(LOCAL_STORAGE_ALERTS_KEY, JSON.stringify(filteredLocal));

  if (!currentUser) return;

  const path = `users/${currentUser.uid}/tracked_products/${pId}`;
  try {
    await setDoc(doc(db, 'users', currentUser.uid, 'tracked_products', pId), newItem);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function getTrackedProducts(): Promise<TrackedProduct[]> {
  const currentUser = auth.currentUser;
  
  // Default to local storage fallback for offline/guest seamlessness
  const localSaved = localStorage.getItem(LOCAL_STORAGE_ALERTS_KEY);
  let products: TrackedProduct[] = localSaved ? JSON.parse(localSaved) : [];

  if (!currentUser) {
    return products;
  }

  const path = `users/${currentUser.uid}/tracked_products`;
  try {
    const snap = await getDocs(collection(db, 'users', currentUser.uid, 'tracked_products'));
    const firestoreTracked: TrackedProduct[] = [];
    snap.forEach((d) => {
      firestoreTracked.push({
        id: d.id,
        ...d.data()
      } as TrackedProduct);
    });

    // Merge or keep Firestore as source of truth
    if (firestoreTracked.length > 0) {
      products = firestoreTracked;
      localStorage.setItem(LOCAL_STORAGE_ALERTS_KEY, JSON.stringify(products));
    }
    return products;
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.GET, path);
    } catch {
      // Return local fallback on security rule issue
    }
    return products;
  }
}

export async function deleteTrackedProduct(pId: string): Promise<void> {
  const currentUser = auth.currentUser;

  const localSaved = localStorage.getItem(LOCAL_STORAGE_ALERTS_KEY);
  if (localSaved) {
    const currentLocal: TrackedProduct[] = JSON.parse(localSaved);
    const updated = currentLocal.filter(item => item.id !== pId && item.productId !== pId);
    localStorage.setItem(LOCAL_STORAGE_ALERTS_KEY, JSON.stringify(updated));
  }

  if (!currentUser) return;

  const path = `users/${currentUser.uid}/tracked_products/${pId}`;
  try {
    await deleteDoc(doc(db, 'users', currentUser.uid, 'tracked_products', pId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// -------------------------------------------------------------------------
// USER PREFERENCE MEMORY
// -------------------------------------------------------------------------

export async function saveUserPreferences(
  budget: number | null,
  brands: string[]
): Promise<void> {
  const currentUser = auth.currentUser;

  const currentPrefs = {
    budgetPreference: budget,
    favoriteBrands: brands,
  };

  localStorage.setItem(LOCAL_STORAGE_PREFS_KEY, JSON.stringify(currentPrefs));

  if (!currentUser) return;

  const path = `users/${currentUser.uid}`;
  try {
    await updateDoc(doc(db, 'users', currentUser.uid), {
      budgetPreference: budget,
      favoriteBrands: brands
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveSearchHistory(term: string): Promise<void> {
  if (!term.trim()) return;
  const currentUser = auth.currentUser;

  // Local storage history
  const savedHist = localStorage.getItem('global_search_history_dealagent');
  let currentHist: string[] = savedHist ? JSON.parse(savedHist) : [];
  currentHist = [term, ...currentHist.filter(h => h !== term)].slice(0, 15);
  localStorage.setItem('global_search_history_dealagent', JSON.stringify(currentHist));

  if (!currentUser) return;

  const path = `users/${currentUser.uid}`;
  try {
    // Append to search history array on Firestore
    const docRef = doc(db, 'users', currentUser.uid);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data();
      let history: string[] = data.searchHistory || [];
      history = [term, ...history.filter(h => h !== term)].slice(0, 15);
      await updateDoc(docRef, { searchHistory: history });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function getUserPreferences(): Promise<UserPreferences> {
  const currentUser = auth.currentUser;

  // Load from local storage
  const savedPrefs = localStorage.getItem(LOCAL_STORAGE_PREFS_KEY);
  const localPrefs = savedPrefs ? JSON.parse(savedPrefs) : { budgetPreference: null, favoriteBrands: [] };

  const savedHist = localStorage.getItem('global_search_history_dealagent');
  const localHist = savedHist ? JSON.parse(savedHist) : [];

  const finalPrefs: UserPreferences = {
    budgetPreference: localPrefs.budgetPreference,
    favoriteBrands: localPrefs.favoriteBrands,
    searchHistory: localHist
  };

  if (!currentUser) {
    return finalPrefs;
  }

  const path = `users/${currentUser.uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', currentUser.uid));
    if (snap.exists()) {
      const data = snap.data();
      finalPrefs.budgetPreference = data.budgetPreference !== undefined ? data.budgetPreference : localPrefs.budgetPreference;
      finalPrefs.favoriteBrands = data.favoriteBrands || localPrefs.favoriteBrands;
      finalPrefs.searchHistory = data.searchHistory || localHist;

      // Sync local representation
      localStorage.setItem(LOCAL_STORAGE_PREFS_KEY, JSON.stringify({
        budgetPreference: finalPrefs.budgetPreference,
        favoriteBrands: finalPrefs.favoriteBrands
      }));
      localStorage.setItem('global_search_history_dealagent', JSON.stringify(finalPrefs.searchHistory));
    }
    return finalPrefs;
  } catch (err) {
    try {
      handleFirestoreError(err, OperationType.GET, path);
    } catch {
      // graceful fallback
    }
    return finalPrefs;
  }
}
