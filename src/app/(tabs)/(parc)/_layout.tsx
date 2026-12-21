import { Stack } from 'expo-router';
import BoutonProfil from '@/components/BoutonProfil';
import { useOptionsEnTete } from '@/theme/styles';

// Pile de l'onglet « Parc » : un seul écran, mais l'en-tête vient d'ici.
// Le détail d'un engin et le profil sont dans app/, pour recouvrir la barre d'onglets.
export default function ParcLayout() {
    return (
        <Stack screenOptions={useOptionsEnTete()}>
            <Stack.Screen
                name="index"
                options={{ title: 'Parc matériel', headerRight: () => <BoutonProfil /> }}
            />
        </Stack>
    );
}
