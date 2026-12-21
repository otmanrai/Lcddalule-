// Lazy Firestore data layer. This module is imported dynamically by the app so
// the Firestore SDK only downloads when cloud data is actually needed.
import {
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  startAfter,
  Timestamp,
  updateDoc,
  where,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';
import type { CommunitySuggestion, PhoneModel } from '../data';

type Unsubscribe = () => void;

/** Visits older than this are removed automatically via Firestore TTL or the
 * scheduled cleanup workflow. Keeps the analytics collection bounded. */
export const VISIT_RETENTION_DAYS = 30;
const VISIT_TTL_MS = VISIT_RETENTION_DAYS * 24 * 60 * 60 * 1000;

function nextVisitExpiry(): Timestamp {
  return Timestamp.fromMillis(Date.now() + VISIT_TTL_MS);
}

/** Number of community suggestions fetched per page. */
export const SUGGESTIONS_PAGE_SIZE = 20;

export interface SuggestionsPage {
  items: CommunitySuggestion[];
  /** Pass to the next loadSuggestionsPage() call to fetch the next page. */
  cursor: QueryDocumentSnapshot | null;
  hasMore: boolean;
}

function mapSuggestionDoc(d: QueryDocumentSnapshot): CommunitySuggestion {
  return { id: d.id, ...d.data() } as CommunitySuggestion;
}

export async function loadSetting(key: string): Promise<any | null> {
  const snap = await getDoc(doc(db, 'settings', key));
  return snap.exists() ? snap.data() : null;
}

export async function saveSetting(key: string, data: any): Promise<void> {
  await setDoc(doc(db, 'settings', key), data);
}

export async function loadSuggestionsPage(
  pageSize: number = SUGGESTIONS_PAGE_SIZE,
  cursor: QueryDocumentSnapshot | null = null,
): Promise<SuggestionsPage> {
  const safePageSize = Math.min(Math.max(1, Math.floor(pageSize)), 50);
  // One extra sentinel doc tells us whether another page exists without
  // downloading the whole collection.
  const base = query(
    collection(db, 'suggestions'),
    orderBy('createdAt', 'desc'),
    limit(safePageSize + 1),
  );
  const pageQuery = cursor ? query(base, startAfter(cursor)) : base;
  const snap = await getDocs(pageQuery);
  const docs = snap.docs.slice(0, safePageSize);
  return {
    items: docs.map(mapSuggestionDoc),
    cursor: docs.length === safePageSize ? docs[docs.length - 1] : null,
    hasMore: snap.docs.length > safePageSize,
  };
}

export function subscribeSuggestions(
  onData: (suggestions: CommunitySuggestion[], cursor: QueryDocumentSnapshot | null) => void,
  onError: (error: unknown) => void,
  pageSize: number = SUGGESTIONS_PAGE_SIZE,
): Unsubscribe {
  // Live updates are limited to the newest page only; older pages are loaded
  // on demand through loadSuggestionsPage().
  const safePageSize = Math.min(Math.max(1, Math.floor(pageSize)), 50);
  const q = query(
    collection(db, 'suggestions'),
    orderBy('createdAt', 'desc'),
    limit(safePageSize),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const docs = snapshot.docs;
      onData(
        docs.map(mapSuggestionDoc),
        docs.length === safePageSize ? docs[docs.length - 1] : null,
      );
    },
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
  if (!uid || suggestionIds.length === 0) return votes;

  // FIX N+1: one collection-group query for all of this user's votes instead
  // of one getDoc() per suggestion. Requires the collection-group index
  // declared in firestore.indexes.json (see FIRESTORE_OPTIMIZATION.md).
  const snap = await getDocs(
    query(collectionGroup(db, 'votes'), where('userId', '==', uid)),
  );
  const allowedIds = new Set(suggestionIds);
  snap.docs.forEach((d) => {
    const vote = d.data();
    if (typeof vote.isLike === 'boolean' && typeof vote.suggestionId === 'string') {
      // Ignore votes for suggestions outside the currently loaded page.
      if (allowedIds.size === 0 || allowedIds.has(vote.suggestionId)) {
        votes[vote.suggestionId] = vote.isLike;
      }
    }
  });
  return votes;
}

export async function createVisit(data: any): Promise<string> {
  const ref = doc(collection(db, 'visits'));
  await setDoc(ref, { ...data, id: ref.id, expiresAt: nextVisitExpiry() });
  return ref.id;
}

export async function updateVisit(id: string, data: any): Promise<void> {
  // Sliding expiry: every heartbeat/screen change pushes expiry 30 days out.
  await updateDoc(doc(db, 'visits', id), { ...data, expiresAt: nextVisitExpiry() });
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
