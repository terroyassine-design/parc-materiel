import { useState, type ComponentProps, type ReactNode } from 'react';
import { Text, TextInput, View } from 'react-native';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { creerStyles, useCouleurs } from '@/theme/styles';

type Props = Omit<ComponentProps<typeof TextInput>, 'style' | 'placeholder' | 'placeholderTextColor'> & {
    /** Affiché dans le champ tant qu'il est vide, et lu par les lecteurs d'écran. */
    libelle: string;
    icone: SymbolViewProps['name'];
    /** Message en rouge sous le champ. */
    erreur?: string | null;
    /** Élément à droite du champ, par exemple un bouton. */
    action?: ReactNode;
};

/** Champ de saisie avec une icône. Les autres props sont transmises telles quelles au TextInput. */
export default function ChampTexte({ libelle, icone, erreur, action, onFocus, onBlur, ...props }: Props) {
    const styles = useStyles();
    const couleurs = useCouleurs();
    const [actif, setActif] = useState(false);

    return (
        <View style={styles.groupe}>
            <View style={[styles.cadre, actif && styles.cadreActif]}>
                <SymbolView name={icone} size={22} tintColor={couleurs.texteDiscret} />
                <TextInput
                    {...props}
                    style={styles.champ}
                    placeholder={libelle}
                    placeholderTextColor={couleurs.texteDiscret}
                    // Le texte indicatif disparaît pendant la saisie : le lecteur d'écran, lui,
                    // doit toujours pouvoir dire de quel champ il s'agit.
                    accessibilityLabel={libelle}
                    onFocus={(e) => {
                        setActif(true);
                        onFocus?.(e);
                    }}
                    onBlur={(e) => {
                        setActif(false);
                        onBlur?.(e);
                    }}
                />
                {action}
            </View>
            {!!erreur && (
                <Text style={styles.erreur} accessibilityRole="alert">
                    {erreur}
                </Text>
            )}
        </View>
    );
}

const useStyles = creerStyles((c) => ({
    groupe: { gap: 4 },
    cadre: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingHorizontal: 14,
        backgroundColor: c.carte,
        borderWidth: 1,
        borderColor: c.bordureChamp,
        borderRadius: 10,
    },
    cadreActif: { borderColor: c.accent },
    champ: { flex: 1, minWidth: 0, minHeight: 50, color: c.texte, fontSize: 16 },
    erreur: { color: c.danger, fontSize: 13, marginLeft: 4 },
}));
