// Client HTTP de l'app : un seul endroit pour l'URL de base, le délai d'attente,
// le JSON et la transformation des erreurs. Les écrans n'appellent jamais fetch directement.

import Constants from 'expo-constants';
import { Platform } from 'react-native';

const PORT_API_LOCAL = 3000;

/**
 * Trouve l'adresse de l'API.
 * 1. Si EXPO_PUBLIC_API_URL est définie (.env.local, build de production…), elle est prioritaire.
 *    Il faut écrire process.env.EXPO_PUBLIC_… en entier, sinon Expo ne la remplace pas.
 * 2. En développement, on réutilise l'adresse avec laquelle l'appareil a joint Metro
 *    (ex. « 192.168.1.75:8081 ») : c'est forcément celle du PC, qui fait aussi tourner l'API.
 *    « localhost » ne marche pas sur un téléphone : il désigne le téléphone lui-même.
 *    Ne fonctionne pas avec `expo start --tunnel` : utilisez alors EXPO_PUBLIC_API_URL.
 */
function trouverUrlApi(): string | undefined {
    if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
    if (!__DEV__) return undefined;

    const hoteMetro = Constants.expoConfig?.hostUri?.split(':')[0];
    if (hoteMetro) return `http://${hoteMetro}:${PORT_API_LOCAL}`;
    if (Platform.OS === 'web') return `http://localhost:${PORT_API_LOCAL}`;
    return undefined;
}

export const URL_API = trouverUrlApi();

if (__DEV__) console.log(`[API] ${URL_API ?? 'adresse introuvable'}`);

const DELAI_PAR_DEFAUT_MS = 10_000;

/** Erreur renvoyée par l'API, ou problème réseau (status = 0). */
export class ApiError extends Error {
    readonly status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

// Le jeton de la session en cours. C'est contexts/session.tsx qui le fixe ; ici, on ne fait
// que le joindre aux requêtes, pour que les fonctions de api.ts n'aient pas à s'en occuper.
let jetonActuel: string | null = null;
let surSessionExpiree: (() => void) | null = null;

export function definirJeton(jeton: string | null) {
    jetonActuel = jeton;
}

/** Fonction appelée quand le serveur refuse notre jeton (401). */
export function definirSessionExpiree(fonction: (() => void) | null) {
    surSessionExpiree = fonction;
}

type Options = {
    methode?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    corps?: unknown;
    delaiMs?: number;
};

export async function requete<T>(chemin: string, options: Options = {}): Promise<T> {
    const { methode = 'GET', corps, delaiMs = DELAI_PAR_DEFAUT_MS } = options;

    if (!URL_API) {
        throw new ApiError("Adresse de l'API inconnue : définissez EXPO_PUBLIC_API_URL (voir .env.example).", 0);
    }

    const jeton = jetonActuel; // il peut changer pendant l'attente de la réponse

    // fetch n'a pas de délai d'attente : on l'annule nous-mêmes avec un AbortController.
    const controleur = new AbortController();
    const minuteur = setTimeout(() => controleur.abort(), delaiMs);

    let reponse: Response;
    let texte: string;
    try {
        reponse = await fetch(`${URL_API}${chemin}`, {
            method: methode,
            headers: {
                Accept: 'application/json',
                ...(corps !== undefined && { 'Content-Type': 'application/json' }),
                ...(jeton !== null && { Authorization: `Bearer ${jeton}` }),
            },
            body: corps !== undefined ? JSON.stringify(corps) : undefined,
            signal: controleur.signal,
        });
        texte = await reponse.text();
    } catch {
        throw new ApiError(
            controleur.signal.aborted
                ? 'Le serveur met trop de temps à répondre.'
                : `Impossible de joindre le serveur.${__DEV__ ? `\n(${URL_API} — l'API est-elle lancée avec « npm run api » ?)` : ''}`,
            0,
        );
    } finally {
        clearTimeout(minuteur);
    }

    let donnees: unknown = null;
    if (texte) {
        try {
            donnees = JSON.parse(texte);
        } catch {
            throw new ApiError('Réponse du serveur illisible.', reponse.status);
        }
    }

    if (!reponse.ok) {
        // Seulement si un jeton a été envoyé (sinon, c'est juste un mauvais mot de passe) et
        // s'il est toujours d'actualité (sinon, on s'est reconnecté entre-temps).
        if (reponse.status === 401 && jeton !== null && jeton === jetonActuel) surSessionExpiree?.();

        // L'API renvoie toujours { erreur: "..." } en cas d'échec.
        const message =
            donnees && typeof donnees === 'object' && 'erreur' in donnees && typeof donnees.erreur === 'string'
                ? donnees.erreur
                : `Erreur ${reponse.status}`;
        throw new ApiError(message, reponse.status);
    }

    return donnees as T;
}
