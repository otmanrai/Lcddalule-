// Lazy Firestore data layer. This module is imported dynamically by the app so
// the Firestore SDK only downloads when cloud data is actually needed.
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import type { CommunitySuggestion, PhoneModel } from '../data';

type Unsubscribe = () => void;

export async function loadSetting(key: string): Promise<any | null> {
  const snap = await getDoc(doc(db, 'settings', key));
  return snap.exists() ? snap.data() : null;
}

export async function saveSetting(key: string, data: any): Promise<void> {
  await setDoc(doc(db, 'settings', key), data);
}

export async function loadSuggestions(): Promise<CommunitySuggestion[]> {
  const snap = await getDocs(query(collection(db, 'suggestions'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as CommunitySuggestion));
}

export function subscribeSuggestions(
  onData: (suggestions: CommunitySuggestion[]) => void,
  onError: (error: unknown) => void,
): Unsubscribe {
  const q = query(collection(db, 'suggestions'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as CommunitySuggestion))),
    onError,
  );
}

export async function loadModelMetadata(): Promise<Record<string, { imageUrl?: string; batteryImageUrl?: string }>> {
  const snap = await getDocs(collection(db, 'model_metadata'));
  const data: Record<string, { imageUrl?: string; batteryImageUrl?: string }> = {};
  snap.docs.forEach((d) => {
    const meta = d.data();
    data[d.id] = { imageUrl: meta.imageUrl, batteryImageUrl: meta.batteryImageUrl };
  });
  return data;
}

export async function loadAiModels(): Promise<PhoneModel[]> {
  const snap = await getDocs(collection(db, 'ai_models'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as PhoneModel));
}

export async function loadUserVotes(suggestionIds: string[], uid: string): Promise<Record<string, boolean>> {
  const votes: Record<string, boolean> = {};
  await Promise.all(
    suggestionIds.map(async (id) => {
      const snap = await getDoc(doc(db, 'suggestions', id, 'votes', uid));
      if (snap.exists()) votes[id] = snap.data().isLike;
    }),
  );
  return votes;
}

export async function createVisit(data: any): Promise<string> {
  const ref = doc(collection(db, 'visits'));
  await setDoc(ref, { ...data, id: ref.id });
  return ref.id;
}

export async function updateVisit(id: string, data: any): Promise<void> {
  await updateDoc(doc(db, 'visits', id), data);
}

export async function createSuggestion(data: any): Promise<string> {
  const ref = doc(collection(db, 'suggestions'));
  await setDoc(ref, { ...data, id: ref.id });
  return ref.id;
}

export async function removeSuggestion(id: string): Promise<void> {
  await deleteDoc(doc(db, 'suggestions', id));
}

export async function setSuggestionApproved(id: string, approved: boolean): Promise<void> {
  await updateDoc(doc(db, 'suggestions', id), { isApproved: approved });
}

export async function voteForSuggestion(suggestionId: string, isLike: boolean, userId: string): Promise<void> {
  const voteRef = doc(db, 'suggestions', suggestionId, 'votes', userId);
  const suggestionRef = doc(db, 'suggestions', suggestionId);

  await runTransaction(db, async (transaction) => {
    const voteSnap = await transaction.get(voteRef);
    const suggestionSnap = await transaction.get(suggestionRef);
    if (!suggestionSnap.exists()) return;

    const data = suggestionSnap.data();
    let newLikes = data.likesCount || 0;
    let newDislikes = data.dislikesCount || 0;

    if (voteSnap.exists()) {
      const prevIsLike = voteSnap.data().isLike;
      if (prevIsLike === isLike) return;
      if (isLike) {
        newLikes += 1;
        newDislikes = Math.max(0, newDislikes - 1);
      } else {
        newDislikes += 1;
        newLikes = Math.max(0, newLikes - 1);
      }
    } else if (isLike) {
      newLikes += 1;
    } else {
      newDislikes += 1;
    }

    const approved = newLikes > 50 && newLikes > newDislikes;
    transaction.set(voteRef, {
      userId,
      suggestionId,
      isLike,
      createdAt: Date.now(),
    });
    transaction.update(suggestionRef, {
      likesCount: newLikes,
      dislikesCount: newDislikes,
      isApproved: approved || data.isApproved,
    });
  });
}

export async function uploadModelImage(
  modelId: string,
  imageUrl: string,
  field: 'imageUrl' | 'batteryImageUrl' = 'imageUrl',
): Promise<void> {
  await setDoc(
    doc(db, 'model_metadata', modelId),
    { [field]: imageUrl, updatedAt: serverTimestamp() },
    { merge: true },
  );
}
