import { useSyncExternalStore } from 'react';
import { useColorScheme } from 'react-native';

const neRienEcouter = () => () => {};

/**
 * Vrai si l'appareil est réglé en mode sombre. Se met à jour tout seul si le réglage change.
 *
 * Cas du web : le HTML est d'abord généré par le serveur, qui ne connaît pas la préférence de
 * l'appareil. Le premier rendu du navigateur doit être identique à ce HTML (donc clair), sinon
 * React signale une erreur d'hydratation et garde de mauvaises couleurs. useSyncExternalStore
 * donne `false` pendant ce premier rendu, puis `true`. Sur iOS et Android : `true` tout de suite.
 */
export function useModeSombre(): boolean {
    const hydrate = useSyncExternalStore(neRienEcouter, () => true, () => false);
    const preference = useColorScheme();
    return hydrate && preference === 'dark';
}
