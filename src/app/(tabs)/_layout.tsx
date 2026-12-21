// La barre d'onglets native (UITabBar sur iOS, Material sur Android).
// Chaque onglet contient sa propre Stack (voir (parc)/_layout.tsx et reservations/_layout.tsx)
// pour avoir un en-tête et pouvoir empiler des écrans à l'intérieur de l'onglet.
import { NativeTabs } from 'expo-router/native-tabs';

export default function TabsLayout() {
    return (
        // Nos listes sont des FlatList/SectionList : sans cette option, la barre
        // peut devenir transparente sur iOS 18 et versions antérieures.
        <NativeTabs disableTransparentOnScrollEdge>
            {/* « (parc) » est un groupe : le dossier n'apparaît pas dans l'URL (« / ») */}
            <NativeTabs.Trigger name="(parc)">
                <NativeTabs.Trigger.Label>Parc</NativeTabs.Trigger.Label>
                <NativeTabs.Trigger.Icon sf="wrench.and.screwdriver.fill" md="construction" />
            </NativeTabs.Trigger>

            <NativeTabs.Trigger name="reservations">
                <NativeTabs.Trigger.Label>Réservations</NativeTabs.Trigger.Label>
                <NativeTabs.Trigger.Icon sf="calendar" md="event" />
            </NativeTabs.Trigger>
        </NativeTabs>
    );
}
