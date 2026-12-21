import { useCallback, useMemo, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Pressable, TextInput } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import CarteEngin from '@/components/CarteEngin';
import FiltreCategories from '@/components/FiltreCategories';
import { filtrerEngins, type Filtre } from '@/utils/filtrerEngins';
import { useEngins } from '@/hooks/useEngins';
import { creerStyles, useCouleurs } from '@/theme/styles';

export default function Parc() {
  const styles = useStyles();
  const couleurs = useCouleurs();
  const { engins, chargement, rafraichissement, erreur, recharger, rafraichir, actualiser } = useEngins();
  const [categorie, setCategorie] = useState<Filtre>('Tous');
  const [recherche, setRecherche] = useState('');


  // À chaque retour sur l'écran (après une réservation, un changement d'onglet…),
  // on met la liste à jour en silence : pas de spinner, la liste change toute seule.
  // Le spinner du pull-to-refresh (onRefresh) reste réservé au geste de l'utilisateur.
  useFocusEffect(
      useCallback(() => {
        actualiser();
      }, [actualiser]),
  );

    const enginsAffiches = useMemo(
        () => filtrerEngins(engins, categorie, recherche),
        [engins, categorie, recherche],
    );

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
      <FlatList
          data={enginsAffiches}
          keyExtractor={(item) => item.id}
          style={styles.fond}
          contentContainerStyle={styles.liste}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          refreshing={rafraichissement}
          onRefresh={rafraichir}
          ListHeaderComponent={
            <View style={styles.entete}>
              <TextInput
                  value={recherche}
                  onChangeText={setRecherche}
                  placeholder="Rechercher un engin ou une marque…"
                  placeholderTextColor={couleurs.indice}
                  style={styles.recherche}
                  autoCorrect={false}
                  returnKeyType="search"
                  clearButtonMode="while-editing"
              />
              <FiltreCategories valeur={categorie} onChange={setCategorie} />
            </View>
          }
          ListEmptyComponent={
            <Text style={styles.vide}>
              {recherche.trim() !== '' || categorie !== 'Tous'
                  ? 'Aucun engin ne correspond à votre recherche.'
                  : 'Aucun engin dans le parc.'}
            </Text>
          }
          renderItem={({ item }) => (
              <CarteEngin
                  engin={item}
                  onPress={() => router.push({ pathname: '/engin/[id]', params: { id: item.id } })}
              />
          )}
      />
  );
}

const useStyles = creerStyles((c) => ({
  centre: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  erreur: { color: c.danger, fontSize: 16, textAlign: 'center', marginBottom: 16 },
  bouton: { backgroundColor: c.primaire, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  boutonTexte: { color: c.surCouleur, fontWeight: 'bold' },
  vide: { textAlign: 'center', marginTop: 40, color: c.texteDiscret },
  fond: { backgroundColor: c.fond },
  liste: { padding: 16, gap: 12 },
  entete: { gap: 12, marginBottom: 4 },
  recherche: {
    color: c.texte,
    backgroundColor: c.carte,
    borderWidth: 1,
    borderColor: c.bordureChamp,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
  },
}));
