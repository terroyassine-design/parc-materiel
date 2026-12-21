import { useCallback } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Avatar from '@/components/Avatar';
import { useSession } from '@/contexts/session';
import { useProfil } from '@/hooks/useProfil';
import { confirmer } from '@/utils/dialogues';
import { nomComplet } from '@/utils/profil';
import { formaterDate } from '@/utils/reservations';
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

function Compteur({ libelle, valeur, alerte = false }: { libelle: string; valeur: number; alerte?: boolean }) {
    const styles = useStyles();
    return (
        <View style={styles.compteur} accessible accessibilityLabel={`${libelle} : ${valeur}`}>
            <Text style={[styles.nombre, alerte && styles.nombreAlerte]}>{valeur}</Text>
            <Text style={styles.libelle}>{libelle}</Text>
        </View>
    );
}

export default function PageProfil() {
    const styles = useStyles();
    const { donnees, chargement, rafraichissement, erreur, recharger, rafraichir, actualiser } = useProfil();
    // Hauteur occupée en bas par le système : barre d'accueil iOS, barre de navigation Android.
    const { bottom } = useSafeAreaInsets();
    const { seDeconnecter } = useSession();

    // Même principe que les autres écrans : mise à jour silencieuse à chaque retour.
    useFocusEffect(
        useCallback(() => {
            actualiser();
        }, [actualiser]),
    );

    const demanderDeconnexion = async () => {
        const ok = await confirmer(
            'Se déconnecter ?',
            "Il faudra vous reconnecter pour utiliser l'application.",
            'Se déconnecter',
        );
        if (ok) seDeconnecter();
    };

    if (chargement) {
        return (
            <View style={styles.centre}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    if (erreur || !donnees) {
        return (
            <View style={styles.centre}>
                <Text style={styles.erreur}>{erreur ?? 'Profil introuvable.'}</Text>
                <Pressable onPress={() => recharger()} style={styles.bouton}>
                    <Text style={styles.boutonTexte}>Réessayer</Text>
                </Pressable>
            </View>
        );
    }

    const { profil, locations } = donnees;

    return (
        <View style={styles.ecran}>
            <ScrollView
                style={styles.defilement}
                contentContainerStyle={styles.contenu}
                contentInsetAdjustmentBehavior="automatic"
                refreshControl={<RefreshControl refreshing={rafraichissement} onRefresh={rafraichir} />}
            >
                <View style={styles.identite}>
                    <Avatar nom={profil.nom} prenom={profil.prenom} />
                    <Text style={styles.nom}>{nomComplet(profil)}</Text>
                    <Text style={styles.poste}>{profil.poste}</Text>
                </View>

                <View style={styles.carte}>
                    <Text style={styles.sousTitre}>Mes locations</Text>
                    <View style={styles.compteurs}>
                        <Compteur libelle="En cours" valeur={locations.enCours} />
                        <Compteur libelle="En retard" valeur={locations.enRetard} alerte={locations.enRetard > 0} />
                        <Compteur libelle="Terminées" valeur={locations.terminees} />
                    </View>
                </View>

                <View style={styles.carte}>
                    <Text style={styles.sousTitre}>Mes informations</Text>
                    <View>
                        <Ligne libelle="E-mail" valeur={profil.email} />
                        <Ligne libelle="Téléphone" valeur={profil.telephone} />
                        <Ligne libelle="Agence" valeur={profil.agence} />
                        <Ligne libelle="Membre depuis" valeur={formaterDate(profil.creeLe)} />
                    </View>
                </View>
            </ScrollView>

            {/* Hors du ScrollView : le bouton reste visible même si le contenu défile. */}
            <View style={[styles.pied, { paddingBottom: bottom + 12 }]}>
                <Pressable
                    onPress={demanderDeconnexion}
                    style={({ pressed }) => [styles.deconnexion, pressed && styles.deconnexionAppuyee]}
                    accessibilityRole="button"
                >
                    <Text style={styles.deconnexionTexte}>Se déconnecter</Text>
                </Pressable>
            </View>
        </View>
    );
}

const useStyles = creerStyles((c) => ({
    centre: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    erreur: { color: c.danger, fontSize: 16, textAlign: 'center', marginBottom: 16 },
    bouton: { backgroundColor: c.primaire, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
    boutonTexte: { color: c.surCouleur, fontWeight: 'bold' },
    ecran: { flex: 1, backgroundColor: c.fond },
    defilement: { flex: 1 }, // prend toute la place laissée par le pied de page
    contenu: { padding: 16, gap: 16 },
    pied: { paddingHorizontal: 16, paddingTop: 12 },
    identite: { alignItems: 'center', gap: 4, paddingVertical: 12 },
    nom: { color: c.texte, fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginTop: 8 },
    poste: { color: c.texteDiscret, fontSize: 16 },
    carte: {
        backgroundColor: c.carte,
        borderRadius: 12,
        padding: 20,
        borderWidth: 1,
        borderColor: c.bordure,
        gap: 10,
    },
    sousTitre: { color: c.texte, fontSize: 18, fontWeight: 'bold' },
    compteurs: { flexDirection: 'row' },
    compteur: { flex: 1, alignItems: 'center', gap: 2 },
    nombre: { fontSize: 24, fontWeight: 'bold', color: c.accent },
    nombreAlerte: { color: c.danger },
    ligne: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 16,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderColor: c.separateur,
    },
    libelle: { color: c.texteDiscret },
    valeur: { color: c.texte, fontWeight: '600', flexShrink: 1, textAlign: 'right' },
    deconnexion: {
        minHeight: 48,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: c.danger,
        backgroundColor: c.carte,
        justifyContent: 'center',
        alignItems: 'center',
    },
    deconnexionAppuyee: { opacity: 0.6 },
    deconnexionTexte: { color: c.danger, fontWeight: 'bold', fontSize: 16 },
}));
