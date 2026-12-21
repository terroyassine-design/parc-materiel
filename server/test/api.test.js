// Tests d'intégration : on démarre la vraie app sur un port libre,
// avec une base en mémoire neuve pour chaque test, et on l'appelle avec fetch.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { creerApp } from '../src/app.js';
import { COMPTE_DE_TEST, ouvrirBase } from '../src/db.js';
import { hacherMotDePasse } from '../src/auth.js';

let serveur;
let url;
let db;
let jeton;

/** fetch vers l'API, avec le jeton de l'utilisateur connecté (ou un autre, ou null pour aucun). */
const appeler = (chemin, options = {}, avecJeton = jeton) =>
  fetch(`${url}${chemin}`, {
    ...options,
    headers: { ...options.headers, ...(avecJeton && { Authorization: `Bearer ${avecJeton}` }) },
  });

const seConnecter = (corps) =>
  appeler(
    '/api/connexion',
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) },
    null,
  );

beforeEach(async () => {
  db = ouvrirBase(':memory:');
  const app = creerApp({ db, journaliser: false });
  await new Promise((resolve) => {
    serveur = app.listen(0, resolve); // port 0 = l'OS choisit un port libre
  });
  url = `http://localhost:${serveur.address().port}`;
  ({ jeton } = await (await seConnecter(COMPTE_DE_TEST)).json());
});

afterEach(() => new Promise((resolve) => serveur.close(resolve)));

