import { filtrerEngins, normaliser } from '../filtrerEngins';
import type { Engin } from '@/services/api';

// Fabrique un engin de test : on ne précise que ce qui compte pour le test.
const creerEngin = (valeurs: Partial<Engin>): Engin => ({
    id: '0',
    nom: 'Engin',
    marque: 'Marque',
    categorie: 'BTP',
    statut: 'disponible',
    prixJour: 100,
    heuresMoteur: 0,
    agence: 'Compiègne',
    ...valeurs,
});

const ENGINS: Engin[] = [
    creerEngin({ id: '1', nom: 'Mini-pelle 2,5 t', marque: 'Kubota', categorie: 'BTP' }),
    creerEngin({ id: '2', nom: 'Tracteur 120 ch', marque: 'John Deere', categorie: 'Agricole' }),
    creerEngin({ id: '3', nom: 'Chariot élévateur 3 t', marque: 'Manitou', categorie: 'Manutention' }),
    creerEngin({ id: '4', nom: 'Pelle sur pneus 15 t', marque: 'Volvo', categorie: 'BTP' }),
];

// Récupère seulement les id, pour des comparaisons lisibles.
const ids = (engins: Engin[]) => engins.map((e) => e.id);

describe('normaliser', () => {
    it('met en minuscules, retire les accents et les espaces autour', () => {
        expect(normaliser('  Élévateur ')).toBe('elevateur');
    });
});

describe('filtrerEngins', () => {
    it('renvoie tous les engins avec « Tous » et une recherche vide', () => {
        expect(ids(filtrerEngins(ENGINS, 'Tous', ''))).toEqual(['1', '2', '3', '4']);
    });

    it('filtre par catégorie', () => {
        expect(ids(filtrerEngins(ENGINS, 'BTP', ''))).toEqual(['1', '4']);
    });

    it('cherche dans le nom sans tenir compte des majuscules', () => {
        expect(ids(filtrerEngins(ENGINS, 'Tous', 'PELLE'))).toEqual(['1', '4']);
    });

    it('cherche aussi dans la marque', () => {
        expect(ids(filtrerEngins(ENGINS, 'Tous', 'kubota'))).toEqual(['1']);
    });

    it('ignore les accents', () => {
        expect(ids(filtrerEngins(ENGINS, 'Tous', 'elevateur'))).toEqual(['3']);
    });

    it('ignore les espaces autour de la recherche', () => {
        expect(ids(filtrerEngins(ENGINS, 'Tous', '   tracteur  '))).toEqual(['2']);
    });

    it('combine la catégorie et la recherche', () => {
        expect(ids(filtrerEngins(ENGINS, 'BTP', 'volvo'))).toEqual(['4']);
        expect(filtrerEngins(ENGINS, 'Agricole', 'pelle')).toEqual([]);
    });

    it('ne modifie pas la liste reçue', () => {
        const copie = [...ENGINS];
        filtrerEngins(ENGINS, 'BTP', 'pelle');
        expect(ENGINS).toEqual(copie);
    });
});