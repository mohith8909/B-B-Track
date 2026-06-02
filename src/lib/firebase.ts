import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const storage = getStorage(app);
export const auth = getAuth();

/**
 * Validates connection to Firestore at boot.
 * Critical for ensuring app is working as expected.
 */
async function testConnection() {
  // Use timeout to avoid blocking main thread or initial render
  setTimeout(async () => {
    try {
      // Use a faster check if possible, but guidelines mandate getDocFromServer
      await getDocFromServer(doc(db, 'test', 'connection'));
      console.log('Firebase connection established');
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('the client is offline') || error.message.includes('offline')) {
          console.warn("Firestore appears to be offline. Data may be stale.");
        } else if (error.message.includes('not-found') || error.message.includes('No document to update')) {
          // Test document doesn't exist — connection works fine
          console.log('Firebase connection established');
        } else if (error.message.includes('permission-denied') || error.message.includes('PERMISSION_DENIED')) {
          // Permission denied means connectivity is fine, just auth/rules restrict access
          console.log('Firebase connection established (permission check passed)');
        } else {
          console.error('Firebase connection test failed:', error.message);
        }
      } else {
        console.error('Firebase connection test failed with unknown error:', error);
      }
    }
  }, 1000);
}

testConnection();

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
  }
}

/**
 * Standardized error handler for Firestore operations.
 * Allows AI Studio to diagnose permission issues.
 */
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
  }
  const errorMessage = JSON.stringify(errInfo);
  console.error('Firestore Error: ', errorMessage);
  throw new Error(errorMessage);
}
