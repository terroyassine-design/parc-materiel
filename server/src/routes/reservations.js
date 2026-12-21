import { Router } from 'express';
import { versReservation } from './engins.js';
import { HttpError } from '../erreurs.js';
import { transaction } from '../db.js';
import { lireId } from '../validation.js';

const versReservationDetaillee = (ligne) => ({
  ...versReservation(ligne),
  enginNom: ligne.engin_nom,
});

/** @param {import('node:sqlite').DatabaseSync} db */
export function routesReservations(db) {
  const router = Router();

  const SELECT_DETAILLE = `
    SELECT r.*, e.nom AS engin_nom
    FROM reservations r
    JOIN engins e ON e.id = r.engin_id
  `;
  const lireToutes = db.prepare(`${SELECT_DETAILLE} WHERE r.utilisateur_id = ? ORDER BY r.id DESC`);
  // Filtrer aussi sur l'utilisateur : la réservation d'un autre est « introuvable ».
  const lireUne = db.prepare(`${SELECT_DETAILLE} WHERE r.id = ? AND r.utilisateur_id = ?`);
  // Comme pour la réservation : la condition `rendu_le IS NULL` empêche de rendre deux fois.
  const marquerRendue = db.prepare(`
    UPDATE reservations SET rendu_le = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
    WHERE id = ? AND rendu_le IS NULL
  `);
  const libererEngin = db.prepare(
    "UPDATE engins SET statut = 'disponible' WHERE id = ? AND statut = 'loue'",
  );

  // GET /api/reservations → historique de l'utilisateur connecté, la plus récente en premier
  router.get('/', (req, res) => {
    res.json(lireToutes.all(req.utilisateur.id).map(versReservationDetaillee));
  });

  // POST /api/reservations/:id/retour → l'engin est rendu et redevient disponible.
  // C'est une « action » (un changement d'état avec des effets de bord) : on utilise POST
  // sur une sous-ressource plutôt qu'un PATCH qui laisserait le client modifier les champs.
  router.post('/:id/retour', (req, res) => {
    const id = lireId(req, 'Réservation introuvable.');

    const reservation = transaction(db, () => {
      const existante = lireUne.get(id, req.utilisateur.id);
      if (!existante) throw new HttpError(404, 'Réservation introuvable.');

      const { changes } = marquerRendue.run(id);
      if (changes === 0) throw new HttpError(409, 'Cet engin a déjà été rendu.');

      libererEngin.run(existante.engin_id);
      return lireUne.get(id, req.utilisateur.id);
    });

    res.json(versReservationDetaillee(reservation));
  });

  return router;
}
