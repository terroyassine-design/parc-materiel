// Les couleurs de l'app, nommées par RÔLE (« carte », « danger ») et pas par teinte (« blanc »,
// « rouge ») : en mode sombre une carte n'est plus blanche, mais elle reste une carte.
import { DarkTheme, DefaultTheme } from 'expo-router';

export const clair = {
    /** Fond des écrans */
    fond: '#f4f5f7',
    /** Surfaces posées sur le fond : cartes, champs, en-têtes */
    carte: '#fff',
    carteAttenuee: '#fafafa',
    texte: '#000',
    texteSecondaire: '#444',
    /** Libellés, textes d'aide */
    texteDiscret: '#666',
    /** Texte indicatif d'un champ vide */
    indice: '#999',
    bordure: '#e5e5e5',
    bordureChamp: '#d0d5dd',
    separateur: '#f0f0f0',
    /** Fond des boutons principaux (texte surCouleur par-dessus) */
    primaire: '#1565C0',
    /** Bleu pour du texte ou une icône, lisible sur « fond » et « carte » */
    accent: '#1565C0',
    /** Fond léger derrière une icône « accent » */
    accentAttenue: '#e3eefa',
    danger: '#C62828',
    succes: '#2E7D32',
    inactif: '#c5cbd3',
    /** Texte posé sur un fond coloré */
    surCouleur: '#fff',
};

// Record<keyof typeof clair, …> : TypeScript refuse la palette sombre s'il y manque une couleur.
export type Couleurs = Record<keyof typeof clair, string>;

export const sombre: Couleurs = {
    // Gris très foncé plutôt que noir pur : les cartes, plus claires, se détachent du fond.
    fond: '#0f1115',
    carte: '#1a1d23',
    carteAttenuee: '#15181d',
    texte: '#f1f3f5',
    texteSecondaire: '#c3c8d0',
    texteDiscret: '#9aa3af',
    indice: '#7d8590',
    bordure: '#2c313a',
    bordureChamp: '#3d444f',
    separateur: '#262a32',
    primaire: '#1976D2',
    // Bleu et rouge éclaircis : les teintes du mode clair seraient illisibles sur fond sombre.
    accent: '#7ab8ff',
    accentAttenue: '#1b2b40',
    danger: '#ff8a80',
    succes: '#2E7D32',
    inactif: '#3a404a',
    surCouleur: '#fff',
};

const versThemeNavigation = (base: typeof DefaultTheme, c: Couleurs): typeof DefaultTheme => ({
    ...base,
    colors: {
        ...base.colors,
        primary: c.accent,
        background: c.fond,
        card: c.carte,
        text: c.texte,
        border: c.bordure,
    },
});

/** Thèmes d'Expo Router : en-têtes, fond des écrans, barre d'onglets. */
export const themeClair = versThemeNavigation(DefaultTheme, clair);
export const themeSombre = versThemeNavigation(DarkTheme, sombre);
