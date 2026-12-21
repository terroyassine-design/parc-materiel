import { useRef, useState, type ComponentRef } from 'react';
import {
    ActivityIndicator,
    Keyboard,
    KeyboardAvoidingView,
    Pressable,
    ScrollView,
    Text,
    useWindowDimensions,
    View,
    type TextInput,
} from 'react-native';
import { Image } from 'expo-image';
import { ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ChampTexte from '@/components/ChampTexte';
import { useSession } from '@/contexts/session';
import { clair, themeSombre } from '@/theme/couleurs';
import { creerStyles, useCouleurs } from '@/theme/styles';

// Le fond est un dégradé sombre, même quand l'appareil est en mode clair. On impose donc le thème
// sombre à toute la page : champs, icônes et messages d'erreur restent lisibles sur le noir.
export default function Connexion() {
    return (
        <ThemeProvider value={themeSombre}>
            <StatusBar style="light" />
            <Formulaire />
        </ThemeProvider>
    );
}

// Composant séparé : useStyles() lit le thème du <ThemeProvider> placé au-dessus de lui.
function Formulaire() {
    const styles = useStyles();
    const couleurs = useCouleurs();
    const { top, bottom } = useSafeAreaInsets();
    const { height } = useWindowDimensions();
    const { expiree, seConnecter } = useSession();

    const [email, setEmail] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [visible, setVisible] = useState(false);
    const [envoi, setEnvoi] = useState(false);
    const [erreur, setErreur] = useState<string | null>(null);
    // Vrai après un premier essai : on ne signale pas un champ vide avant que l'utilisateur ait validé.
    const [essaye, setEssaye] = useState(false);
    const champMotDePasse = useRef<ComponentRef<typeof TextInput>>(null);

    const valider = async () => {
        if (envoi) return; // la touche « Entrée » peut être pressée deux fois
        setEssaye(true);
        setErreur(null);
        if (!email.trim() || !motDePasse) return; // chaque champ vide affiche son message

        Keyboard.dismiss(); // le clavier se ferme avant le fondu vers l'app, pas pendant
        setEnvoi(true);
        try {
            await seConnecter(email, motDePasse);
            // Rien d'autre à faire : la session change, et app/_layout.tsx affiche l'app.
        } catch (e) {
            setErreur(e instanceof Error ? e.message : 'Erreur inconnue');
            setEnvoi(false);
        }
    };

    // « Session expirée » explique pourquoi on est ici : inutile dès que l'utilisateur a validé.
    const message = erreur ?? (expiree && !essaye ? 'Votre session a expiré. Reconnectez-vous.' : null);

    return (
        // Le formulaire est en haut de l'écran et pas centré : le clavier s'ouvre en dessous, sans
        // rien déplacer. KeyboardAvoidingView et ScrollView ne servent que si la place manque
        // (petit écran, paysage, grande taille de texte) : on peut alors faire défiler.
        <KeyboardAvoidingView behavior="padding" style={styles.ecran}>
            <ScrollView
                contentContainerStyle={{
                    paddingTop: top + height * 0.08,
                    paddingBottom: bottom + 24,
                    paddingHorizontal: 24,
                }}
                // Pas d'effet de rebond : quand tout tient à l'écran, la page reste immobile.
                bounces={false}
                overScrollMode="never"
                // Sans cette option, le premier appui sur « Se connecter » ne ferait que fermer le clavier.
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.formulaire}>
                    <View style={styles.logo} accessible accessibilityRole="image" accessibilityLabel="Parc matériel">
                        {/* Même image que l'écran de démarrage : le logo sur fond transparent */}
                        <Image
                            source={require('../../assets/images/splash-icon.png')}
                            style={styles.logoImage}
                            contentFit="contain"
                        />
                    </View>

                    <ChampTexte
                        libelle="E-mail"
                        icone={{ ios: 'envelope', android: 'mail', web: 'mail' }}
                        erreur={essaye && !email.trim() ? 'Champ obligatoire' : null}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        // autoComplete : le téléphone peut proposer les identifiants enregistrés.
                        autoComplete="email"
                        returnKeyType="next"
                        submitBehavior="submit" // garde le clavier ouvert en changeant de champ
                        onSubmitEditing={() => champMotDePasse.current?.focus()}
                        editable={!envoi}
                    />

                    <ChampTexte
                        ref={champMotDePasse}
                        libelle="Mot de passe"
                        icone={{ ios: 'lock', android: 'lock', web: 'lock' }}
                        erreur={essaye && !motDePasse ? 'Champ obligatoire' : null}
                        value={motDePasse}
                        onChangeText={setMotDePasse}
                        secureTextEntry={!visible}
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoComplete="current-password"
                        returnKeyType="go"
                        onSubmitEditing={valider}
                        editable={!envoi}
                        action={
                            <Pressable
                                onPress={() => setVisible((v) => !v)}
                                hitSlop={12}
                                accessibilityRole="button"
                                accessibilityLabel={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                            >
                                <SymbolView
                                    name={
                                        visible
                                            ? { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' }
                                            : { ios: 'eye', android: 'visibility', web: 'visibility' }
                                    }
                                    size={22}
                                    tintColor={couleurs.texteDiscret}
                                />
                            </Pressable>
                        }
                    />

                    {message && (
                        <Text style={styles.erreur} accessibilityRole="alert">
                            {message}
                        </Text>
                    )}

                    <Pressable
                        onPress={valider}
                        disabled={envoi}
                        style={({ pressed }) => [styles.bouton, (pressed || envoi) && styles.boutonAppuye]}
                        accessibilityRole="button"
                        accessibilityLabel="Se connecter"
                        accessibilityState={{ busy: envoi }}
                    >
                        {envoi ? (
                            <ActivityIndicator color={couleurs.surCouleur} />
                        ) : (
                            <Text style={styles.boutonTexte}>Se connecter</Text>
                        )}
                    </Pressable>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const useStyles = creerStyles((c) => ({
    // Le bleu du haut est celui de l'écran de démarrage : on passe de l'un à l'autre sans rupture.
    ecran: {
        flex: 1,
        backgroundColor: '#000',
        backgroundImage: `linear-gradient(to bottom, ${clair.primaire}, #000)`,
    },
    // Largeur limitée : sur tablette ou sur le web, des champs trop larges sont désagréables.
    formulaire: { width: '100%', maxWidth: 420, alignSelf: 'center', gap: 16 },
    logo: { alignSelf: 'center', marginBottom: 24 },
    logoImage: { width: 120, height: 120 },
    erreur: { color: c.danger },
    bouton: {
        backgroundColor: c.primaire,
        borderRadius: 10,
        minHeight: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 4,
    },
    boutonAppuye: { opacity: 0.6 },
    boutonTexte: { color: c.surCouleur, fontWeight: 'bold', fontSize: 16 },
}));
