// Point d'entrée : ouvre la base et démarre le serveur HTTP.
import { creerApp } from './app.js';
import { ouvrirBase } from './db.js';

const PORT = Number(process.env.PORT ?? 3000);
const DB_PATH = process.env.DB_PATH ?? 'data/parc.db';

const db = ouvrirBase(DB_PATH);
const app = creerApp({ db });

// Sans adresse précise, le serveur écoute sur toutes les interfaces réseau :
// un téléphone sur le même Wi-Fi peut donc l'appeler via l'IP de l'ordinateur.
app.listen(PORT, () => {
  console.log(`API prête sur http://localhost:${PORT}/api/sante (base : ${DB_PATH})`);
});
