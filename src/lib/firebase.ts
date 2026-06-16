import { initializeApp } from 'firebase/app';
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
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  getDocs, 
  query, 
  where,
  deleteDoc
} from 'firebase/firestore';

// Credentials derived directly from /firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyD92Nnh0oXPQYGfm0pQkpqfTazQ0F6YOCw",
  authDomain: "skillforge-34f43.firebaseapp.com",
  projectId: "skillforge-34f43",
  storageBucket: "skillforge-34f43.firebasestorage.app",
  messagingSenderId: "295547630389",
  appId: "1:295547630389:web:1051aa40f00b0f87a6927c",
  measurementId: "G-VDZNYGGJHS"
};

// Initialize Google Firebase & services
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

const provider = new GoogleAuthProvider();
provider.setCustomParameters({
  prompt: 'select_account'
});

// Auth operations
export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    
    // Provision / update base user document
    const userRef = doc(db, 'users', user.uid);
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      lastLogin: new Date().toISOString()
    }, { merge: true });
    
    return user;
  } catch (error) {
    console.error('Firebase Auth Login Error:', error);
    throw error;
  }
};

export const logoutUser = async () => {
  await signOut(auth);
};

// Database synchronizers helper
export const saveUserProgressFirestore = async (
  userId: string, 
  skillNodes: any[], 
  xpEarned: number
) => {
  try {
    const docRef = doc(db, 'user_progress', userId);
    await setDoc(docRef, {
      skillNodes,
      xpEarned,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.error('Firestore saveUserProgress error:', error);
  }
};

export const getUserProgressFirestore = async (userId: string) => {
  try {
    const docRef = doc(db, 'user_progress', userId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data();
    }
  } catch (error) {
    console.error('Firestore getUserProgress error:', error);
  }
  return null;
};

// Forged/Crafted items sync
export const saveCraftedItemFirestore = async (userId: string, item: any) => {
  try {
    const docRef = doc(db, 'crafted_items', `${userId}_${item.id}`);
    await setDoc(docRef, {
      ...item,
      userId,
      createdAt: new Date().toISOString()
    });
  } catch (error) {
    console.error('Firestore saveCraftedItem error:', error);
  }
};

export const getCraftedItemsFirestore = async (userId: string) => {
  try {
    const q = query(collection(db, 'crafted_items'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    const items: any[] = [];
    querySnapshot.forEach((doc) => {
      items.push(doc.data());
    });
    return items;
  } catch (error) {
    console.error('Firestore getCraftedItems error:', error);
  }
  return [];
};

export const deleteCraftedItemFirestore = async (userId: string, itemId: string) => {
  try {
    const docRef = doc(db, 'crafted_items', `${userId}_${itemId}`);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Firestore deleteCraftedItem error:', error);
  }
};
