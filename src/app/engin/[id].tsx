import { useEffect, useState } from 'react';
import { ScrollView, View, Text, Pressable, ActivityIndicator, Platform } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ApiError, getEngin, reserverEngin, type Engin } from '@/services/api';
import BadgeStatut from '@/components/BadgeStatut';
import CompteurJours from '@/components/CompteurJours';
import { afficherMessage } from '@/utils/dialogues';
import { creerStyles } from '@/theme/styles';

function Ligne({ libelle, valeur }: { libelle: string; valeur: string }) {
    const styles = useStyles();
    return (
        <View style={styles.ligne}>
            <Text style={styles.libelle}>{libelle}</Text>
            <Text style={styles.valeur}>{valeur}</Text>
        </View>
    );
}

export default function DetailEngin() {
    const styles = useStyles();
    const { bottom } = useSafeAreaInsets();
    const { id } = useLocalSearchParams<{ id: string }>();
    const [engin, setEngin] = useState<Engin | null>(null);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState<string | null>(null);
    const [jours, setJours] = useState(1);
    const [envoi, setEnvoi] = useState(false);
    // Estimation affichée ; le montant qui fait foi est celui renvoyé par le serveur.
    const total = engin ? engin.prixJour * jours : 0;

    // Incrémenter ce compteur relance le chargement (bouton « Réessayer », conflit 409).
    const [tentative, setTentative] = useState(0);

    useEffect(() => {
        // Si l'écran est quitté (ou relancé) avant la réponse, on ignore celle-ci :
        // sinon une vieille réponse lente pourrait écraser une plus récente.
        let actif = true;

        getEngin(id)
            .then((resultat) => {
                if (actif) setEngin(resultat);
            })
            .catch((e: unknown) => {
                if (!actif) return;
                if (e instanceof ApiError && e.status === 404) {
                    setEngin(null); // affiche « Engin introuvable »
                } else {
                    setErreur(e instanceof Error ? e.message : 'Erreur inconnue');
                }
            })
            .finally(() => {
                if (actif) setChargement(false);
            });

        return () => {
            actif = false;
        };
    }, [id, tentative]);

    const charger = () => {
        setChargement(true);
        setErreur(null);
        setTentative((n) => n + 1);
    };

    const reserver = async () => {
        if (!engin) return;
        setEnvoi(true);
        try {
            const reservation = await reserverEngin(engin.id, jours);
            setEnvoi(false);
            setEngin({ ...engin, statut: 'loue' });
            await afficherMessage(
                'Réservation confirmée',
                `${engin.nom} réservé pour ${jours} ${jours > 1 ? 'jours' : 'jour'}.\nTotal : ${reservation.total.toLocaleString('fr-FR')} €\n\nRetrouvez-la dans l'onglet Réservations.`,
            );
            router.back();
        } catch (e) {
            setEnvoi(false);
            await afficherMessage('Réservation impossible', e instanceof Error ? e.message : 'Erreur inconnue');
            // 409 : quelqu'un a réservé avant nous → on recharge pour afficher le vrai statut.
            if (e instanceof ApiError && e.status === 409) charger();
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
                <Pressable onPress={() => charger()} style={styles.bouton}>
                    <Text style={styles.boutonTexte}>Réessayer</Text>
                </Pressable>
            </View>
        );
    }

    if (!engin) {
        return (
            <View style={styles.centre}>
                <Text style={styles.vide}>Engin introuvable.</Text>
            </View>
        );
    }

    const disponible = engin.statut === 'disponible';

    return (
        <ScrollView
            contentInsetAdjustmentBehavior="automatic"
            // Sur iOS, contentInsetAdjustmentBehavior laisse déjà la place de la barre du bas.
            // Sur Android, il faut l'ajouter pour que la barre de navigation ne cache pas le bouton.
            contentContainerStyle={[styles.contenu, Platform.OS === 'android' && { paddingBottom: 16 + bottom }]}
        >
            <Stack.Screen options={{ title: engin.nom }} />

            <View style={styles.carte}>
                <Text style={styles.titre}>{engin.nom}</Text>
                <BadgeStatut statut={engin.statut} />

                <View style={styles.infos}>
                    <Ligne libelle="Marque" valeur={engin.marque} />
                    <Ligne libelle="Catégorie" valeur={engin.categorie} />
                    <Ligne libelle="Agence" valeur={engin.agence} />
                    <Ligne libelle="Heures moteur" valeur={`${engin.heuresMoteur.toLocaleString('fr-FR')} h`} />
                    <Ligne libelle="Prix" valeur={`${engin.prixJour.toLocaleString('fr-FR')} € / jour`} />
                </View>
            </View>

            <View style={styles.carte}>
                <Text style={styles.sousTitre}>Réserver cet engin</Text>

                {disponible ? (
                    <>
                        <CompteurJours valeur={jours} onChange={setJours} desactive={envoi} />

                        <View style={styles.ligneTotal}>
                            <Text style={styles.libelle}>Total estimé</Text>
                            <Text style={styles.total}>{total.toLocaleString('fr-FR')} €</Text>
                        </View>

                        <Pressable
                            onPress={reserver}
                            disabled={envoi}
                            style={[styles.boutonReserver, envoi && styles.boutonReserverInactif]}
                        >
                            {envoi ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.boutonTexte}>Réserver</Text>
                            )}
                        </Pressable>
                    </>
                ) : (
                    <Text style={styles.indispo}>
                        Cet engin n&apos;est pas disponible à la réservation.
                    </Text>
                )}
            </View>
        </ScrollView>
    );
}

const useStyles = creerStyles((c) => ({
    centre: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    contenu: { padding: 16, backgroundColor: c.fond, flexGrow: 1, gap: 16 },
    carte: {
        backgroundColor: c.carte,
        borderRadius: 12,
        padding: 20,
        borderWidth: 1,
        borderColor: c.bordure,
        gap: 10,
    },
    titre: { color: c.texte, fontSize: 22, fontWeight: 'bold' },
    infos: { marginTop: 8 },
    ligne: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderColor: c.separateur,
    },
    libelle: { color: c.texteDiscret },
    valeur: { color: c.texte, fontWeight: '600' },
    erreur: { color: c.danger, fontSize: 16, textAlign: 'center', marginBottom: 16 },
    bouton: { backgroundColor: c.primaire, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
    boutonTexte: { color: c.surCouleur, fontWeight: 'bold' },
    vide: { color: c.texteDiscret, fontSize: 16 },
    sousTitre: { color: c.texte, fontSize: 18, fontWeight: 'bold' },
    ligneTotal: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,
        borderTopWidth: 1,
        borderColor: c.separateur,
    },
    total: { fontSize: 22, fontWeight: 'bold', color: c.accent },
    indispo: { color: c.danger },
    boutonReserver: {
        backgroundColor: c.succes,
        borderRadius: 10,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 4,
    },
    boutonReserverInactif: { backgroundColor: c.inactif },
}));
