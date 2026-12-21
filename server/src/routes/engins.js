import { Router } from 'express';
import { HttpError } from '../erreurs.js';
import { transaction } from '../db.js';
import { lireId } from '../validation.js';

const JOURS_MIN = 1;
const JOURS_MAX = 30;

// La base parle en snake_case, l'API en camelCase : on convertit à un seul endroit.
export const versEngin = (ligne) => ({
  id: String(ligne.id),
  nom: ligne.nom,
  marque: ligne.marque,
  categorie: ligne.categorie,
  statut: ligne.statut,
  prixJour: ligne.prix_jour,
  heuresMoteur: ligne.heures_moteur,
  agence: ligne.agence,
});

export const versReservation = (ligne) => ({
  id: String(ligne.id),
  enginId: String(ligne.engin_id),
  jours: ligne.jours,
  total: ligne.total,
  creeLe: ligne.cree_le,
  renduLe: ligne.rendu_le ?? null, // null = location en cours
});

/** @param {import('node:sqlite').DatabaseSync} db */
export function routesEngins(db) {
  const router = Router();

  const lireTous = db.prepare('SELECT * FROM engins ORDER BY nom');
  const lireUn = db.prepare('SELECT * FROM engins WHERE id = ?');
  // La condition `statut = 'disponible'` rend la réservation atomique :
  // si deux personnes réservent en même temps, une seule mise à jour réussit.
  const marquerLoue = db.prepare(
    "UPDATE engins SET statut = 'loue' WHERE id = ? AND statut = 'disponible'",
  );
  const insererReservation = db.prepare(
    'INSERT INTO reservations (engin_id, jours, total, utilisateur_id) VALUES (?, ?, ?, ?) RETURNING *',
  );

  // GET /api/engins → liste complète
  router.get('/', (_req, res) => {
    res.json(lireTous.all().map(versEngin));
  });

  // GET /api/engins/:id → un engin
  router.get('/:id', (req, res) => {
    const ligne = lireUn.get(lireId(req, 'Engin introuvable.'));
    if (!ligne) throw new HttpError(404, 'Engin introuvable.');
    res.json(versEngin(ligne));
  });

  // POST /api/engins/:id/reservations  { "jours": 3 } → crée une réservation
  router.post('/:id/reservations', (req, res) => {
    const id = lireId(req, 'Engin introuvable.');
    const jours = req.body?.jours;

    // On ne fait jamais confiance au client : tout est revalidé côté serveur.
    if (!Number.isInteger(jours) || jours < JOURS_MIN || jours > JOURS_MAX) {
      throw new HttpError(400, `Le nombre de jours doit être un entier entre ${JOURS_MIN} et ${JOURS_MAX}.`);
    }

    const reservation = transaction(db, () => {
      const engin = lireUn.get(id);
      if (!engin) throw new HttpError(404, 'Engin introuvable.');

      const { changes } = marquerLoue.run(id);
      if (changes === 0) throw new HttpError(409, "Cet engin n'est plus disponible.");

      // Le prix est calculé ici, jamais envoyé par l'app.
      return insererReservation.get(id, jours, engin.prix_jour * jours, req.utilisateur.id);
    });

    res.status(201).json(versReservation(reservation));
  });

  return router;
}
