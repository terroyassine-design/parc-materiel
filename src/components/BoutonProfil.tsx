import { Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCouleurs } from '@/theme/styles';

/** Bouton en haut à droite de l'écran Parc : ouvre la page profil. */
export default function BoutonProfil() {
    const couleurs = useCouleurs();
    return (
        <Pressable
            onPress={() => router.push('/profil')}
            hitSlop={8}
            style={({ pressed }) => [styles.bouton, pressed && styles.appuye]}
            accessibilityRole="button"
            accessibilityLabel="Mon profil"
        >
            {/* SF Symbols sur iOS, Material Symbols sur Android et le web : les noms diffèrent. */}
            <SymbolView
                name={{ ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' }}
                size={28}
                tintColor={couleurs.accent}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    bouton: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
    appuye: { opacity: 0.5 },
});
