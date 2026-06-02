import { create } from 'zustand';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  sendEmailVerification,
  setPersistence,
  browserLocalPersistence
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, collection, getDocs } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

// Cache for user profile to speed up re-initialization
const USER_CACHE_KEY = 'adtrack_user_cache';

export const useAuthStore = create((set, get) => ({
  user: null,
  users: [],
  isAuthenticated: false,
  isInitialized: false,

  init: () => {
    // Set persistence to local (default, but explicit for clarity)
    setPersistence(auth, browserLocalPersistence).catch(err => console.error("Persistence error:", err));

    // Try to load from cache for immediate UI responsiveness
    const cachedUser = localStorage.getItem(USER_CACHE_KEY);
    if (cachedUser) {
      try {
        const parsed = JSON.parse(cachedUser);
        set({ user: parsed, isAuthenticated: true });
      } catch (e) {
        localStorage.removeItem(USER_CACHE_KEY);
      }
    }

    onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Use cached data first if it matches the current user
          const currentUser = get().user;
          const isSameUser = currentUser && currentUser.id === firebaseUser.uid;
          
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            let userData = { 
              ...userDoc.data(), 
              id: firebaseUser.uid,
              emailVerified: firebaseUser.emailVerified 
            };
            
            // AUTO-MIGRATION for owner: replace MANAGEMENT with Operations Officer
            if (userData.email === 'mohith9363@gmail.com') {
              let needsUpdate = false;
              if (userData.department === 'Management' || userData.department === 'MANAGEMENT') {
                userData.department = 'Operations Officer';
                needsUpdate = true;
              }
              if (userData.role !== 'master_admin') {
                userData.role = 'master_admin';
                needsUpdate = true;
              }
              
              if (needsUpdate) {
                await updateDoc(doc(db, 'users', firebaseUser.uid), {
                  department: userData.department,
                  role: userData.role
                });
              }
            }
            
            // Save to cache
            localStorage.setItem(USER_CACHE_KEY, JSON.stringify(userData));
            
            set({ 
              user: userData,
              isAuthenticated: true,
              isInitialized: true 
            });
          } else {
            // User exists in Auth but not in Firestore - likely just registered
            // We don't clear the state immediately to allow register's setDoc to finish
            if (!isSameUser) {
               set({ user: null, isAuthenticated: false, isInitialized: true });
            } else {
               set({ isInitialized: true });
            }
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
          set({ isInitialized: true }); // Still initialized even if firestore fails
        }
      } else {
        localStorage.removeItem(USER_CACHE_KEY);
        set({ user: null, isAuthenticated: false, isInitialized: true });
      }
    });
  },
  
  register: async (userData) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
      const firebaseUser = userCredential.user;

      await sendEmailVerification(firebaseUser);

      const role = userData.email === 'mohith9363@gmail.com' ? 'admin' : 'member';
      
      const newUser = {
        id: firebaseUser.uid,
        email: userData.email,
        fullName: userData.fullName,
        role,
        department: userData.department || 'Creative',
        createdAt: new Date().toISOString(),
        emailVerified: false,
        initials: userData.fullName.split(' ').map(n => n[0] || '').join('').toUpperCase()
      };

      await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
      
      // Save to cache
      localStorage.setItem(USER_CACHE_KEY, JSON.stringify(newUser));
      
      set({
        user: newUser,
        isAuthenticated: true
      });
      
      return newUser;
    } catch (error) {
      throw error;
    }
  },
  
  login: async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      
      // Fetch fresh profile immediately after login
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (userDoc.exists()) {
        const userData = { 
          ...userDoc.data(), 
          id: firebaseUser.uid,
          emailVerified: firebaseUser.emailVerified
        };
        
        // Save to cache
        localStorage.setItem(USER_CACHE_KEY, JSON.stringify(userData));
        
        set({ user: userData, isAuthenticated: true });
        return true;
      }
      return false;
    } catch (error) {
      throw error;
    }
  },
  
  logout: async () => {
    try {
      localStorage.removeItem(USER_CACHE_KEY);
      await signOut(auth);
      set({ user: null, isAuthenticated: false });
    } catch (error) {
      console.error("Logout error:", error);
      // Forced state clear if signout fails
      set({ user: null, isAuthenticated: false });
      localStorage.removeItem(USER_CACHE_KEY);
    }
  },

  resendVerification: async () => {
    if (!auth.currentUser) {
      throw new Error('No authenticated user found. Please log in again.');
    }
    try {
      await sendEmailVerification(auth.currentUser);
    } catch (error) {
      console.error('Failed to send verification email:', error);
      throw error;
    }
  },

  refreshAuth: async () => {
    if (!auth.currentUser) return;
    try {
      await auth.currentUser.reload();
      const firebaseUser = auth.currentUser;
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (userDoc.exists()) {
        set({ 
          user: { 
            ...userDoc.data(), 
            id: firebaseUser.uid,
            emailVerified: firebaseUser.emailVerified 
          }
        });
      }
    } catch (error) {
      console.error('Failed to refresh auth state:', error);
      throw error;
    }
  },

  getAllUsers: async () => {
    const user = get().user;
    if (!user) return;
    
    // Allow any authenticated user to see the roster for collaboration
    try {
      const querySnapshot = await getDocs(collection(db, 'users'));
      const usersList = querySnapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      }));
      set({ users: usersList });
    } catch (error) {
      console.error("Error fetching all users:", error);
      throw error;
    }
  },
  
  updateProfile: async (updates) => {
    const userId = get().user?.id;
    if (!userId) return;

    try {
      await updateDoc(doc(db, 'users', userId), updates);
      set((state) => ({
        user: { ...state.user, ...updates }
      }));
      // Update in users list too if it's there
      set((state) => ({
        users: state.users.map(u => u.id === userId ? { ...u, ...updates } : u)
      }));
    } catch (error) {
      console.error("Profile update error:", error);
      throw error;
    }
  },

  updateUser: async (targetUserId, updates) => {
    const currentUser = get().user;
    if (!currentUser) return;
    
    const isAdmin = currentUser.role === 'master_admin' || currentUser.role === 'admin' || currentUser.email === 'mohith9363@gmail.com';
    if (!isAdmin) throw new Error("Unauthorized: Only admins can update other users.");

    try {
      await updateDoc(doc(db, 'users', targetUserId), updates);
      set((state) => ({
        users: state.users.map(u => u.id === targetUserId ? { ...u, ...updates } : u)
      }));
      // If updating self, update user state too
      if (currentUser.id === targetUserId) {
        set((state) => ({
          user: { ...state.user, ...updates }
        }));
      }
    } catch (error) {
      console.error("Error updating user:", error);
      throw error;
    }
  }
}));
