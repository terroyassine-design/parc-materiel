import { View, Text } from 'react-native';
import { initiales } from '@/utils/profil';
import { creerStyles } from '@/theme/styles';

type Props = {
    nom: string;
    prenom: string;
    taille?: number;
};

/** Avatar rond avec les initiales (pas de photo pour l'instant). */
export default function Avatar({ nom, prenom, taille = 96 }: Props) {
    const styles = useStyles();
    return (
        // Décoratif : le nom complet est écrit juste à côté, inutile que le lecteur d'écran lise « CM ».
        <View
            style={[styles.rond, { width: taille, height: taille, borderRadius: taille / 2 }]}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
        >
            <Text style={[styles.initiales, { fontSize: taille * 0.38 }]} allowFontScaling={false}>
                {initiales(nom, prenom)}
            </Text>
        </View>
    );
}

const useStyles = creerStyles((c) => ({
    rond: { backgroundColor: c.primaire, justifyContent: 'center', alignItems: 'center' },
    initiales: { color: c.surCouleur, fontWeight: 'bold' },
}));
