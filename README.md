# Parc matériel

App mobile (Expo / React Native) de consultation et de réservation d'engins,
avec son API REST en JavaScript (Node + Express + SQLite) dans `server/`.

```
parc-materiel/
├── src/                  ← l'app mobile
│   ├── app/              ← écrans (Expo Router)
│   │   ├── _layout.tsx   ← Stack racine : les onglets + les écrans plein écran
│   │   ├── connexion.tsx ← page de connexion (seul écran visible sans être connecté)
│   │   ├── engin/[id].tsx ← détail et réservation d'un engin (sans barre d'onglets)
│   │   ├── profil.tsx    ← Mon profil (sans barre d'onglets)
│   │   └── (tabs)/
│   │       ├── _layout.tsx   ← barre d'onglets native
│   │       ├── (parc)/       ← onglet Parc : liste (Stack)
│   │       └── reservations/ ← onglet Mes réservations (Stack)
│   ├── components/       ← composants réutilisables
│   ├── contexts/         ← session de l'utilisateur (useSession)
│   ├── hooks/            ← logique d'état (useEngins…)
│   ├── services/
│   │   ├── http.ts       ← client HTTP : URL, délai, erreurs (ApiError)
│   │   └── api.ts        ← une fonction par route de l'API
│   ├── theme/            ← palettes claire / sombre + creerStyles
│   └── utils/            ← fonctions pures + tests Jest
└── server/               ← l'API
    ├── src/app.js        ← application Express (middlewares, routes)
    ├── src/db.js         ← migrations SQLite + données de départ
    ├── src/auth.js       ← mots de passe hachés, sessions, middleware exigerConnexion
    ├── src/routes/       ← une route par fichier : connexion, engins, reservations, profil
    ├── src/erreurs.js    ← HttpError + middleware d'erreur
    └── test/             ← tests d'intégration (node:test)
```

## Démarrer

Il faut deux terminaux.

```bash
# 1. Installer (une seule fois)
npm install
npm --prefix server install

# 2. Terminal 1 : l'API (redémarre toute seule quand vous modifiez un fichier)
npm run api

# 3. Terminal 2 : l'app
npx expo start
```

En développement, l'app trouve seule l'adresse de l'API (l'IP de votre PC, port 3000) :
rien à configurer pour le web, l'émulateur ou un téléphone sur le même Wi-Fi.
Pour forcer une autre adresse (production, mode tunnel), voir `.env.example`.

## Routes de l'API

| Méthode | Route                           | Réponse                                   |
| ------- | ------------------------------- | ----------------------------------------- |
| GET     | `/api/sante`                    | `{ ok: true }`                            |
| POST    | `/api/connexion`                | `{ email, motDePasse }` → `{ jeton, profil }`, 400 ou 401 |
| POST    | `/api/deconnexion`              | supprime la session → 204                 |
| GET     | `/api/engins`                   | liste des engins                          |
| GET     | `/api/engins/:id`               | un engin, ou 404                          |
| POST    | `/api/engins/:id/reservations`  | `{ jours }` → 201, 400, 404 ou 409        |
| GET     | `/api/profil`                   | l'utilisateur connecté |
| GET     | `/api/reservations`             | réservations de l'utilisateur connecté    |
| POST    | `/api/reservations/:id/retour`  | rend l'engin → 200, 404 ou 409            |

Sauf `/api/sante` et `/api/connexion`, toutes les routes demandent l'en-tête
`Authorization: Bearer <jeton>` et répondent 401 sans session valide.

Le compte de test (`COMPTE_DE_TEST`) est défini dans `server/src/db.js`.

En cas d'erreur, le corps est toujours `{ "erreur": "message" }`.

## Vérifier

```bash
npm test             # tests de l'app (Jest)
npm run test:api     # tests de l'API (node:test)
npx expo lint
npx tsc --noEmit
npm --prefix server run reset   # remet la base à zéro (données de départ)
```
