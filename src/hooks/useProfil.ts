import { getProfil, getReservations, type Profil } from '@/services/api';
import { useDonneesApi } from '@/hooks/useDonneesApi';
import { resumerLocations, type ResumeLocations } from '@/utils/profil';

type DonneesProfil = { profil: Profil; locations: ResumeLocations };

// Définie hors du hook pour rester stable d'un rendu à l'autre (voir useDonneesApi).
async function chargerProfil(): Promise<DonneesProfil> {
    // Promise.all : les deux requêtes partent en même temps au lieu de s'attendre.
    const [profil, reservations] = await Promise.all([getProfil(), getReservations()]);
    return { profil, locations: resumerLocations(reservations) };
}

export function useProfil() {
    return useDonneesApi<DonneesProfil | null>(chargerProfil, null);
}
