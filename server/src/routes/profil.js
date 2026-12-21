import { Router } from 'express';

// Les champs sont choisis un par un : le mot de passe haché ne sort jamais de l'API.
export const versProfil = (ligne) => ({
  id: String(ligne.id),
  nom: ligne.nom,
  prenom: ligne.prenom,
  email: ligne.email,
  telephone: ligne.telephone,
  poste: ligne.poste,
  agence: ligne.agence,
  creeLe: ligne.cree_le,
});

export function routesProfil() {
  const router = Router();

  // GET /api/profil → l'utilisateur connecté. Pas d'id dans l'URL : chacun ne peut
  // demander que son propre profil.
  router.get('/', (req, res) => {
    res.json(versProfil(req.utilisateur));
  });

  return router;
}
