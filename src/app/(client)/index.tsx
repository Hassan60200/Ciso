import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { CisoColors as C, type Service } from '@/constants/ciso';
import { useSalon } from '@/state/salon';

export default function HomeScreen() {
    const insets = useSafeAreaInsets();
    const { info, activeServices } = useSalon();

    return (
        <View style={styles.screen}>
            <ScrollView
                contentContainerStyle={[
                    styles.content,
                    { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 40 },
                ]}
                showsVerticalScrollIndicator={false}>
                {/* En-tête */}
                <View style={styles.header}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.muted}>Bienvenue chez {info.name}</Text>
                        <Text style={styles.title} accessibilityRole="header">
                            Envie d’une nouvelle coupe ?
                        </Text>
                    </View>
                    <View style={styles.logo}>
                        <Text style={styles.logoText}>C</Text>
                    </View>
                </View>

                {/* Carte de réservation */}
                <View style={styles.hero}>
                    <View style={styles.heroIcon}>
                        <Ionicons name="cut" size={22} color={C.accent} />
                    </View>
                    <Text style={styles.heroTitle}>Réserve en moins d’une minute</Text>
                    <Text style={styles.heroText}>
                        Choisis ta prestation, ton coiffeur et ton créneau.
                    </Text>
                    <Pressable
                        onPress={() => router.navigate('/booking')}
                        accessibilityRole="button"
                        style={({ pressed }) => [styles.cta, pressed && styles.pressed]}>
                        <Text style={styles.ctaText}>Prendre rendez-vous</Text>
                        <Ionicons name="arrow-forward" size={18} color={C.onAccent} />
                    </Pressable>
                </View>

                {/* Salon */}
                <View style={styles.card}>
                    <View style={styles.rowIcon}>
                        <Ionicons name="location-outline" size={18} color={C.accent} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.cardTitle}>{info.name}</Text>
                        <Text style={styles.muted}>{info.address}</Text>
                    </View>
                </View>

                {/* Prestations */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.section}>Nos prestations</Text>
                    <Pressable
                        onPress={() => router.navigate('/booking')}
                        hitSlop={12}
                        accessibilityRole="link">
                        <Text style={styles.link}>Tout voir</Text>
                    </Pressable>
                </View>
                <View style={styles.list}>
                    {activeServices.map((service) => (
                        <ServiceRow key={service.id} service={service} />
                    ))}
                </View>
            </ScrollView>
        </View>
    );
}

/** Une prestation : un appui mène directement au choix du créneau. */
function ServiceRow({ service }: { service: Service }) {
    const subtitle = [`${service.duration} min`, service.note].filter(Boolean).join(' · ');

    return (
        <Pressable
            onPress={() => router.navigate(
                    { pathname: '/booking/creneau', params: { serviceId: service.id } },
                    { withAnchor: true },
                )}
            accessibilityRole="button"
            accessibilityLabel={`${service.name}, ${service.duration} minutes, ${service.price} euros`}
            accessibilityHint="Choisir un créneau pour cette prestation"
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
            <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{service.name}</Text>
                <Text style={styles.muted}>{subtitle}</Text>
            </View>
            <Text style={styles.cardTitle}>{service.price} €</Text>
            <Ionicons name="chevron-forward" size={18} color={C.textMuted} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: C.background },
    content: { paddingHorizontal: 20, gap: 16 },

    // En-tête
    header: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    title: { fontSize: 30, fontWeight: '700', color: C.text, marginTop: 2 },
    logo: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: C.text,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoText: { color: C.background, fontSize: 20, fontWeight: '700' },

    // Carte de réservation
    hero: {
        padding: 20,
        gap: 8,
        borderRadius: 20,
        backgroundColor: C.accentSoft,
    },
    heroIcon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: C.surface,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    heroTitle: { fontSize: 20, fontWeight: '700', color: C.text },
    heroText: { fontSize: 15, color: C.textMuted, lineHeight: 21 },
    cta: {
        flexDirection: 'row',
        gap: 8,
        height: 52,
        marginTop: 8,
        borderRadius: 14,
        backgroundColor: C.accent,
        alignItems: 'center',
        justifyContent: 'center',
    },
    ctaText: { color: C.onAccent, fontSize: 16, fontWeight: '600' },
    pressed: { opacity: 0.85 },

    // Cartes
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        padding: 16,
        backgroundColor: C.surface,
        borderWidth: 1,
        borderColor: C.border,
        borderRadius: 16,
    },
    rowIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: C.accentSoft,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardTitle: { fontSize: 16, fontWeight: '600', color: C.text },
    muted: { fontSize: 13, color: C.textMuted, marginTop: 2 },
    link: { fontSize: 14, fontWeight: '600', color: C.accent },

    // Sections
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 8,
    },
    section: { fontSize: 20, fontWeight: '700', color: C.text },
    list: { gap: 10 },

    // Coiffeurs
    barbers: { flexDirection: 'row', gap: 10 },
    barber: {
        flex: 1,
        alignItems: 'center',
        gap: 8,
        paddingVertical: 16,
        backgroundColor: C.surface,
        borderWidth: 1,
        borderColor: C.border,
        borderRadius: 16,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: C.accentSoft,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: { fontSize: 18, fontWeight: '700', color: C.accent },
    barberName: { fontSize: 15, fontWeight: '600', color: C.text },
});
