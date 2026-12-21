// Supprime la base locale : elle sera recréée avec les données de départ
// au prochain démarrage du serveur. Pratique après des tests de réservation.
import { rmSync } from 'node:fs';

const DB_PATH = process.env.DB_PATH ?? 'data/parc.db';
rmSync(DB_PATH, { force: true });
console.log(`Base supprimée : ${DB_PATH}`);
