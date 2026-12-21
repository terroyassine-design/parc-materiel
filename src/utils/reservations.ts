// Fonctions pures autour des réservations : faciles à tester, sans React ni réseau.
import type { ReservationDetaillee } from '@/services/api';

const UN_JOUR_MS = 24 * 60 * 60 * 1000;

export type SectionReservations = {
    titre: string;
    data: ReservationDetaillee[]; // « data » : nom imposé par SectionList
};

/** Date de fin prévue : date de réservation + nombre de jours. */
export function dateFinPrevue(reservation: Pick<ReservationDetaillee, 'creeLe' | 'jours'>): Date {
    return new Date(new Date(reservation.creeLe).getTime() + reservation.jours * UN_JOUR_MS);
}

/**
 * Une location est en retard si elle n'est pas rendue et que sa date de fin est dépassée.
 * `maintenant` est un paramètre (et pas `new Date()` en dur) pour pouvoir tester la fonction.
 */
export function estEnRetard(reservation: ReservationDetaillee, maintenant: Date = new Date()): boolean {
    return reservation.renduLe === null && dateFinPrevue(reservation).getTime() < maintenant.getTime();
}

/** Sépare les locations en cours des terminées, en gardant l'ordre reçu. Sections vides omises. */
export function grouperReservations(reservations: ReservationDetaillee[]): SectionReservations[] {
    const enCours = reservations.filter((r) => r.renduLe === null);
    const terminees = reservations.filter((r) => r.renduLe !== null);
    return [
        { titre: 'En cours', data: enCours },
        { titre: 'Terminées', data: terminees },
    ].filter((section) => section.data.length > 0);
}

/** « 10 déc. 2026 » */
export function formaterDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}
