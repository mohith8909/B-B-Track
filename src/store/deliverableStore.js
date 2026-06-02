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
    const id = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    const newDeliverable = {
      ...deliverable,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      deleted: false,
    };

    const activityId = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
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
        const activityId = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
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

      const activityId = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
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
    const activityId = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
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
      let fileToUpload = file;
      
      // Auto-compress image on the client side if it is an image to solve upload delay
      if (file && file.type && file.type.startsWith('image/') && file.type !== 'image/svg+xml' && file.type !== 'image/gif') {
        try {
          fileToUpload = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (event) => {
              const img = new Image();
              img.onload = () => {
                const maxWidth = 1200;
                const maxHeight = 1200;
                let width = img.width;
                let height = img.height;

                if (width > height) {
                  if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                  }
                } else {
                  if (height > maxHeight) {
                    width = Math.round((width * maxHeight) / height);
                    height = maxHeight;
                  }
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                canvas.toBlob((blob) => {
                  if (blob) {
                    const compressed = new File([blob], file.name, {
                      type: file.type || 'image/jpeg',
                      lastModified: Date.now()
                    });
                    resolve(compressed);
                  } else {
                    resolve(file);
                  }
                }, file.type || 'image/jpeg', 0.75); // 0.75 quality is perfect balance for crisp visuals & tiny footprint
              };
              img.onerror = () => resolve(file);
              img.src = event.target.result;
            };
            reader.onerror = () => resolve(file);
            reader.readAsDataURL(file);
          });
        } catch (compressErr) {
          console.warn('Compression failed, falling back to original upload:', compressErr);
          fileToUpload = file; // fallback if anything goes wrong
        }
      }

      const storageRef = ref(storage, path);
      const snapshot = await uploadBytes(storageRef, fileToUpload);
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
