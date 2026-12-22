import { useState } from 'react';
import { View, Text, Pressable, Switch, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { AdminScreen, Card, EmptyState, adminStyles as s } from '@/components/admin/ui';
import { AuthField } from '@/components/auth/auth-field';
import { CisoColors as C } from '@/constants/ciso';
import { useSalon } from '@/state/salon';

type Values = { name: string; duration: string; price: string; note: string; active: boolean };
type Errors = Partial<Record<'name' | 'duration' | 'price', string>>;

function validate(v: Values): Errors {
  const errors: Errors = {};
  const duration = Number(v.duration);
  const price = Number(v.price.replace(',', '.'));
  if (!v.name.trim()) errors.name = 'Donne un nom à la prestation';
  if (!Number.isInteger(duration) || duration < 5 || duration > 240) {
    errors.duration = 'Entre 5 et 240 minutes';
  }
  if (!Number.isFinite(price) || price < 0 || price > 1000) errors.price = 'Prix invalide';
  return errors;
}

/** Modifier une prestation, ou en créer une (id = "new"). */
export default function ServiceEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === 'new';
  const { services, updateService, addService } = useSalon();
  const service = services.find((x) => x.id === id);

  const [values, setValues] = useState<Values>({
    name: service?.name ?? '',
    duration: service ? String(service.duration) : '30',
    price: service ? String(service.price) : '',
    note: service?.note ?? '',
    active: service?.active ?? true,
  });
  const [submitted, setSubmitted] = useState(false);
  const errors = submitted ? validate(values) : {};

  const back = () => (router.canGoBack() ? router.back() : router.replace('/admin/services'));
  const set = (patch: Partial<Values>) => setValues((v) => ({ ...v, ...patch }));

  if (!isNew && !service) {
    return (
      <AdminScreen title="Prestation" onBack={back}>
        <Card>
          <EmptyState icon="cut-outline" title="Prestation introuvable" />
        </Card>
      </AdminScreen>
    );
  }

  const save = () => {
    setSubmitted(true);
    if (Object.keys(validate(values)).length > 0) return;
    const data = {
      name: values.name.trim(),
      duration: Number(values.duration),
      price: Number(values.price.replace(',', '.')),
      note: values.note.trim() || undefined,
      active: values.active,
    };
    if (isNew) addService(data);
    else updateService(id, data);
    back();
  };

  return (
    <AdminScreen title={isNew ? 'Nouvelle prestation' : 'Modifier la prestation'} onBack={back}>
      <AuthField
        label="Nom"
        icon="cut-outline"
        placeholder="Ex. : Coupe + shampoing"
        value={values.name}
        onChangeText={(name) => set({ name })}
        error={errors.name}
        autoCapitalize="sentences"
      />
      <View style={styles.pair}>
        <View style={{ flex: 1 }}>
          <AuthField
            label="Durée (min)"
            icon="time-outline"
            value={values.duration}
            onChangeText={(duration) => set({ duration: duration.replace(/[^0-9]/g, '') })}
            error={errors.duration}
            keyboardType="number-pad"
          />
        </View>
        <View style={{ flex: 1 }}>
          <AuthField
            label="Prix (€)"
            icon="cash-outline"
            placeholder="25"
            value={values.price}
            onChangeText={(price) => set({ price: price.replace(/[^0-9.,]/g, '') })}
            error={errors.price}
            keyboardType="decimal-pad"
          />
        </View>
      </View>
      <AuthField
        label="Mention (facultatif)"
        icon="pricetag-outline"
        placeholder="Ex. : Le plus demandé"
        value={values.note}
        onChangeText={(note) => set({ note })}
        autoCapitalize="sentences"
      />

      <Card>
        <View style={s.row}>
          <View style={{ flex: 1 }}>
            <Text style={s.rowValue}>Proposée aux clients</Text>
            <Text style={s.muted}>Visible dans la prise de rendez-vous</Text>
          </View>
          <Switch
            value={values.active}
            onValueChange={(active) => set({ active })}
            accessibilityLabel="Proposée aux clients"
            trackColor={{ true: C.accent, false: C.border }}
            thumbColor={C.surface}
            ios_backgroundColor={C.border}
          />
        </View>
      </Card>

      <Pressable
        onPress={save}
        accessibilityRole="button"
        style={({ pressed }) => [s.cta, pressed && s.pressed]}>
        <Text style={s.ctaText}>{isNew ? 'Ajouter la prestation' : 'Enregistrer'}</Text>
      </Pressable>
      {!isNew && (
        <Text style={[s.muted, { textAlign: 'center' }]}>
          Un nouveau prix s’applique aux prochaines réservations seulement.
        </Text>
      )}
    </AdminScreen>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', gap: 12 },
});
