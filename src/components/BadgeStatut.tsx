import { View, Text, StyleSheet } from 'react-native';
import type { Statut } from '@/services/api';

const COULEURS: Record<Statut, string> = {
    disponible: '#2E7D32',
    loue: '#EF6C00',
    maintenance: '#C62828',
};

const LIBELLES: Record<Statut, string> = {
    disponible: 'Disponible',
    loue: 'Loué',
    maintenance: 'En maintenance',
};

type Props = { statut: Statut };

export default function BadgeStatut({ statut }: Props) {
    return (
        <View style={[styles.badge, { backgroundColor: COULEURS[statut] }]}>
            <Text style={styles.texte}>{LIBELLES[statut]}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        alignSelf: 'flex-start',
    },
    texte: { color: '#fff', fontSize: 12, fontWeight: '600' },
});