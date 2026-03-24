import { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Text } from '@/components/ui/Text';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { createContact } from '@/lib/api';
import type { ContactType } from '@/types';
import { TouchableOpacity } from 'react-native';

export default function NewContactScreen() {
  const { colors } = useColorScheme();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    type: 'prospect' as ContactType,
    address: '',
    city: '',
    state: '',
    zip: '',
    source: '',
    notes: '',
  });

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!form.first_name || !form.last_name) {
      Alert.alert('Error', 'First name and last name are required.');
      return;
    }
    setLoading(true);
    try {
      await createContact(form);
      Alert.alert('Success', 'Contact created!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Error', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const contactTypes: { key: ContactType; label: string }[] = [
    { key: 'prospect', label: 'Prospect' },
    { key: 'client', label: 'Client' },
    { key: 'agent', label: 'Agent' },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text variant="label" style={styles.sectionLabel}>Contact Type</Text>
        <View style={styles.typeRow}>
          {contactTypes.map((t) => (
            <TouchableOpacity
              key={t.key}
              onPress={() => update('type', t.key)}
              style={[
                styles.typeChip,
                {
                  backgroundColor: form.type === t.key ? colors.primary : colors.secondary,
                },
              ]}
            >
              <Text
                variant="caption"
                color={form.type === t.key ? colors.primaryForeground : colors.foreground}
                style={styles.typeText}
              >
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Input label="First Name *" value={form.first_name} onChangeText={(v) => update('first_name', v)} placeholder="John" autoCapitalize="words" />
        <Input label="Last Name *" value={form.last_name} onChangeText={(v) => update('last_name', v)} placeholder="Smith" autoCapitalize="words" />
        <Input label="Email" value={form.email} onChangeText={(v) => update('email', v)} placeholder="john@example.com" keyboardType="email-address" autoCapitalize="none" />
        <Input label="Phone" value={form.phone} onChangeText={(v) => update('phone', v)} placeholder="(555) 555-5555" keyboardType="phone-pad" />

        <Text variant="label" style={styles.sectionLabel}>Address</Text>
        <Input label="Street" value={form.address} onChangeText={(v) => update('address', v)} placeholder="123 Main St" />
        <View style={styles.row}>
          <View style={styles.rowHalf}>
            <Input label="City" value={form.city} onChangeText={(v) => update('city', v)} placeholder="City" />
          </View>
          <View style={styles.rowQuarter}>
            <Input label="State" value={form.state} onChangeText={(v) => update('state', v)} placeholder="TX" autoCapitalize="characters" />
          </View>
          <View style={styles.rowQuarter}>
            <Input label="Zip" value={form.zip} onChangeText={(v) => update('zip', v)} placeholder="75001" keyboardType="number-pad" />
          </View>
        </View>

        <Input label="Source" value={form.source} onChangeText={(v) => update('source', v)} placeholder="Referral, web, event..." />
        <Input
          label="Notes"
          value={form.notes}
          onChangeText={(v) => update('notes', v)}
          placeholder="Any additional notes..."
          multiline
          numberOfLines={3}
          style={styles.textArea}
        />

        <Button title="Save Contact" onPress={handleSave} loading={loading} style={styles.saveBtn} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  sectionLabel: { marginBottom: Spacing.sm, marginTop: Spacing.md },
  typeRow: { flexDirection: 'row', marginBottom: Spacing.lg },
  typeChip: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: 20, marginRight: Spacing.sm },
  typeText: { fontWeight: '500' },
  row: { flexDirection: 'row', gap: Spacing.sm },
  rowHalf: { flex: 2 },
  rowQuarter: { flex: 1 },
  textArea: { height: 80, textAlignVertical: 'top' },
  saveBtn: { marginTop: Spacing.lg },
});
