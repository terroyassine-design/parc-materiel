import { Router } from 'express';
import { creerSession, exigerConnexion, verifierMotDePasse } from '../auth.js';
import { HttpError } from '../erreurs.js';
import { versProfil } from './profil.js';

/** @param {import('node:sqlite').DatabaseSync} db */
export function routesConnexion(db) {
  const router = Router();

  const lireParEmail = db.prepare('SELECT * FROM utilisateurs WHERE email = ?');
  const supprimerSession = db.prepare('DELETE FROM sessions WHERE jeton_hache = ?');

  // POST /api/connexion  { "email": "…", "motDePasse": "…" } → { jeton, profil }
  router.post('/connexion', async (req, res) => {
    const { email, motDePasse } = req.body ?? {};
    if (typeof email !== 'string' || typeof motDePasse !== 'string' || !email.trim() || !motDePasse) {
      throw new HttpError(400, "L'e-mail et le mot de passe sont obligatoires.");
    }

    const utilisateur = lireParEmail.get(email.trim().toLowerCase());
    if (!(await verifierMotDePasse(motDePasse, utilisateur?.mot_de_passe))) {
      // Même message dans les deux cas : ne pas révéler quels e-mails ont un compte.
      throw new HttpError(401, 'E-mail ou mot de passe incorrect.');
    }

    res.json({ jeton: creerSession(db, utilisateur.id), profil: versProfil(utilisateur) });
  });

  // POST /api/deconnexion → 204 (succès, sans contenu). Le jeton ne marche plus nulle part.
  router.post('/deconnexion', exigerConnexion(db), (req, res) => {
    supprimerSession.run(req.jetonHache);
    res.sendStatus(204);
  });

  return router;
}
