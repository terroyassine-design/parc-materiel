// Vérifie qu'une base créée avec l'ancien schéma (version 0) est mise à jour sans perte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { ouvrirBase } from '../src/db.js';

test('une ancienne base reçoit la colonne rendu_le et garde ses réservations', () => {
  const dossier = mkdtempSync(join(tmpdir(), 'parc-'));
  const chemin = join(dossier, 'ancienne.db');
  try {
    // Base au format d'origine, avec une date au vieux format "AAAA-MM-JJ HH:MM:SS".
    const ancienne = new DatabaseSync(chemin);
    ancienne.exec(`
      CREATE TABLE engins (id INTEGER PRIMARY KEY, nom TEXT NOT NULL, marque TEXT NOT NULL,
        categorie TEXT NOT NULL, statut TEXT NOT NULL, prix_jour INTEGER NOT NULL,
        heures_moteur INTEGER NOT NULL DEFAULT 0, agence TEXT NOT NULL);
      CREATE TABLE reservations (id INTEGER PRIMARY KEY AUTOINCREMENT, engin_id INTEGER NOT NULL,
        jours INTEGER NOT NULL, total INTEGER NOT NULL, cree_le TEXT NOT NULL);
      INSERT INTO engins VALUES (1, 'Pelle', 'Kubota', 'BTP', 'loue', 100, 0, 'Senlis');
      INSERT INTO reservations (engin_id, jours, total, cree_le) VALUES (1, 2, 200, '2026-12-10 11:32:18');
    `);
    ancienne.close();

    const db = ouvrirBase(chemin);
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, 4);
    const reservation = db.prepare('SELECT * FROM reservations').get();
    assert.equal(reservation.cree_le, '2026-12-10T11:32:18Z');
    assert.equal(reservation.rendu_le, null);
    assert.equal(reservation.utilisateur_id, 1); // attribuée au compte de test
    db.close();

    // Rouvrir la base ne rejoue pas les migrations.
    ouvrirBase(chemin).close();
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
});
