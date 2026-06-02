import { create } from 'zustand';
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  doc, 
  query, 
  where,
  setDoc,
  serverTimestamp,
  orderBy,
  limit
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export const useCampaignStore = create((set, get) => ({
  campaigns: [],
  isLoading: true,
  
  init: () => {
    const q = query(
      collection(db, 'campaigns'), 
      orderBy('createdAt', 'desc')
    );
    
    return onSnapshot(q, 
      (snapshot) => {
        const campaigns = snapshot.docs
          .map(doc => ({
            ...doc.data(),
            id: doc.id
          }))
          .filter(c => !c.deleted);
        set({ campaigns, isLoading: false });
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'campaigns');
      }
    );
  },
  
  addCampaign: async (campaign, actorId) => {
    const campaignId = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    const now = new Date().toISOString();
    const newCampaign = {
      ...campaign,
      id: campaignId,
      status: campaign.status || 'active',
      createdAt: now,
      updatedAt: now,
      deleted: false,
      spent: campaign.spent || 0
    };

    try {
      await setDoc(doc(db, 'campaigns', campaignId), newCampaign);
      
      // Log activity
      const activityId = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
      await setDoc(doc(db, 'activities', activityId), {
        id: activityId,
        type: 'create',
        campaignId: campaignId,
        actorId: actorId || 'System',
        timestamp: serverTimestamp(),
        content: `Campaign "${campaign.name}" initialized.`
      });

      return newCampaign;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `campaigns/${campaignId}`);
    }
  },
  
  updateCampaign: async (id, updates, actorId) => {
    try {
      const campaignRef = doc(db, 'campaigns', id);
      const now = new Date().toISOString();
      await updateDoc(campaignRef, {
        ...updates,
        updatedAt: now
      });

      if (updates.status) {
        const activityId = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
        await setDoc(doc(db, 'activities', activityId), {
          id: activityId,
          type: 'status_change',
          campaignId: id,
          actorId: actorId || 'System',
          timestamp: serverTimestamp(),
          content: `Campaign status updated to ${updates.status.replace('_', ' ')}`
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `campaigns/${id}`);
    }
  },
  
  deleteCampaign: async (id, actorId) => {
    const campaign = get().campaigns.find(c => c.id === id);
    if (!campaign) return;

    try {
      const campaignRef = doc(db, 'campaigns', id);
      await updateDoc(campaignRef, {
        deleted: true,
        deletedAt: new Date().toISOString()
      });

      const activityId = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
      await setDoc(doc(db, 'activities', activityId), {
        id: activityId,
        type: 'delete',
        campaignId: id,
        actorId: actorId || 'System',
        timestamp: serverTimestamp(),
        content: `Campaign "${campaign.name}" archived.`
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `campaigns/${id}`);
    }
  },
  
  duplicateCampaign: async (id, actorId) => {
    const original = get().campaigns.find(c => c.id === id);
    if (original) {
      const newId = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
      const copy = {
        ...original,
        id: newId,
        name: `${original.name} (Copy)`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        deleted: false
      };
      
      try {
        await setDoc(doc(db, 'campaigns', newId), copy);
        
        const activityId = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
        await setDoc(doc(db, 'activities', activityId), {
          id: activityId,
          type: 'create',
          campaignId: newId,
          actorId: actorId || 'System',
          timestamp: serverTimestamp(),
          content: `Campaign "${copy.name}" created (duplicated from ${original.name}).`
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `campaigns/${newId}`);
      }
    }
  }
}));
