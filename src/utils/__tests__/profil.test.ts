import { initiales, nomComplet, resumerLocations } from '../profil';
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

describe('initiales et nomComplet', () => {
    it('met les initiales en majuscules, prénom en premier', () => {
        expect(initiales('martin', 'camille')).toBe('CM');
        expect(initiales('Durand', 'élodie')).toBe('ÉD');
    });

    it('affiche le NOM en majuscules puis le prénom', () => {
        expect(nomComplet({ nom: 'Lefèvre', prenom: 'Camille' })).toBe('LEFÈVRE Camille');
    });
});

describe('resumerLocations', () => {
    it('compte les locations en cours (retards compris) et terminées', () => {
        const reservations = [
            creerReservation({ id: '1', jours: 3 }), // fin le 13 : en retard
            creerReservation({ id: '2', jours: 10 }), // fin le 20 : dans les temps
            creerReservation({ id: '3', renduLe: '2026-12-11T08:00:00Z' }),
        ];
        expect(resumerLocations(reservations, new Date('2026-12-15T08:00:00Z'))).toEqual({
            enCours: 2,
            enRetard: 1,
            terminees: 1,
        });
    });

    it('renvoie des zéros sans réservation', () => {
        expect(resumerLocations([])).toEqual({ enCours: 0, enRetard: 0, terminees: 0 });
    });
});
