# LocalStreetArt - Mermaid & UML

## User Flow (Mermaid)
```mermaid
flowchart TD
  A[App Launch] --> B{Authenticated?}
  B -- No --> C[Login Screen]
  C --> D[Sign Up]
  D --> C
  C --> E[Home Feed]
  B -- Yes --> E[Home Feed]

  E --> F[Open My Artwork Tab]
  F --> G[Open Add Artwork Modal]
  G --> H[Pick Camera or Gallery]
  H --> I[Get Device Location]
  I --> J[Upload Photo to Firebase Storage]
  J --> K[Create Artwork Document in Firestore]
  K --> F

  E --> L[Tap Like]
  L --> M{Already Liked by User?}
  M -- No --> N[Add userId to likedBy and increment likes]
  M -- Yes --> O[Remove userId from likedBy and decrement likes]
  N --> E
  O --> E

  E --> P[Tap Map Icon on Photo]
  P --> Q[Open coordinates in Maps app]
```

## UML - One Global Flow
```mermaid
sequenceDiagram
  actor V as Visitor
  actor U as Authenticated User
  participant A as App/UI
  participant Auth as Firebase Auth
  participant S as ArtworksService
  participant FS as Firestore
  participant ST as Firebase Storage
  participant M as Maps App

  V->>A: Open app
  A->>Auth: observeAuthState()
  alt Not authenticated
    A-->>V: Show Login/Signup
    V->>A: Sign in / Sign up
    A->>Auth: authenticate
    Auth-->>A: session + uid
  else Authenticated
    Auth-->>A: session + uid
  end

  A->>S: observeArtworks()
  S->>FS: subscribe artworks
  FS-->>A: feed data (imageUrl, username, likes, likedBy, location)

  U->>A: Publish artwork (photo)
  A->>S: createArtwork(draft)
  S->>ST: upload image to artworks/{uid}/...
  ST-->>S: downloadURL
  S->>FS: addDoc(artworks)
  FS-->>A: realtime feed update

  U->>A: Tap like button
  A->>S: likeArtwork(artworkId, uid)
  S->>FS: runTransaction(toggle uid in likedBy)
  FS-->>A: realtime likes update

  U->>A: Tap map icon on photo
  A->>M: openURL(lat,lng)
```
