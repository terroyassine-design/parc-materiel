// Fonctions pures de la page profil.
import type { Profil, ReservationDetaillee } from '@/services/api';
import { estEnRetard } from '@/utils/reservations';

/** « CM » pour Camille Martin. */
export function initiales(nom: string, prenom: string): string {
    return (prenom.trim().charAt(0) + nom.trim().charAt(0)).toLocaleUpperCase('fr-FR');
}

/** « MARTIN Camille » */
export function nomComplet({ nom, prenom }: Pick<Profil, 'nom' | 'prenom'>): string {
    return `${nom.toLocaleUpperCase('fr-FR')} ${prenom}`;
}

export type ResumeLocations = {
    /** Toutes les locations non rendues, retards compris (comme l'onglet Réservations). */
    enCours: number;
    enRetard: number;
    terminees: number;
};

export function resumerLocations(
    reservations: ReservationDetaillee[],
    maintenant: Date = new Date(),
): ResumeLocations {
    const enCours = reservations.filter((r) => r.renduLe === null);
    return {
        enCours: enCours.length,
        enRetard: enCours.filter((r) => estEnRetard(r, maintenant)).length,
        terminees: reservations.length - enCours.length,
    };
}
