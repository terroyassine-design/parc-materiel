import { useCallback, useMemo } from 'react';
import { View, Text, SectionList, ActivityIndicator, Pressable } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import CarteReservation from '@/components/CarteReservation';
import { useReservations } from '@/hooks/useReservations';
import { ApiError, type ReservationDetaillee } from '@/services/api';
import { grouperReservations } from '@/utils/reservations';
import { afficherMessage, confirmer } from '@/utils/dialogues';
import { creerStyles } from '@/theme/styles';

export default function MesReservations() {
    const styles = useStyles();
    const { reservations, chargement, rafraichissement, erreur, idEnRetour, recharger, rafraichir, actualiser, rendre } =
        useReservations();

    // Les onglets restent montés : on recharge à chaque fois que l'onglet redevient visible,
    // pour voir une réservation faite depuis l'onglet « Parc ». En silence : pas de spinner.
    useFocusEffect(
        useCallback(() => {
            actualiser();
        }, [actualiser]),
    );

    const sections = useMemo(() => grouperReservations(reservations), [reservations]);

    const demanderRetour = async (reservation: ReservationDetaillee) => {
        const ok = await confirmer(
            "Rendre l'engin ?",
            `${reservation.enginNom} redeviendra disponible à la location.`,
            'Rendre',
        );
        if (!ok) return;

        try {
            await rendre(reservation.id);
        } catch (e) {
            await afficherMessage('Retour impossible', e instanceof Error ? e.message : 'Erreur inconnue');
            // 409 : déjà rendu (depuis un autre appareil ?) → on resynchronise la liste.
            if (e instanceof ApiError && e.status === 409) actualiser();
        }
    };

    if (chargement) {
        return (
            <View style={styles.centre}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    if (erreur) {
        return (
            <View style={styles.centre}>
                <Text style={styles.erreur}>{erreur}</Text>
                <Pressable onPress={() => recharger()} style={styles.bouton}>
                    <Text style={styles.boutonTexte}>Réessayer</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <SectionList
            sections={sections}
            keyExtractor={(item) => item.id}
            style={styles.fond}
            contentContainerStyle={styles.liste}
            contentInsetAdjustmentBehavior="automatic"
            stickySectionHeadersEnabled={false}
            refreshing={rafraichissement}
            onRefresh={rafraichir}
            renderSectionHeader={({ section }) => (
                <Text style={styles.titreSection}>
                    {section.titre} ({section.data.length})
                </Text>
            )}
            renderItem={({ item }) => (
                <CarteReservation
                    reservation={item}
                    enRetour={idEnRetour === item.id}
                    onRendre={() => demanderRetour(item)}
                />
            )}
            ItemSeparatorComponent={() => <View style={styles.separateur} />}
            ListEmptyComponent={
                <View style={styles.vide}>
                    <Text style={styles.videTitre}>Aucune réservation</Text>
                    <Text style={styles.videTexte}>Choisissez un engin disponible dans le parc pour le réserver.</Text>
                    <Pressable onPress={() => router.navigate('/')} style={styles.bouton}>
                        <Text style={styles.boutonTexte}>Voir le parc</Text>
                    </Pressable>
                </View>
            }
        />
    );
}

const useStyles = creerStyles((c) => ({
    centre: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    erreur: { color: c.danger, fontSize: 16, textAlign: 'center', marginBottom: 16 },
    bouton: { backgroundColor: c.primaire, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
    boutonTexte: { color: c.surCouleur, fontWeight: 'bold' },
    fond: { backgroundColor: c.fond },
    liste: { padding: 16, flexGrow: 1 },
    titreSection: {
        fontSize: 13,
        fontWeight: '600',
        color: c.texteDiscret,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginTop: 8,
        marginBottom: 8,
    },
    separateur: { height: 12 },
    vide: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8, paddingVertical: 48 },
    videTitre: { color: c.texte, fontSize: 18, fontWeight: '600' },
    videTexte: { color: c.texteDiscret, textAlign: 'center', marginBottom: 8 },
}));
