import { StyleSheet } from 'react-native';
import { useTheme } from 'expo-router';
import { clair, sombre, type Couleurs } from '@/theme/couleurs';

// Ce que StyleSheet.create accepte : { nomDuStyle: { color: …, padding: … } }
type Styles = Parameters<typeof StyleSheet.create>[0];

/**
 * Les couleurs du thème actif, pour les props qui ne passent pas par un style
 * (tintColor, placeholderTextColor…).
 * Le thème vient du ThemeProvider de app/_layout.tsx : un seul endroit décide clair ou sombre.
 */
export function useCouleurs(): Couleurs {
    return useTheme().dark ? sombre : clair;
}

/**
 * En-tête fondu dans la page (même couleur, pas de trait), à donner en screenOptions à chaque
 * Stack. C'est un hook, car les couleurs dépendent du thème.
 */
export function useOptionsEnTete() {
    const c = useCouleurs();
    return {
        headerStyle: { backgroundColor: c.fond },
        headerShadowVisible: false,
        headerTintColor: c.accent, // bouton retour
        headerTitleStyle: { color: c.texte, fontWeight: 'bold' },
    } as const;
}

/**
 * Comme StyleSheet.create, mais les styles dépendent du thème. Renvoie un hook :
 *
 *     const useStyles = creerStyles((c) => ({ titre: { color: c.texte } }));
 *     // dans le composant :
 *     const styles = useStyles();
 *
 * Les deux versions sont créées une seule fois, au chargement du fichier : changer de
 * thème revient à choisir l'une ou l'autre, sans rien recalculer à chaque rendu.
 */
export function creerStyles<T extends Styles>(fabrique: (c: Couleurs) => T & Styles): () => Readonly<T> {
    const stylesClairs = StyleSheet.create<T>(fabrique(clair));
    const stylesSombres = StyleSheet.create<T>(fabrique(sombre));

    return function useStyles() {
        return useTheme().dark ? stylesSombres : stylesClairs;
    };
}
