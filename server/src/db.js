// Accès à la base de données SQLite.
// node:sqlite est inclus dans Node (>= 22.13) : aucune dépendance à installer.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { hacherMotDePasse } from './auth.js';

// Migrations : chaque entrée fait évoluer le schéma d'une version à la suivante.
// SQLite mémorise le numéro de la dernière migration appliquée (PRAGMA user_version) :
// au démarrage, on n'exécute que celles qui manquent. Règle d'or : ne jamais modifier
// une migration déjà appliquée, toujours en ajouter une nouvelle à la fin.
const MIGRATIONS = [
  // 1 — schéma initial
  `
  CREATE TABLE IF NOT EXISTS engins (
    id            INTEGER PRIMARY KEY,
    nom           TEXT    NOT NULL,
    marque        TEXT    NOT NULL,
    categorie     TEXT    NOT NULL CHECK (categorie IN ('BTP', 'Agricole', 'Manutention')),
    statut        TEXT    NOT NULL CHECK (statut IN ('disponible', 'loue', 'maintenance')),
    prix_jour     INTEGER NOT NULL CHECK (prix_jour > 0),
    heures_moteur INTEGER NOT NULL DEFAULT 0,
    agence        TEXT    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reservations (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    engin_id  INTEGER NOT NULL REFERENCES engins(id),
    jours     INTEGER NOT NULL CHECK (jours BETWEEN 1 AND 30),
    total     INTEGER NOT NULL,
    -- Format ISO 8601 en UTC ("2026-12-10T11:32:18Z") : new Date() le lit sans ambiguïté.
    cree_le   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
  );
  `,

  // 2 — retour des engins : date de retour (NULL tant que la location est en cours)
  //     + mise au format ISO des dates enregistrées avant la correction du format.
  `
  ALTER TABLE reservations ADD COLUMN rendu_le TEXT;
  UPDATE reservations SET cree_le = replace(cree_le, ' ', 'T') || 'Z' WHERE cree_le NOT LIKE '%Z';
  `,

  // 3 — utilisateurs, pour la page profil. Le mot de passe (haché) viendra
  //     avec la connexion, dans une nouvelle migration.
  `
  CREATE TABLE utilisateurs (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    nom       TEXT    NOT NULL,
    prenom    TEXT    NOT NULL,
    email     TEXT    NOT NULL UNIQUE,
    telephone TEXT    NOT NULL,
    poste     TEXT    NOT NULL,
    agence    TEXT    NOT NULL,
    cree_le   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
  );
  `,

  // 4 — connexion : mot de passe haché, sessions, et propriétaire de chaque réservation
  `
  ALTER TABLE utilisateurs ADD COLUMN mot_de_passe TEXT; -- haché ; NULL = connexion impossible
  ALTER TABLE reservations ADD COLUMN utilisateur_id INTEGER REFERENCES utilisateurs(id);

  CREATE TABLE sessions (
    jeton_hache    TEXT    PRIMARY KEY,
    utilisateur_id INTEGER NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
    cree_le        TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    expire_le      TEXT    NOT NULL
  );
  `,
];

/** Applique les migrations manquantes, chacune dans sa propre transaction. */
function migrer(db) {
  const { user_version: versionActuelle } = db.prepare('PRAGMA user_version').get();
  for (let version = versionActuelle; version < MIGRATIONS.length; version++) {
    transaction(db, () => {
      db.exec(MIGRATIONS[version]);
      db.exec(`PRAGMA user_version = ${version + 1}`);
    });
  }
}

// Données de départ, insérées seulement si la table est vide.
const ENGINS_INITIAUX = [
  ['Mini-pelle 2,5 t', 'Kubota', 'BTP', 'disponible', 180, 1240, 'Compiègne'],
  ['Tracteur 120 ch', 'John Deere', 'Agricole', 'loue', 260, 3410, 'Beauvais'],
  ['Chariot élévateur 3 t', 'Manitou', 'Manutention', 'disponible', 95, 5020, 'Compiègne'],
  ['Chargeuse compacte', 'Bobcat', 'BTP', 'maintenance', 150, 2210, 'Senlis'],
  ['Moissonneuse-batteuse', 'Claas', 'Agricole', 'disponible', 890, 1870, 'Beauvais'],
  ['Nacelle 12 m', 'Haulotte', 'Manutention', 'loue', 140, 980, 'Senlis'],
  ['Pelle sur pneus 15 t', 'Volvo', 'BTP', 'disponible', 420, 4300, 'Compiègne'],
  ['Télescopique 7 m', 'Merlo', 'Agricole', 'disponible', 210, 2650, 'Senlis'],
];

// Compte de test, pour le développement. À supprimer avant toute mise en ligne :
// son mot de passe est écrit ici en clair.
export const COMPTE_DE_TEST = { email: 'camille.martin@example.com', motDePasse: 'parc-demo-2026' };
const UTILISATEUR_INITIAL = [
  'Martin', 'Camille', COMPTE_DE_TEST.email, '06 00 00 00 00', 'Chef de chantier', 'Compiègne',
];

/**
 * Ouvre (ou crée) la base, applique le schéma et insère les données de départ.
 * @param {string} chemin chemin du fichier, ou ':memory:' pour une base jetable (tests)
 */
export function ouvrirBase(chemin) {
  if (chemin !== ':memory:') mkdirSync(dirname(chemin), { recursive: true });

  const db = new DatabaseSync(chemin);
  db.exec('PRAGMA foreign_keys = ON;');
  migrer(db);

  const { nombre } = db.prepare('SELECT COUNT(*) AS nombre FROM engins').get();
  if (nombre === 0) {
    const inserer = db.prepare(
      `INSERT INTO engins (nom, marque, categorie, statut, prix_jour, heures_moteur, agence)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const engin of ENGINS_INITIAUX) inserer.run(...engin);
  }

  const { nombre: nombreUtilisateurs } = db.prepare('SELECT COUNT(*) AS nombre FROM utilisateurs').get();
  if (nombreUtilisateurs === 0) {
    db.prepare(
      `INSERT INTO utilisateurs (nom, prenom, email, telephone, poste, agence)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(...UTILISATEUR_INITIAL);
  }

  // Le compte de test n'a pas encore de mot de passe (nouvelle base, ou base d'avant la connexion).
  const compte = db
    .prepare('SELECT id FROM utilisateurs WHERE email = ? AND mot_de_passe IS NULL')
    .get(COMPTE_DE_TEST.email);
  if (compte) {
    db.prepare('UPDATE utilisateurs SET mot_de_passe = ? WHERE id = ?').run(
      hacherMotDePasse(COMPTE_DE_TEST.motDePasse),
      compte.id,
    );
    // Les réservations faites avant la connexion n'ont pas de propriétaire : on les lui attribue.
    db.prepare('UPDATE reservations SET utilisateur_id = ? WHERE utilisateur_id IS NULL').run(compte.id);
  }

  return db;
}

/**
 * Exécute `fn` dans une transaction : tout réussit, ou rien n'est écrit.
 * @template T
 * @param {DatabaseSync} db
 * @param {() => T} fn
 * @returns {T}
 */
export function transaction(db, fn) {
  db.exec('BEGIN');
  try {
    const resultat = fn();
    db.exec('COMMIT');
    return resultat;
  } catch (erreur) {
    db.exec('ROLLBACK');
    throw erreur;
  }
}
