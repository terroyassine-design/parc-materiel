import { Stack } from 'expo-router';
import { useOptionsEnTete } from '@/theme/styles';

// Pile de l'onglet « Réservations » (un seul écran pour l'instant, mais l'en-tête vient d'ici).
export default function ReservationsLayout() {
    return (
        <Stack screenOptions={useOptionsEnTete()}>
            <Stack.Screen name="index" options={{ title: 'Mes réservations' }} />
        </Stack>
    );
}
