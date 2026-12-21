// La session de l'utilisateur, accessible depuis n'importe quel écran avec useSession().
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { envoyerConnexion, envoyerDeconnexion } from '@/services/api';
import { definirJeton, definirSessionExpiree } from '@/services/http';
import { enregistrerJeton, lireJeton, supprimerJeton } from '@/services/stockageJeton';

/** « chargement » : au démarrage, le temps de relire le jeton enregistré sur l'appareil. */
type Etat = 'chargement' | 'connecte' | 'deconnecte';

type Session = {
    etat: Etat;
    /** Vrai si l'utilisateur a été déconnecté par le serveur, et pas par son choix. */
    expiree: boolean;
    /** Lève une ApiError si les identifiants sont faux ou le serveur injoignable. */
    seConnecter: (email: string, motDePasse: string) => Promise<void>;
    seDeconnecter: () => void;
};

const SessionContext = createContext<Session | null>(null);

export function useSession(): Session {
    const session = use(SessionContext);
    if (!session) throw new Error('useSession doit être utilisé dans un <SessionProvider>.');
    return session;
}

// TEST : attente ajoutée à la connexion, pour observer le bouton en cours d'envoi puis la transition.
// Remettre 0 ensuite. Jamais active dans une app construite pour la production (__DEV__ est faux).
const DELAI_TEST_MS = __DEV__ ? 3000 : 0;

const signaler = (e: unknown) => {
    if (__DEV__) console.warn('[stockage du jeton]', e);
};

export function SessionProvider({ children }: { children: ReactNode }) {
    const [etat, setEtat] = useState<Etat>('chargement');
    const [expiree, setExpiree] = useState(false);

    // Il n'y a pas de navigation à faire ici : changer « etat » suffit, les Stack.Protected
    // de app/_layout.tsx affichent alors la connexion ou l'app.
    const oublierSession = useCallback((parLeServeur: boolean) => {
        definirJeton(null);
        supprimerJeton().catch(signaler);
        setExpiree(parLeServeur);
        setEtat('deconnecte');
    }, []);

    useEffect(() => {
        definirSessionExpiree(() => oublierSession(true));

        lireJeton()
            .catch((e: unknown) => {
                signaler(e);
                return null; // jeton illisible : il faudra se reconnecter
            })
            .then((jeton) => {
                definirJeton(jeton);
                // On ne vérifie pas le jeton ici : s'il a expiré, la première requête le dira (401).
                setEtat(jeton ? 'connecte' : 'deconnecte');
            });

        return () => definirSessionExpiree(null);
    }, [oublierSession]);

    const seConnecter = useCallback(async (email: string, motDePasse: string) => {
        if (DELAI_TEST_MS > 0) await new Promise((suite) => setTimeout(suite, DELAI_TEST_MS));
        const { jeton } = await envoyerConnexion(email, motDePasse);
        definirJeton(jeton);
        // Si l'enregistrement échoue, on est quand même connecté, jusqu'à la fermeture de l'app.
        await enregistrerJeton(jeton).catch(signaler);
        setExpiree(false);
        setEtat('connecte');
    }, []);

    const seDeconnecter = useCallback(() => {
        // On n'attend pas la réponse : sans réseau, on doit pouvoir se déconnecter quand même.
        envoyerDeconnexion().catch(() => {});
        oublierSession(false);
    }, [oublierSession]);

    const valeur = useMemo(
        () => ({ etat, expiree, seConnecter, seDeconnecter }),
        [etat, expiree, seConnecter, seDeconnecter],
    );
    return <SessionContext value={valeur}>{children}</SessionContext>;
}
