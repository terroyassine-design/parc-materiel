// Gestion centralisée des erreurs HTTP.
// Les routes lancent une HttpError ; le middleware la transforme en réponse JSON.
// Le format est toujours le même : { "erreur": "message lisible" }.

export class HttpError extends Error {
  /**
   * @param {number} status code HTTP (400, 404, 409…)
   * @param {string} message message affichable à l'utilisateur
   */
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Route inconnue → 404. À placer après toutes les routes. */
export function routeIntrouvable(req, _res, next) {
  next(new HttpError(404, `Route introuvable : ${req.method} ${req.originalUrl}`));
}

/** Middleware d'erreur Express (4 paramètres). À placer en tout dernier. */
// eslint-disable-next-line no-unused-vars
export function gestionErreurs(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ erreur: err.message });
  }
  // JSON mal formé dans le corps de la requête (levé par express.json()).
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erreur: 'Corps de requête JSON invalide.' });
  }
  // Erreur imprévue : on la journalise, mais on ne divulgue pas les détails au client.
  console.error(err);
  res.status(500).json({ erreur: 'Erreur interne du serveur.' });
}
