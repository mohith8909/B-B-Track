import { create } from 'zustand';
import { 
  collection, 
  onSnapshot, 
  updateDoc, 
  doc, 
  query, 
  where,
  orderBy,
  limit,
  setDoc,
  serverTimestamp
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage, handleFirestoreError, OperationType } from '../lib/firebase';

export const useDeliverableStore = create((set, get) => ({
  deliverables: [],
  activities: [],
  isLoading: true,
  
  init: () => {
    const qDeliverables = query(collection(db, 'deliverables'), where('deleted', '==', false));
    const qActivities = query(collection(db, 'activities'), orderBy('timestamp', 'desc'), limit(50));
    
    const unsubDeliverables = onSnapshot(qDeliverables, 
      (snapshot) => {
        const deliverables = snapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id
        }));
        set({ deliverables });
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'deliverables')
    );
    
    const unsubActivities = onSnapshot(qActivities, 
      (snapshot) => {
        const activities = snapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id
        }));
        set({ activities });
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'activities')
    );

    set({ isLoading: false });
    return () => {
      unsubDeliverables();
      unsubActivities();
    };
  },
  
  addDeliverable: async (deliverable, actorId) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newDeliverable = {
      ...deliverable,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      deleted: false,
    };

    const activityId = Math.random().toString(36).substr(2, 9);
    const activity = {
      id: activityId,
      type: 'create',
      deliverableId: id,
      campaignId: deliverable.campaignId,
      actorId: actorId || 'System',
      timestamp: serverTimestamp(),
      content: `Deliverable "${deliverable.title}" created.`
    };

    try {
      await setDoc(doc(db, 'deliverables', id), newDeliverable);
      await setDoc(doc(db, 'activities', activityId), activity);
      return newDeliverable;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `deliverables/${id}`);
    }
  },
  
  updateDeliverable: async (id, updates, actorId) => {
    const existing = get().deliverables.find(d => d.id === id);
    if (!existing) return;

    try {
      const deliverableRef = doc(db, 'deliverables', id);
      await updateDoc(deliverableRef, {
        ...updates,
        updatedAt: new Date().toISOString()
      });

      if (updates.status && updates.status !== existing.status) {
        const activityId = Math.random().toString(36).substr(2, 9);
        await setDoc(doc(db, 'activities', activityId), {
          id: activityId,
          type: 'status_change',
          from: existing.status,
          to: updates.status,
          actorId: actorId || 'System',
          deliverableId: id,
          campaignId: existing.campaignId,
          timestamp: serverTimestamp(),
          content: `Status of "${existing.title}" updated to ${updates.status.replace('_', ' ')}`
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `deliverables/${id}`);
    }
  },
  
  deleteDeliverable: async (id, actorId) => {
    const deliverable = get().deliverables.find(d => d.id === id);
    if (!deliverable) return;

    try {
      const deliverableRef = doc(db, 'deliverables', id);
      await updateDoc(deliverableRef, {
        deleted: true,
        deletedAt: new Date().toISOString()
      });

      const activityId = Math.random().toString(36).substr(2, 9);
      await setDoc(doc(db, 'activities', activityId), {
        id: activityId,
        type: 'delete',
        deliverableId: id,
        campaignId: deliverable.campaignId,
        actorId: actorId || 'System',
        timestamp: serverTimestamp(),
        content: `Deliverable "${deliverable.title}" removed.`
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `deliverables/${id}`);
    }
  },

  addComment: async (deliverableId, comment, actorId) => {
    const activityId = Math.random().toString(36).substr(2, 9);
    const activity = {
      id: activityId,
      type: 'comment',
      deliverableId,
      content: comment,
      actorId: actorId || 'System',
      timestamp: serverTimestamp()
    };
    
    try {
      await setDoc(doc(db, 'activities', activityId), activity);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `activities/${activityId}`);
    }
  },

  uploadAsset: async (file, path) => {
    try {
      const storageRef = ref(storage, path);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      return url;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `storage/${path}`);
    }
  },

  removeAssetFile: async (path) => {
    try {
      const storageRef = ref(storage, path);
      await deleteObject(storageRef);
    } catch (error) {
      console.error('Storage removal failed:', error);
      // We don't necessarily want to block if deletion fails
    }
  }
}));
