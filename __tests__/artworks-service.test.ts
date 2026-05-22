import { mapArtworkDocument } from '@/services/artworks-service';

jest.mock('firebase/firestore', () => ({
  addDoc: jest.fn(),
  collection: jest.fn(() => ({})),
  deleteDoc: jest.fn(),
  doc: jest.fn(),
  increment: jest.fn(),
  limit: jest.fn(),
  onSnapshot: jest.fn(),
  orderBy: jest.fn(),
  query: jest.fn(),
  serverTimestamp: jest.fn(),
  updateDoc: jest.fn(),
  where: jest.fn(),
}));

jest.mock('firebase/storage', () => ({
  deleteObject: jest.fn(),
  getDownloadURL: jest.fn(),
  ref: jest.fn(),
  uploadBytesResumable: jest.fn(),
}));

jest.mock('@/services/firebases-config', () => ({
  db: {},
  storage: {},
}));

jest.mock('@/services/firebases-auth', () => ({
  getAuthUser: jest.fn(),
}));

describe('artworks service', () => {
  it('maps Firestore documents into typed artwork models', () => {
    const createdAt = new Date('2026-05-01T12:00:00.000Z');
    const snapshot = {
      id: 'artwork-1',
      data: () => ({
        imageUrl: 'https://example.com/wall.jpg',
        username: 'berlinwalls',
        createdAt: { toDate: () => createdAt },
        userId: 'user-1',
        likes: 7,
        likedBy: ['user-1'],
        views: 19,
        location: {
          latitude: 52.52,
          longitude: 13.405,
          city: 'Berlin',
        },
      }),
    };

    const artwork = mapArtworkDocument(snapshot as never);

    expect(artwork).toEqual({
      id: 'artwork-1',
      imageUrl: 'https://example.com/wall.jpg',
      username: 'berlinwalls',
      createdAt,
      userId: 'user-1',
      likes: 7,
      likedBy: ['user-1'],
      views: 19,
      location: {
        latitude: 52.52,
        longitude: 13.405,
        city: 'Berlin',
      },
    });
  });

  it('falls back to legacy title data when username is missing', () => {
    const snapshot = {
      id: 'artwork-2',
      data: () => ({
        imageUrl: 'https://example.com/wall-2.jpg',
        title: 'Old Alias',
        createdAt: { toDate: () => new Date('2026-05-02T09:00:00.000Z') },
        userId: 'user-2',
        likes: 2,
        likedBy: ['user-2', 'user-3'],
        views: 5,
        location: {
          latitude: 40.7128,
          longitude: -74.006,
          city: 'New York',
        },
      }),
    };

    const artwork = mapArtworkDocument(snapshot as never);

    expect(artwork.username).toBe('Old Alias');
    expect(artwork.likedBy).toEqual(['user-2', 'user-3']);
  });
});
