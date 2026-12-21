// Construction de l'application Express.
// La base est passée en paramètre (injection de dépendance) : les tests
// peuvent ainsi utiliser une base en mémoire, isolée et jetable.
import express from 'express';
import { exigerConnexion } from './auth.js';
import { routesConnexion } from './routes/connexion.js';
import { routesEngins } from './routes/engins.js';
import { routesProfil } from './routes/profil.js';
import { routesReservations } from './routes/reservations.js';
import { gestionErreurs, routeIntrouvable } from './erreurs.js';

/**
 * @param {{ db: import('node:sqlite').DatabaseSync, journaliser?: boolean }} options
 */
export function creerApp({ db, journaliser = true }) {
  const app = express();

  // Autorise les appels depuis la version web de l'app (http://localhost:8081).
  // Les apps iOS/Android natives ne sont pas concernées par CORS.
  app.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  // Petit journal : "GET /api/engins 200 3 ms"
  if (journaliser) {
    app.use((req, res, next) => {
      const debut = performance.now();
      res.on('finish', () => {
        const duree = Math.round(performance.now() - debut);
        console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${duree} ms`);
      });
      next();
    });
  }

  app.use(express.json());

  app.get('/api/sante', (_req, res) => res.json({ ok: true }));
  app.use('/api', routesConnexion(db));

  // Tout ce qui suit demande d'être connecté.
  const connecte = exigerConnexion(db);
  app.use('/api/engins', connecte, routesEngins(db));
  app.use('/api/reservations', connecte, routesReservations(db));
  app.use('/api/profil', connecte, routesProfil());

  app.use(routeIntrouvable);
  app.use(gestionErreurs);

  return app;
}
