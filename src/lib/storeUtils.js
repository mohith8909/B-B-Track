import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

export const generateId = () => Math.random().toString(36).substr(2, 9);

export const logActivity = async (fields) => {
  const activityId = generateId();
  await setDoc(doc(db, 'activities', activityId), {
    id: activityId,
    timestamp: serverTimestamp(),
    ...fields,
  });
};
