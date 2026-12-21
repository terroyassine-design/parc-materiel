import { View } from 'react-native';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { Categorie } from '@/services/api';
import { creerStyles, useCouleurs } from '@/theme/styles';

// Record<Categorie, …> : si on ajoute une catégorie, TypeScript oblige à lui donner une icône.
// SF Symbols n'a pas de tracteur ni de pelle : sur iOS, on prend le symbole le plus parlant.
const ICONES: Record<Categorie, SymbolViewProps['name']> = {
    BTP: { ios: 'hammer.fill', android: 'front_loader', web: 'front_loader' },
    Agricole: { ios: 'leaf.fill', android: 'agriculture', web: 'agriculture' },
    Manutention: { ios: 'shippingbox.fill', android: 'forklift', web: 'forklift' },
};

type Props = { categorie: Categorie };

/** Icône de la catégorie d'un engin, dans un carré arrondi. */
export default function PastilleCategorie({ categorie }: Props) {
    const styles = useStyles();
    const couleurs = useCouleurs();
    return (
        // Décoratif : la catégorie est aussi écrite sur la carte, inutile de la lire deux fois.
        <View style={styles.pastille} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <SymbolView name={ICONES[categorie]} size={28} tintColor={couleurs.accent} />
        </View>
    );
}

const useStyles = creerStyles((c) => ({
    pastille: {
        width: 52,
        height: 52,
        borderRadius: 12,
        backgroundColor: c.accentAttenue,
        justifyContent: 'center',
        alignItems: 'center',
    },
}));
