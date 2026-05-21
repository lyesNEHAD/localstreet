import type { Timestamp } from 'firebase/firestore';

export type ArtworkLocation = {
  latitude: number;
  longitude: number;
  city?: string;
};

export type Artwork = {
  id: string;
  imageUrl: string;
  title: string;
  createdAt: Timestamp | Date;
  userId: string;
  likes: number;
  views?: number;
  location: ArtworkLocation;
};

export type ArtworkFormValues = {
  imageUri: string;
  title: string;
};

export type ArtworkFormErrors = Partial<Record<keyof ArtworkFormValues | 'location', string>>;

export type ArtworkDraft = {
  imageUri: string;
  title: string;
  location: ArtworkLocation;
};
