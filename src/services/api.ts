// Les appels à l'API du parc matériel (voir server/).
// Chaque fonction correspond à une route REST et décrit le type de sa réponse.
import { requete } from '@/services/http';

export { ApiError } from '@/services/http';

export type Statut = 'disponible' | 'loue' | 'maintenance';
export type Categorie = 'BTP' | 'Agricole' | 'Manutention';

export interface Engin {
    id: string;
    nom: string;
    marque: string;
    categorie: Categorie;
    statut: Statut;
    prixJour: number;
    heuresMoteur: number;
    agence: string;
}

export interface Reservation {
    id: string;
    enginId: string;
    jours: number;
    total: number;
    /** Date ISO 8601 (UTC) de la réservation. */
    creeLe: string;
    /** Date ISO 8601 du retour, ou null si la location est en cours. */
    renduLe: string | null;
}

/** Réservation renvoyée par /api/reservations : avec le nom de l'engin. */
export interface ReservationDetaillee extends Reservation {
    enginNom: string;
}

/** L'utilisateur connecté. */
export interface Profil {
    id: string;
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    poste: string;
    agence: string;
    /** Date ISO 8601 (UTC) de création du compte. */
    creeLe: string;
}

/** POST /api/connexion — 401 si l'e-mail ou le mot de passe est faux. */
export function envoyerConnexion(email: string, motDePasse: string): Promise<{ jeton: string; profil: Profil }> {
    return requete('/api/connexion', { methode: 'POST', corps: { email, motDePasse } });
}

/** POST /api/deconnexion — le jeton actuel ne sera plus accepté. */
export function envoyerDeconnexion(): Promise<null> {
    return requete('/api/deconnexion', { methode: 'POST' });
}

/** GET /api/engins */
export function getEngins(): Promise<Engin[]> {
    return requete<Engin[]>('/api/engins');
}

/** GET /api/engins/:id — lève une ApiError 404 si l'engin n'existe pas. */
export function getEngin(id: string): Promise<Engin> {
    return requete<Engin>(`/api/engins/${encodeURIComponent(id)}`);
}

/** POST /api/engins/:id/reservations — le total est calculé par le serveur. */
export function reserverEngin(id: string, jours: number): Promise<Reservation> {
    return requete<Reservation>(`/api/engins/${encodeURIComponent(id)}/reservations`, {
        methode: 'POST',
        corps: { jours },
    });
}

/** GET /api/profil */
export function getProfil(): Promise<Profil> {
    return requete<Profil>('/api/profil');
}

/** GET /api/reservations — la plus récente en premier. */
export function getReservations(): Promise<ReservationDetaillee[]> {
    return requete<ReservationDetaillee[]>('/api/reservations');
}

/** POST /api/reservations/:id/retour — l'engin redevient disponible. 409 si déjà rendu. */
export function rendreReservation(id: string): Promise<ReservationDetaillee> {
    return requete<ReservationDetaillee>(`/api/reservations/${encodeURIComponent(id)}/retour`, {
        methode: 'POST',
    });
}
