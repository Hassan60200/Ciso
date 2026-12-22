import { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { CisoColors as C, type Service } from '@/constants/ciso';
import { useSalon } from '@/state/salon';

export default function BookingScreen() {
    const insets = useSafeAreaInsets();
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const { info, activeServices } = useSalon();
    const selected = activeServices.find((s) => s.id === selectedId) ?? null;

    const handleContinue = () => {
        if (!selected) return;
        router.push({ pathname: '/booking/creneau', params: { serviceId: selected.id } });
    };

    return (
        <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
            {/* En-tête */}
            <View style={styles.header}>
                {router.canGoBack() ? (
                    <Pressable
                        onPress={() => router.back()}
                        accessibilityRole="button"
                        accessibilityLabel="Retour"
                        style={styles.backButton}>
                        <Ionicons name="chevron-back" size={20} color={C.text} />
                    </Pressable>
                ) : (
                    <View style={styles.headerSpacer} />
                )}
                <Text style={styles.stepLabel}>Étape 1 sur 3</Text>
                <View style={styles.headerSpacer} />
            </View>

            <ProgressBar step={1} total={3} />

            <ScrollView
                contentContainerStyle={[styles.content, { paddingBottom: 140 + insets.bottom }]}
                showsVerticalScrollIndicator={false}>
                <Text style={styles.title}>Choisis ta prestation</Text>

                {/* Salon */}
                <View style={styles.salonCard}>
                    <View style={styles.salonLogo}>
                        <Text style={styles.salonLogoText}>C</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.salonName}>{info.name}</Text>
                        <Text style={styles.muted}>{info.address}</Text>
                    </View>
                    <Pressable accessibilityRole="button" hitSlop={12}>
                        <Text style={styles.link}>Changer</Text>
                    </Pressable>
                </View>

                {/* Liste des prestations */}
                <View style={styles.list} accessibilityRole="radiogroup">
                    {activeServices.map((service) => (
                        <ServiceCard
                            key={service.id}
                            service={service}
                            selected={service.id === selectedId}
                            onPress={() => setSelectedId(service.id)}
                        />
                    ))}
                </View>
            </ScrollView>

            {/* Barre du bas */}
            <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 16 }]}>
                <View>
                    <Text style={styles.muted}>Total</Text>
                    <Text style={styles.total}>{selected ? `${selected.price} €` : '—'}</Text>
                </View>
                <Pressable
                    onPress={handleContinue}
                    disabled={!selected}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                        styles.cta,
                        !selected && styles.ctaDisabled,
                        pressed && { opacity: 0.85 },
                    ]}>
                    <Text style={styles.ctaText}>Continuer</Text>
                </Pressable>
            </View>
        </View>
    );
}

function ServiceCard({
                         service,
                         selected,
                         onPress,
                     }: {
    service: Service;
    selected: boolean;
    onPress: () => void;
}) {
    const subtitle = [`${service.duration} min`, service.note].filter(Boolean).join(' · ');

    return (
        <Pressable
            onPress={onPress}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            style={[styles.card, selected && styles.cardSelected]}>
            <View style={[styles.radio, selected && styles.radioSelected]} />
            <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>{service.name}</Text>
                <Text style={styles.muted}>{subtitle}</Text>
            </View>
            <Text style={styles.cardTitle}>{service.price} €</Text>
        </Pressable>
    );
}

function ProgressBar({ step, total }: { step: number; total: number }) {
    return (
        <View style={styles.progress}>
            {Array.from({ length: total }, (_, i) => (
                <View
                    key={i}
                    style={[styles.progressSegment, { backgroundColor: i < step ? C.accent : C.border }]}
                />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: C.background },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
    },
    headerSpacer: { width: 44 },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: C.border,
        backgroundColor: C.surface,
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepLabel: { fontSize: 14, fontWeight: '500', color: C.textMuted },
    progress: { flexDirection: 'row', gap: 6, paddingHorizontal: 20, marginTop: 16 },
    progressSegment: { flex: 1, height: 4, borderRadius: 2 },
    content: { padding: 20, gap: 16 },
    title: { fontSize: 30, fontWeight: '700', color: C.text },
    salonCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 12,
        backgroundColor: C.surface,
        borderWidth: 1,
        borderColor: C.border,
        borderRadius: 16,
    },
    salonLogo: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: C.text,
        alignItems: 'center',
        justifyContent: 'center',
    },
    salonLogoText: { color: C.background, fontSize: 20, fontWeight: '700' },
    salonName: { fontSize: 15, fontWeight: '600', color: C.text },
    link: { fontSize: 14, fontWeight: '600', color: C.accent },
    list: { gap: 10, marginTop: 4 },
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
    // Bordure plus épaisse : on réduit le padding d'1px pour éviter que la carte "saute"
    cardSelected: { borderWidth: 2, borderColor: C.accent, padding: 15 },
    radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.radioIdle },
    radioSelected: { borderWidth: 6, borderColor: C.accent },
    cardTitle: { fontSize: 16, fontWeight: '600', color: C.text },
    muted: { fontSize: 13, color: C.textMuted, marginTop: 2 },
    bottomBar: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        paddingTop: 16,
        paddingHorizontal: 20,
        backgroundColor: C.surface,
        borderTopWidth: 1,
        borderTopColor: C.border,
    },
    total: { fontSize: 22, fontWeight: '700', color: C.text },
    cta: {
        flex: 1,
        height: 52,
        borderRadius: 14,
        backgroundColor: C.accent,
        alignItems: 'center',
        justifyContent: 'center',
    },
    ctaDisabled: { opacity: 0.4 },
    ctaText: { color: C.onAccent, fontSize: 16, fontWeight: '600' },
});