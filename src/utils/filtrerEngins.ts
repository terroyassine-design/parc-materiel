import type { Engin, Categorie } from '@/services/api';

export type Filtre = 'Tous' | Categorie;

export const normaliser = (texte: string) =>
    texte
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

export function filtrerEngins(engins: Engin[], categorie: Filtre, recherche: string): Engin[] {
    const texte = normaliser(recherche);
    return engins.filter((e) => {
        const bonneCategorie = categorie === 'Tous' || e.categorie === categorie;
        const correspond =
            texte === '' ||
            normaliser(e.nom).includes(texte) ||
            normaliser(e.marque).includes(texte);
        return bonneCategorie && correspond;
    });
}