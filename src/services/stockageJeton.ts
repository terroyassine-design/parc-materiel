// Garde le jeton de session sur l'appareil, pour rester connecté après la fermeture de l'app.
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const CLE = 'jeton-session';

// iOS et Android : stockage chiffré par le système (Keychain / Keystore).
// Web : SecureStore n'existe pas. localStorage n'est pas chiffré, acceptable pour le
// développement ; une vraie version web utiliserait plutôt un cookie HttpOnly.

export async function lireJeton(): Promise<string | null> {
    if (Platform.OS === 'web') return localStorage.getItem(CLE);
    return SecureStore.getItemAsync(CLE);
}

export async function enregistrerJeton(jeton: string): Promise<void> {
    if (Platform.OS === 'web') localStorage.setItem(CLE, jeton);
    else await SecureStore.setItemAsync(CLE, jeton);
}

export async function supprimerJeton(): Promise<void> {
    if (Platform.OS === 'web') localStorage.removeItem(CLE);
    else await SecureStore.deleteItemAsync(CLE);
}
