# Cahier des Charges Final - LocalStreetArt

## 1. Identification du projet
- Nom du projet: LocalStreetArt
- Client: Association ColorTown
- Type: Application mobile participative
- Developpement: Developpeur mobile independant (mission individuelle)
- Version du document: 1.0 (finale)
- Langue produit: Anglais

## 2. Contexte et enjeux
ColorTown accompagne les artistes graffeurs dans la promotion de leurs oeuvres.  
L'association souhaite cartographier les oeuvres de rue, y compris a l'echelle internationale.

LocalStreetArt repond a ce besoin via une application mobile qui permet:
- de photographier des oeuvres de rue,
- de les geolocaliser,
- de les publier dans un catalogue commun.

## 3. Objectifs
### 3.1 Objectif principal
Fournir un prototype fonctionnel mobile permettant la collecte, la consultation et la gestion d'oeuvres de street art.

### 3.2 Objectifs operationnels
- Permettre l'authentification des utilisateurs.
- Permettre la publication d'une photo geolocalisee.
- Afficher un feed public des oeuvres.
- Permettre la gestion des oeuvres de l'utilisateur connecte.
- Permettre une interaction sociale simple (like toggle).
- Respecter les contraintes techniques et de qualite du module.

## 4. Perimetre
### 4.1 Inclus dans cette version
- Authentification email/mot de passe (Firebase Auth).
- Feed des oeuvres.
- Publication d'une oeuvre (photo + position GPS).
- Affichage du username proprietaire sur la carte.
- Like en mode toggle (un utilisateur = un like max par oeuvre).
- Ouverture de la localisation via icone carte.
- Espace "My Artwork": lister, modifier, supprimer ses oeuvres.

### 4.2 Hors perimetre
- Moderation avancee.
- Messagerie entre utilisateurs.
- Recherche multicritere avancee.
- Administration back-office complete.

## 5. Public cible
- Artistes graffeurs.
- Passionnes de street art.
- Contributeurs souhaitant recenser des oeuvres ephemeres.

## 6. Charte graphique
- Typographies: Quicksand, Permanent Marker
- Palette principale:
  - `#F72585`
  - `#7209B7`
  - `#3A0CA3`

## 7. Exigences fonctionnelles
### 7.1 Authentification
- Inscription utilisateur.
- Connexion utilisateur.
- Persistance de session.
- Deconnexion.

### 7.2 Consultation
- Afficher la liste des oeuvres triees par date.
- Afficher sur chaque carte:
  - photo,
  - username proprietaire,
  - compteur de likes,
  - compteur de vues (si disponible),
  - date.

### 7.3 Publication d'une oeuvre
- Selection photo (camera ou galerie).
- Recuperation position GPS.
- Upload image sur Firebase Storage.
- Ecriture metadata dans Firestore.

### 7.4 Interactions
- Like toggle:
  - premier clic = like,
  - second clic = unlike.
- Regle metier: un seul like par utilisateur et par oeuvre.
- Ouverture maps depuis l'icone sur la photo.

### 7.5 Gestion personnelle
- L'utilisateur peut modifier ses propres oeuvres.
- L'utilisateur peut supprimer ses propres oeuvres.

## 8. Exigences non fonctionnelles
### 8.1 Contraintes techniques
1. React Native obligatoire.
2. Firebase obligatoire (Auth, Firestore, Storage).
3. Code versionne avec Git/GitHub.
4. Application en anglais.
5. Tests unitaires composants/metier.

### 8.2 Qualite attendue
- Validation systematique des formulaires.
- Messages d'erreur explicites.
- Nommage coherent et lisible.
- Code documente.
- Approche de resolution de bugs structuree.

### 8.3 Securite
- Ecriture Storage autorisee uniquement au proprietaire (`artworks/{userId}/...`).
- Ecriture Firestore controlee par UID.
- Protection des operations update/delete.
- Operations sociales (`likes`, `likedBy`) bornees par regles.

## 9. Architecture cible
### 9.1 Front-end
- React Native + Expo Router.
- Ecrans:
  - login
  - signup
  - home feed
  - my artwork

### 9.2 Back-end SaaS
- Firebase Authentication
- Cloud Firestore
- Firebase Storage

### 9.3 Services applicatifs
- `services/firebases-auth.ts`
- `services/firebases-config.ts`
- `services/artworks-service.ts`

## 10. Modele de donnees (metier)
Collection Firestore: `artworks`

```ts
type Artwork = {
  id: string;
  imageUrl: string;
  username: string;
  createdAt: Timestamp | Date;
  userId: string;
  likes: number;
  likedBy: string[];
  views?: number;
  location: {
    latitude: number;
    longitude: number;
    city?: string;
  };
};
```

## 11. Regles de gestion
- Une oeuvre appartient a un unique utilisateur (`userId`).
- Seul le proprietaire peut modifier/supprimer son oeuvre.
- Un utilisateur ne peut liker qu'une seule fois la meme oeuvre.
- Le compteur `likes` doit rester coherent avec `likedBy`.

## 12. Tests et verification
### 12.1 Tests unitaires
- Composants UI (ex: `ArtworkCard`)
- Services metier (mapping, logique like toggle, erreurs)
- Validation formulaires

### 12.2 Commandes de verification
- `npm run lint`
- `npm run typecheck`
- `npm test`

### 12.3 Regles Firebase a deployer
- `firestore.rules`
- `storage.rules`
- Deploiement:
```bash
npx firebase-tools deploy --only firestore:rules,storage --project fondryandme-853f4
```
