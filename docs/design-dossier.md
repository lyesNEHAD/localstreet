# LocalStreetArt Design Dossier

## Product Scope

LocalStreetArt is a React Native app for authenticated users who discover and publish street art photos. The app keeps the public experience focused on a global artwork feed and keeps publishing tools inside the connected user's workspace.

## Navigation

```text
Unauthenticated:
Login -> Signup

Authenticated:
Home <-> My Artwork
My Artwork -> Add/Edit Artwork modal
```

Only two bottom tabs are exposed after authentication:

- Home
- My Artwork

## Authentication

- Firebase Authentication email/password login.
- Firebase Authentication email/password signup.
- Signup stores the username in the Firebase user profile display name.
- Firebase persists the session and the root layout switches automatically between auth and app routes.
- Logout is available from My Artwork.

## Artwork Model

Collection: `artworks`

```ts
{
  id: string;
  imageUrl: string;
  title: string;
  createdAt: Timestamp;
  userId: string;
  likes: number;
  views: number;
  location: {
    latitude: number;
    longitude: number;
    city?: string;
  };
}
```

## Artwork Publishing

- The user selects a camera or gallery image.
- The user enters only an artwork title.
- The app requests foreground location permission.
- The app reads latitude and longitude from device GPS.
- The app attempts reverse geocoding and stores an optional city inside `location`.
- Images are uploaded to Firebase Storage.
- Metadata is stored in Firestore.

## Design System

- Typography: Quicksand and Permanent Marker.
- Palette: `#F72585`, `#7209B7`, `#3A0CA3`.
- Visual direction: clean mobile gallery inspired by street art culture.

## Validation And Security

- Login validates email and password.
- Signup validates username, email, password, and confirm password.
- Artwork publishing validates image presence and title length.
- Text input is trimmed and normalized before writes.
- Firebase errors are converted to safe UI messages.
- Firestore/Storage rules should restrict writes to authenticated users and restrict update/delete to the document owner.

## Validation Commands

- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run security:audit`
