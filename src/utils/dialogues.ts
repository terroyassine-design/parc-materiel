// Boîtes de dialogue qui marchent partout.
// Sur le web, Alert.alert de React Native ne fait rien (react-native-web ne l'implémente pas) :
// on y utilise donc window.alert / window.confirm du navigateur.
import { Alert, Platform } from 'react-native';

/** Affiche un message ; la promesse se résout quand l'utilisateur ferme la boîte. */
export function afficherMessage(titre: string, message: string): Promise<void> {
    if (Platform.OS === 'web') {
        window.alert(`${titre}\n\n${message}`);
        return Promise.resolve();
    }
    return new Promise((resolve) => {
        Alert.alert(titre, message, [{ text: 'OK', onPress: () => resolve() }], {
            cancelable: true,
            onDismiss: () => resolve(), // Android : appui en dehors de la boîte
        });
    });
}

/** Demande une confirmation ; résout `true` si l'utilisateur valide. */
export function confirmer(titre: string, message: string, libelleValider: string): Promise<boolean> {
    if (Platform.OS === 'web') {
        return Promise.resolve(window.confirm(`${titre}\n\n${message}`));
    }
    return new Promise((resolve) => {
        Alert.alert(
            titre,
            message,
            [
                { text: 'Annuler', style: 'cancel', onPress: () => resolve(false) },
                { text: libelleValider, style: 'destructive', onPress: () => resolve(true) },
            ],
            { cancelable: true, onDismiss: () => resolve(false) },
        );
    });
}
