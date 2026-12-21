import { HttpError } from './erreurs.js';

/**
 * Lit l'identifiant numérique de l'URL (/…/:id).
 * Un id invalide (« abc », « -1 ») est traité comme une ressource introuvable.
 * @param {import('express').Request} req
 * @param {string} messageIntrouvable
 */
export function lireId(req, messageIntrouvable) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, messageIntrouvable);
  return id;
}
