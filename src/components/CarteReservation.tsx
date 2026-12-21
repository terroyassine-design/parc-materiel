import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import type { ReservationDetaillee } from '@/services/api';
import { dateFinPrevue, estEnRetard, formaterDate } from '@/utils/reservations';
import { creerStyles, useCouleurs } from '@/theme/styles';

type Props = {
    reservation: ReservationDetaillee;
    enRetour: boolean;
    onRendre: () => void;
};

type Etat = { libelle: string; couleur: string };

function etatDe(reservation: ReservationDetaillee): Etat {
    if (reservation.renduLe !== null) return { libelle: 'Rendu', couleur: '#6B7280' };
    if (estEnRetard(reservation)) return { libelle: 'En retard', couleur: '#C62828' };
    return { libelle: 'En cours', couleur: '#1565C0' };
}

export default function CarteReservation({ reservation, enRetour, onRendre }: Props) {
    const styles = useStyles();
    const couleurs = useCouleurs();
    const etat = etatDe(reservation);
    const terminee = reservation.renduLe !== null;
    const { jours } = reservation;

    return (
        <View style={[styles.carte, terminee && styles.carteTerminee]}>
            <View style={styles.entete}>
                <Text style={styles.nom}>{reservation.enginNom}</Text>
                <View style={[styles.badge, { backgroundColor: etat.couleur }]}>
                    <Text style={styles.badgeTexte}>{etat.libelle}</Text>
                </View>
            </View>

            <Text style={styles.periode}>
                Du {formaterDate(reservation.creeLe)} au {formaterDate(dateFinPrevue(reservation))}
                {' · '}
                {jours} {jours > 1 ? 'jours' : 'jour'}
            </Text>

            {reservation.renduLe !== null && (
                <Text style={styles.detail}>Rendu le {formaterDate(reservation.renduLe)}</Text>
            )}

            <View style={styles.pied}>
                <Text style={styles.total}>{reservation.total.toLocaleString('fr-FR')} €</Text>

                {!terminee && (
                    <Pressable
                        onPress={onRendre}
                        disabled={enRetour}
                        style={({ pressed }) => [styles.bouton, (pressed || enRetour) && styles.boutonAppuye]}
                        accessibilityRole="button"
                        accessibilityLabel={`Rendre ${reservation.enginNom}`}
                    >
                        {enRetour ? (
                            <ActivityIndicator size="small" color={couleurs.accent} />
                        ) : (
                            <Text style={styles.boutonTexte}>Rendre l&apos;engin</Text>
                        )}
                    </Pressable>
                )}
            </View>
        </View>
    );
}

const useStyles = creerStyles((c) => ({
    carte: {
        backgroundColor: c.carte,
        padding: 14,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: c.bordure,
        gap: 6,
    },
    carteTerminee: { backgroundColor: c.carteAttenuee },
    entete: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
    nom: { color: c.texte, fontWeight: '600', fontSize: 16, flexShrink: 1 },
    badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
    badgeTexte: { color: c.surCouleur, fontSize: 12, fontWeight: '600' },
    periode: { color: c.texteSecondaire },
    detail: { color: c.texteDiscret },
    pied: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 6,
    },
    total: { color: c.accent, fontWeight: 'bold', fontSize: 16 },
    bouton: {
        minWidth: 130,
        minHeight: 40,
        paddingHorizontal: 14,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: c.accent,
        justifyContent: 'center',
        alignItems: 'center',
    },
    boutonAppuye: { opacity: 0.6 },
    boutonTexte: { color: c.accent, fontWeight: '600' },
}));
