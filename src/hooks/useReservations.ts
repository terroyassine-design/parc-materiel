import { useCallback, useState } from 'react';
import { getReservations, rendreReservation, type ReservationDetaillee } from '@/services/api';
import { useDonneesApi } from '@/hooks/useDonneesApi';

export function useReservations() {
    const { donnees: reservations, setDonnees, ...etat } = useDonneesApi<ReservationDetaillee[]>(
        getReservations,
        [],
    );
    // id de la réservation en train d'être rendue (pour afficher un indicateur sur sa carte)
    const [idEnRetour, setIdEnRetour] = useState<string | null>(null);

    /** Rend l'engin. Lève l'erreur pour que l'écran puisse l'afficher. */
    const rendre = useCallback(
        async (id: string) => {
            setIdEnRetour(id);
            try {
                const misAJour = await rendreReservation(id);
                // On remplace la réservation par la version du serveur : pas besoin de tout recharger.
                setDonnees((liste) => liste.map((r) => (r.id === id ? misAJour : r)));
            } finally {
                setIdEnRetour(null);
            }
        },
        [setDonnees],
    );

    return { reservations, idEnRetour, rendre, ...etat };
}
