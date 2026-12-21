import { ScrollView, Pressable, Text } from 'react-native';
import type { Filtre } from '@/utils/filtrerEngins';
import { creerStyles } from '@/theme/styles';

const FILTRES: Filtre[] = ['Tous', 'BTP', 'Agricole', 'Manutention'];

type Props = {
    valeur: Filtre;
    onChange: (filtre: Filtre) => void;
};

export default function FiltreCategories({ valeur, onChange }: Props) {
    const styles = useStyles();
    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.rangee}
        >
            {FILTRES.map((filtre) => {
                const actif = filtre === valeur;
                return (
                    <Pressable
                        key={filtre}
                        onPress={() => onChange(filtre)}
                        style={[styles.puce, actif && styles.puceActive]}
                    >
                        <Text style={[styles.texte, actif && styles.texteActif]}>{filtre}</Text>
                    </Pressable>
                );
            })}
        </ScrollView>
    );
}

const useStyles = creerStyles((c) => ({
    rangee: { gap: 8, paddingBottom: 4 },
    puce: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: c.carte,
        borderWidth: 1,
        borderColor: c.bordureChamp,
    },
    puceActive: { backgroundColor: c.primaire, borderColor: c.primaire },
    texte: { color: c.texteSecondaire, fontWeight: '500' },
    texteActif: { color: c.surCouleur },
}));
