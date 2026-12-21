import { View, Text, Pressable } from 'react-native';
import { SymbolView } from 'expo-symbols';
import type { Engin } from '@/services/api';
import BadgeStatut from '@/components/BadgeStatut';
import PastilleCategorie from '@/components/PastilleCategorie';
import { creerStyles, useCouleurs } from '@/theme/styles';

type Props = {
    engin: Engin;
    onPress: () => void;
};

export default function CarteEngin({ engin, onPress }: Props) {
    const styles = useStyles();
    const couleurs = useCouleurs();
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [styles.carte, pressed && styles.carteAppuyee]}
        >
            <PastilleCategorie categorie={engin.categorie} />

            <View style={styles.contenu}>
                <View style={styles.entete}>
                    <Text style={styles.nom}>{engin.nom}</Text>
                    <Text style={styles.prix}>{engin.prixJour} € / jour</Text>
                </View>

                <Text style={styles.marque}>
                    {engin.marque} · {engin.categorie}
                </Text>

                <View style={styles.pied}>
                    <View style={styles.lieu}>
                        <SymbolView
                            name={{ ios: 'mappin.and.ellipse', android: 'location_on', web: 'location_on' }}
                            size={16}
                            tintColor={couleurs.texteDiscret}
                        />
                        <Text style={styles.agence}>{engin.agence}</Text>
                    </View>
                    <BadgeStatut statut={engin.statut} />
                </View>
            </View>
        </Pressable>
    );
}

const useStyles = creerStyles((c) => ({
    carte: {
        flexDirection: 'row',
        gap: 12,
        backgroundColor: c.carte,
        padding: 14,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: c.bordure,
    },
    carteAppuyee: { opacity: 0.6 },
    contenu: { flex: 1 }, // prend la largeur laissée par la pastille
    entete: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
    nom: { color: c.texte, fontWeight: '600', fontSize: 16, flexShrink: 1 },
    prix: { color: c.accent, fontWeight: 'bold' },
    marque: { color: c.texteSecondaire, marginTop: 2 },
    pied: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
    },
    lieu: { flexDirection: 'row', alignItems: 'center', gap: 4, flexShrink: 1 },
    agence: { color: c.texteDiscret, flexShrink: 1 },
}));
