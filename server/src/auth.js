// Authentification : mots de passe hachés et sessions.
import { createHash, randomBytes, scrypt, scryptSync, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { HttpError } from './erreurs.js';

const scryptAsync = promisify(scrypt);
const TAILLE_HACHAGE = 64;

/**
 * On n'enregistre jamais un mot de passe, seulement son empreinte (« hachage »), impossible à
 * inverser. Le sel, aléatoire, fait que deux mots de passe identiques donnent deux empreintes
 * différentes. scrypt est lent exprès : essayer des millions de mots de passe devient très long.
 * @param {string} motDePasse
 * @returns {string} « sel:empreinte »
 */
export function hacherMotDePasse(motDePasse) {
  const sel = randomBytes(16).toString('hex');
  return `${sel}:${scryptSync(motDePasse, sel, TAILLE_HACHAGE).toString('hex')}`;
}

// Utilisé quand l'e-mail est inconnu ou sans mot de passe : voir verifierMotDePasse.
const HACHAGE_FACTICE = hacherMotDePasse(randomBytes(16).toString('hex'));

/**
 * Version asynchrone de scrypt : le serveur continue de répondre aux autres pendant le calcul.
 * Sans hachage, on fait quand même le calcul : sinon une réponse plus rapide révélerait
 * que l'e-mail n'existe pas.
 * @param {string} motDePasse
 * @param {string | null | undefined} hachage
 */
export async function verifierMotDePasse(motDePasse, hachage) {
  const [sel, attendu] = (hachage ?? HACHAGE_FACTICE).split(':');
  const obtenu = await scryptAsync(motDePasse, sel, TAILLE_HACHAGE);
  return timingSafeEqual(obtenu, Buffer.from(attendu, 'hex')) && Boolean(hachage);
}

// La base ne contient que l'empreinte des jetons : la voler ne permet pas de se connecter.
// Un simple SHA-256 suffit ici, car un jeton de 32 octets aléatoires ne se devine pas.
const hacherJeton = (jeton) => createHash('sha256').update(jeton).digest('hex');

/**
 * Crée une session de 30 jours et renvoie son jeton, que l'app enverra à chaque requête.
 * @param {import('node:sqlite').DatabaseSync} db
 * @param {number} utilisateurId
 */
export function creerSession(db, utilisateurId) {
  db.exec("DELETE FROM sessions WHERE expire_le <= strftime('%Y-%m-%dT%H:%M:%SZ', 'now')");
  const jeton = randomBytes(32).toString('base64url');
  db.prepare(
    `INSERT INTO sessions (jeton_hache, utilisateur_id, expire_le)
     VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '+30 days'))`,
  ).run(hacherJeton(jeton), utilisateurId);
  return jeton;
}

/**
 * Middleware : lit « Authorization: Bearer <jeton> » et place l'utilisateur dans
 * req.utilisateur. Sans session valide, la requête s'arrête ici avec un 401.
 * @param {import('node:sqlite').DatabaseSync} db
 */
export function exigerConnexion(db) {
  const lireUtilisateur = db.prepare(`
    SELECT u.* FROM sessions s
    JOIN utilisateurs u ON u.id = s.utilisateur_id
    WHERE s.jeton_hache = ? AND s.expire_le > strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
  `);

  return (req, _res, next) => {
    const [type, jeton] = (req.get('Authorization') ?? '').split(' ');
    const jetonHache = type === 'Bearer' && jeton ? hacherJeton(jeton) : null;
    const utilisateur = jetonHache && lireUtilisateur.get(jetonHache);
    if (!utilisateur) throw new HttpError(401, 'Votre session a expiré. Reconnectez-vous.');

    req.utilisateur = utilisateur;
    req.jetonHache = jetonHache; // pour la déconnexion
    next();
  };
}
