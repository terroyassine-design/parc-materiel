import { useCallback, useRef, useState } from 'react';

/**
 * Les trois façons de charger, chacune avec son propre retour visuel :
 * - initial    : spinner plein écran (premier affichage, bouton « Réessayer »)
 * - tirer      : spinner du pull-to-refresh, seulement quand l'utilisateur tire la liste
 * - silencieux : aucun indicateur ; la liste se met à jour toute seule (retour sur l'écran).
 *                En cas d'échec, on garde les données déjà affichées plutôt qu'un écran d'erreur.
 */
type Mode = 'initial' | 'tirer' | 'silencieux';

/**
 * Charge des données depuis l'API et gère chargement / rafraîchissement / erreur.
 * @param charger fonction stable (définie hors du composant, ex. getEngins) qui appelle l'API
 * @param valeurInitiale valeur avant le premier chargement (ex. [])
 */
export function useDonneesApi<T>(charger: () => Promise<T>, valeurInitiale: T) {
    const [donnees, setDonnees] = useState<T>(valeurInitiale);
    const [chargement, setChargement] = useState(true);
    const [rafraichissement, setRafraichissement] = useState(false);
    const [erreur, setErreur] = useState<string | null>(null);
    // Une ref et pas un state : savoir si on a déjà des données ne doit pas provoquer de rendu.
    const dejaCharge = useRef(false);

    const executer = useCallback(
        async (mode: Mode) => {
            if (mode === 'initial') {
                setChargement(true);
                setErreur(null);
            } else if (mode === 'tirer') {
                setRafraichissement(true);
            }

            try {
                setDonnees(await charger());
                setErreur(null);
                dejaCharge.current = true;
            } catch (e) {
                const message = e instanceof Error ? e.message : 'Erreur inconnue';
                if (mode === 'silencieux' && dejaCharge.current) {
                    // On a déjà une liste à l'écran : mieux vaut la garder que tout remplacer par une erreur.
                    if (__DEV__) console.warn('[actualisation silencieuse]', message);
                } else {
                    setErreur(message);
                }
            } finally {
                // Le tout premier chargement peut être silencieux (premier focus) : on coupe
                // toujours le spinner plein écran, mais seul le mode « tirer » touche au sien.
                setChargement(false);
                if (mode === 'tirer') setRafraichissement(false);
            }
        },
        [charger],
    );

    const recharger = useCallback(() => executer('initial'), [executer]);
    const rafraichir = useCallback(() => executer('tirer'), [executer]);
    const actualiser = useCallback(() => executer('silencieux'), [executer]);

    return { donnees, setDonnees, chargement, rafraichissement, erreur, recharger, rafraichir, actualiser };
}
