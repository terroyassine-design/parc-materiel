import { View, Text, Pressable } from 'react-native';
import { creerStyles } from '@/theme/styles';

type Props = {
    valeur: number;
    onChange: (valeur: number) => void;
    min?: number;
    max?: number;
    desactive?: boolean;
};

export default function CompteurJours({ valeur, onChange, min = 1, max = 30, desactive = false }: Props) {
    const styles = useStyles();
    const peutDiminuer = !desactive && valeur > min;
    const peutAugmenter = !desactive && valeur < max;

    return (
        <View style={styles.rangee}>
            <Pressable
                onPress={() => onChange(valeur - 1)}
                disabled={!peutDiminuer}
                style={[styles.bouton, !peutDiminuer && styles.boutonInactif]}
                accessibilityLabel="Retirer un jour"
            >
                <Text style={styles.signe}>−</Text>
            </Pressable>

            <Text style={styles.valeur}>
                {valeur} {valeur > 1 ? 'jours' : 'jour'}
            </Text>

            <Pressable
                onPress={() => onChange(valeur + 1)}
                disabled={!peutAugmenter}
                style={[styles.bouton, !peutAugmenter && styles.boutonInactif]}
                accessibilityLabel="Ajouter un jour"
            >
                <Text style={styles.signe}>+</Text>
            </Pressable>
        </View>
    );
}

const useStyles = creerStyles((c) => ({
    rangee: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    bouton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: c.primaire,
        justifyContent: 'center',
        alignItems: 'center',
    },
    boutonInactif: { backgroundColor: c.inactif },
    signe: { color: c.surCouleur, fontSize: 22, fontWeight: 'bold' },
    valeur: { color: c.texte, fontSize: 18, fontWeight: '600' },
}));
