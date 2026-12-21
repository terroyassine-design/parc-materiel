import { getEngins, type Engin } from '@/services/api';
import { useDonneesApi } from '@/hooks/useDonneesApi';

export function useEngins() {
    const { donnees: engins, ...etat } = useDonneesApi<Engin[]>(getEngins, []);
    return { engins, ...etat };
}
