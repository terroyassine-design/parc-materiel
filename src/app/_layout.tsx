// Layout racine : une Stack qui contient les onglets, et les écrans affichés par-dessus.
// Un écran placé ici (et pas dans (tabs)/) recouvre tout : la barre d'onglets disparaît.
import { useEffect } from 'react';
import { SplashScreen, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SessionProvider, useSession } from '@/contexts/session';
import { useModeSombre } from '@/hooks/useModeSombre';
import { themeClair, themeSombre } from '@/theme/couleurs';
import { useOptionsEnTete } from '@/theme/styles';

// Si l'app s'ouvre directement sur /profil (lien, rechargement web), les onglets sont
// quand même placés dessous : le bouton retour fonctionne.
export const unstable_settings = { anchor: '(tabs)' };

// On garde l'écran de démarrage tant qu'on ne sait pas si l'utilisateur est connecté :
// sinon la page de connexion apparaîtrait une fraction de seconde à chaque ouverture.
SplashScreen.preventAutoHideAsync();

// Entre la connexion et l'app, un fondu : on ne va pas « plus loin » dans l'app (ce que dirait
// un glissement latéral), on change de contexte. Les autres écrans gardent l'animation normale.
const FONDU = { animation: 'fade', animationDuration: 350 } as const; // durée : iOS seulement

export default function RootLayout() {
    const modeSombre = useModeSombre();

    return (
        // Suit le réglage de l'appareil. Toute l'app lit le thème ici (voir theme/styles.ts) :
        // les en-têtes et le contenu des écrans changent donc toujours ensemble.
        <ThemeProvider value={modeSombre ? themeSombre : themeClair}>
            {/* « auto » : heure et batterie en clair sur fond sombre, et inversement. */}
            <StatusBar style="auto" />
            <SessionProvider>
                <Navigation />
            </SessionProvider>
        </ThemeProvider>
    );
}

// Composant séparé : useSession() ne marche qu'à l'intérieur de <SessionProvider>.
function Navigation() {
    const { etat } = useSession();
    const optionsEnTete = useOptionsEnTete();

    useEffect(() => {
        if (etat !== 'chargement') SplashScreen.hide();
    }, [etat]);

    if (etat === 'chargement') return null;

    const connecte = etat === 'connecte';
    return (
        // « minimal » : sur iOS, le bouton retour n'affiche que la flèche, sans titre.
        <Stack screenOptions={{ ...optionsEnTete, headerBackButtonDisplayMode: 'minimal' }}>
            {/* Les écrans d'un groupe dont le « guard » est faux n'existent plus : on ne peut pas
                y aller, même par un lien. Quand il change, Expo Router change d'écran tout seul.
                C'est du confort d'affichage : la vraie protection des données est dans l'API. */}
            <Stack.Protected guard={connecte}>
                {/* Pas d'en-tête ici : chaque onglet a déjà le sien, via sa propre Stack. */}
                <Stack.Screen name="(tabs)" options={{ headerShown: false, ...FONDU }} />
                <Stack.Screen name="engin/[id]" options={{ title: 'Détail' }} />
                <Stack.Screen name="profil" options={{ title: 'Mon profil' }} />
            </Stack.Protected>

            <Stack.Protected guard={!connecte}>
                <Stack.Screen name="connexion" options={{ title: 'Connexion', headerShown: false, ...FONDU }} />
            </Stack.Protected>
        </Stack>
    );
}
