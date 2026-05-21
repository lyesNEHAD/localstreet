import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData,
  type FirestoreError,
  type QueryDocumentSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';

import { db, storage } from './firebases-config';
import { getAuthUser } from './firebases-auth';
import type { Artwork, ArtworkDraft } from '@/types/artwork';
import { sanitizeText } from '@/utils/artwork-form';

const artworksCollection = collection(db, 'artworks');

export type UploadProgressHandler = (progress: number) => void;

export function mapArtworkDocument(snapshot: QueryDocumentSnapshot<DocumentData>): Artwork {
  const data = snapshot.data();

  return {
    id: snapshot.id,
    imageUrl: String(data.imageUrl ?? ''),
    title: String(data.title ?? 'Untitled artwork'),
    createdAt: data.createdAt?.toDate?.() ?? new Date(),
    userId: String(data.userId ?? ''),
    likes: Number(data.likes ?? 0),
    views: Number(data.views ?? 0),
    location: {
      latitude: Number(data.location?.latitude ?? 0),
      longitude: Number(data.location?.longitude ?? 0),
      city: data.location?.city ? String(data.location.city) : undefined,
    },
  };
}

export function observeArtworks({
  onNext,
  onError,
}: {
  onNext: (artworks: Artwork[]) => void;
  onError: (error: FirestoreError) => void;
}): Unsubscribe {
  const artworksQuery = query(artworksCollection, orderBy('createdAt', 'desc'), limit(50));

  return onSnapshot(
    artworksQuery,
    (snapshot) => onNext(snapshot.docs.map(mapArtworkDocument)),
    onError,
  );
}

export function observeUserArtworks({
  userId,
  onNext,
  onError,
}: {
  userId: string;
  onNext: (artworks: Artwork[]) => void;
  onError: (error: FirestoreError) => void;
}): Unsubscribe {
  const artworksQuery = query(
    artworksCollection,
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
  );

  return onSnapshot(
    artworksQuery,
    (snapshot) => onNext(snapshot.docs.map(mapArtworkDocument)),
    onError,
  );
}

export async function createArtwork(
  draft: ArtworkDraft,
  onProgress?: UploadProgressHandler,
): Promise<string> {
  const user = await getAuthUser();
  const imageUrl = await uploadArtworkImage(draft.imageUri, user.uid, onProgress);
  const document = await addDoc(artworksCollection, {
    imageUrl,
    title: sanitizeText(draft.title),
    createdAt: serverTimestamp(),
    userId: user.uid,
    likes: 0,
    views: 0,
    location: {
      latitude: draft.location.latitude,
      longitude: draft.location.longitude,
      city: draft.location.city ?? null,
    },
  });

  return document.id;
}

export async function updateArtwork(
  artworkId: string,
  draft: Omit<ArtworkDraft, 'imageUri'> & { imageUri?: string },
  currentImageUrl?: string,
  onProgress?: UploadProgressHandler,
): Promise<void> {
  const user = await getAuthUser();
  const nextImageUrl = draft.imageUri
    ? await uploadArtworkImage(draft.imageUri, user.uid, onProgress)
    : currentImageUrl;

  await updateDoc(doc(db, 'artworks', artworkId), {
    imageUrl: nextImageUrl,
    title: sanitizeText(draft.title),
    location: {
      latitude: draft.location.latitude,
      longitude: draft.location.longitude,
      city: draft.location.city ?? null,
    },
  });
}

export async function deleteArtwork(artwork: Artwork): Promise<void> {
  await deleteDoc(doc(db, 'artworks', artwork.id));

  if (artwork.imageUrl.includes('/artworks%2F')) {
    await deleteObject(ref(storage, artwork.imageUrl)).catch(() => undefined);
  }
}

export async function likeArtwork(artworkId: string): Promise<void> {
  await updateDoc(doc(db, 'artworks', artworkId), {
    likes: increment(1),
  });
}

async function uploadArtworkImage(
  imageUri: string,
  userId: string,
  onProgress?: UploadProgressHandler,
): Promise<string> {
  const response = await fetch(imageUri);
  const blob = await response.blob();
  const imageRef = ref(storage, `artworks/${userId}/${Date.now()}.jpg`);
  const uploadTask = uploadBytesResumable(imageRef, blob, {
    contentType: 'image/jpeg',
  });

  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = snapshot.totalBytes
          ? snapshot.bytesTransferred / snapshot.totalBytes
          : 0;
        onProgress?.(progress);
      },
      reject,
      async () => {
        const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
        onProgress?.(1);
        resolve(downloadUrl);
      },
    );
  });
}