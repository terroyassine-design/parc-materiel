import { dateFinPrevue, estEnRetard, grouperReservations } from '../reservations';
import type { ReservationDetaillee } from '@/services/api';

const creerReservation = (valeurs: Partial<ReservationDetaillee>): ReservationDetaillee => ({
    id: '0',
    enginId: '1',
    enginNom: 'Mini-pelle',
    jours: 3,
    total: 540,
    creeLe: '2026-12-10T08:00:00Z',
    renduLe: null,
    ...valeurs,
});

describe('dateFinPrevue', () => {
    it('ajoute le nombre de jours à la date de réservation', () => {
        expect(dateFinPrevue(creerReservation({ jours: 3 })).toISOString()).toBe('2026-12-13T08:00:00.000Z');
    });
});

describe('estEnRetard', () => {
    const reservation = creerReservation({ jours: 3 }); // fin prévue : 13 déc. 08:00 UTC

    it("n'est pas en retard avant la date de fin", () => {
        expect(estEnRetard(reservation, new Date('2026-12-13T07:59:00Z'))).toBe(false);
    });

    it('est en retard après la date de fin', () => {
        expect(estEnRetard(reservation, new Date('2026-12-13T08:01:00Z'))).toBe(true);
    });

    it("n'est jamais en retard une fois rendue", () => {
        const rendue = { ...reservation, renduLe: '2026-12-20T10:00:00Z' };
        expect(estEnRetard(rendue, new Date('2026-12-25T00:00:00Z'))).toBe(false);
    });
});

describe('grouperReservations', () => {
    it('sépare en cours et terminées en gardant l’ordre', () => {
        const sections = grouperReservations([
            creerReservation({ id: '3' }),
            creerReservation({ id: '2', renduLe: '2026-12-11T00:00:00Z' }),
            creerReservation({ id: '1' }),
        ]);
        expect(sections.map((s) => [s.titre, s.data.map((r) => r.id)])).toEqual([
            ['En cours', ['3', '1']],
            ['Terminées', ['2']],
        ]);
    });

    it('omet les sections vides', () => {
        expect(grouperReservations([creerReservation({ id: '1' })]).map((s) => s.titre)).toEqual(['En cours']);
        expect(grouperReservations([])).toEqual([]);
    });
});