const reserver = (id, corps) =>
  appeler(`/api/engins/${id}/reservations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof corps === 'string' ? corps : JSON.stringify(corps),
  });

test('GET /api/sante répond ok', async () => {
  const res = await appeler(`/api/sante`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
});

test('GET /api/engins renvoie la liste au format camelCase', async () => {
  const res = await appeler(`/api/engins`);
  const engins = await res.json();
  assert.equal(res.status, 200);
  assert.equal(engins.length, 8);
  const pelle = engins.find((e) => e.marque === 'Kubota');
  assert.deepEqual(pelle, {
    id: '1',
    nom: 'Mini-pelle 2,5 t',
    marque: 'Kubota',
    categorie: 'BTP',
    statut: 'disponible',
    prixJour: 180,
    heuresMoteur: 1240,
    agence: 'Compiègne',
  });
});

test('GET /api/engins/:id renvoie 404 pour un engin inconnu ou un id invalide', async () => {
  for (const id of ['999', 'abc']) {
    const res = await appeler(`/api/engins/${id}`);
    assert.equal(res.status, 404);
    assert.deepEqual(await res.json(), { erreur: 'Engin introuvable.' });
  }
});

test('POST réservation : 201, prix calculé par le serveur, engin passé en loué', async () => {
  const res = await reserver(1, { jours: 3 });
  assert.equal(res.status, 201);
  const reservation = await res.json();
  assert.equal(reservation.enginId, '1');
  assert.equal(reservation.total, 540); // 180 € × 3
  assert.match(reservation.creeLe, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);

  const engin = await (await appeler(`/api/engins/1`)).json();
  assert.equal(engin.statut, 'loue');

  const historique = await (await appeler(`/api/reservations`)).json();
  assert.equal(historique.length, 1);
  assert.equal(historique[0].enginNom, 'Mini-pelle 2,5 t');
});

test('POST réservation : 409 si l\'engin est déjà loué', async () => {
  assert.equal((await reserver(1, { jours: 1 })).status, 201);
  const res = await reserver(1, { jours: 1 });
  assert.equal(res.status, 409);
  assert.match((await res.json()).erreur, /plus disponible/);
});

test('POST réservation : 400 si le nombre de jours est invalide', async () => {
  for (const jours of [0, 31, 2.5, '3', null]) {
    const res = await reserver(1, { jours });
    assert.equal(res.status, 400, `jours = ${JSON.stringify(jours)}`);
  }
});

test('POST réservation : 400 si le JSON est mal formé', async () => {
  const res = await reserver(1, '{ pas du json');
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { erreur: 'Corps de requête JSON invalide.' });
});

test('route inconnue : 404 en JSON', async () => {
  const res = await appeler(`/api/inexistant`);
  assert.equal(res.status, 404);
  assert.ok((await res.json()).erreur);
});

test('POST retour : 200, date de retour remplie, engin de nouveau disponible', async () => {
  const { id } = await (await reserver(1, { jours: 2 })).json();

  const res = await appeler(`/api/reservations/${id}/retour`, { method: 'POST' });
  assert.equal(res.status, 200);
  const reservation = await res.json();
  assert.equal(reservation.enginNom, 'Mini-pelle 2,5 t');
  assert.match(reservation.renduLe, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);

  const engin = await (await appeler(`/api/engins/1`)).json();
  assert.equal(engin.statut, 'disponible');
  // L'engin rendu peut être réservé à nouveau.
  assert.equal((await reserver(1, { jours: 1 })).status, 201);
});

test('POST retour : 409 si déjà rendu, 404 si la réservation est inconnue', async () => {
  const { id } = await (await reserver(1, { jours: 2 })).json();
  const rendre = (rid) => appeler(`/api/reservations/${rid}/retour`, { method: 'POST' });

  assert.equal((await rendre(id)).status, 200);
  assert.equal((await rendre(id)).status, 409);
  assert.equal((await rendre(999)).status, 404);
  assert.equal((await rendre('abc')).status, 404);
});

test('une réservation en cours a renduLe = null', async () => {
  const reservation = await (await reserver(1, { jours: 1 })).json();
  assert.equal(reservation.renduLe, null);
});

test("GET /api/profil renvoie l'utilisateur courant", async () => {
  const res = await appeler(`/api/profil`);
  assert.equal(res.status, 200);
  const { creeLe, ...profil } = await res.json();
  assert.deepEqual(profil, {
    id: '1',
    nom: 'Martin',
    prenom: 'Camille',
    email: 'camille.martin@example.com',
    telephone: '06 00 00 00 00',
    poste: 'Chef de chantier',
    agence: 'Compiègne',
  });
  assert.match(creeLe, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
});

test('connexion : renvoie un jeton et le profil, sans le mot de passe', async () => {
  // Majuscules et espaces autour de l'e-mail acceptés : les claviers de téléphone en ajoutent.
  const res = await seConnecter({ ...COMPTE_DE_TEST, email: ' Camille.Martin@Example.com ' });
  assert.equal(res.status, 200);
  const corps = await res.json();
  assert.ok(corps.jeton.length >= 43);
  assert.equal(corps.profil.prenom, 'Camille');
  assert.doesNotMatch(JSON.stringify(corps), /mot/i);
});

test('connexion : même 401 pour un mauvais mot de passe et un e-mail inconnu', async () => {
  for (const corps of [
    { ...COMPTE_DE_TEST, motDePasse: 'faux' },
    { ...COMPTE_DE_TEST, email: 'inconnu@example.com' },
  ]) {
    const res = await seConnecter(corps);
    assert.equal(res.status, 401);
    assert.deepEqual(await res.json(), { erreur: 'E-mail ou mot de passe incorrect.' });
  }
});

test('connexion : 400 si un champ manque', async () => {
  for (const corps of [{}, { email: COMPTE_DE_TEST.email }, { email: 1, motDePasse: 2 }]) {
    assert.equal((await seConnecter(corps)).status, 400);
  }
});

test('les routes protégées répondent 401 sans jeton ou avec un faux jeton', async () => {
  for (const chemin of ['/api/engins', '/api/reservations', '/api/profil']) {
    assert.equal((await appeler(chemin, {}, null)).status, 401);
    assert.equal((await appeler(chemin, {}, 'faux')).status, 401);
  }
});

test('déconnexion : le jeton ne marche plus', async () => {
  assert.equal((await appeler('/api/deconnexion', { method: 'POST' })).status, 204);
  assert.equal((await appeler('/api/profil')).status, 401);
});

test('une session expirée est refusée', async () => {
  db.exec("UPDATE sessions SET expire_le = '2020-01-01T00:00:00Z'");
  assert.equal((await appeler('/api/profil')).status, 401);
});

test("chacun ne voit et ne rend que ses propres réservations", async () => {
  const { id } = await (await reserver(1, { jours: 1 })).json();

  db.prepare(
    `INSERT INTO utilisateurs (nom, prenom, email, telephone, poste, agence, mot_de_passe)
     VALUES ('Durand', 'Alex', 'alex@example.com', '', '', '', ?)`,
  ).run(hacherMotDePasse('autre-mot-de-passe'));
  const autre = await (await seConnecter({ email: 'alex@example.com', motDePasse: 'autre-mot-de-passe' })).json();

  assert.deepEqual(await (await appeler('/api/reservations', {}, autre.jeton)).json(), []);
  const retour = await appeler(`/api/reservations/${id}/retour`, { method: 'POST' }, autre.jeton);
  assert.equal(retour.status, 404);
});
