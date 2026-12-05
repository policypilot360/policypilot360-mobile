import { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import { createContact } from '@/lib/api';
import type { ContactType } from '@/types';

type ScanStep = 'camera' | 'processing' | 'review';

export default function ScanContactScreen() {
  const { colors } = useColorScheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [step, setStep] = useState<ScanStep>('camera');
  const [saving, setSaving] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    source: 'scan',
    referral_source: '',
    most_interesting: '',
    future_topics: '',
    notes: '',
    type: 'prospect' as ContactType,
  });

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleCapture = async () => {
    if (!cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.8,
      });

      if (!photo?.base64) {
        Alert.alert('Error', 'Failed to capture photo.');
        return;
      }

      setStep('processing');

      // Send to scan endpoint
      const imageData = `data:image/jpeg;base64,${photo.base64}`;
      const result = await api.post<{ contact: Record<string, any> }>('/api/contacts/scan', {
        image: imageData,
      });

      const extracted = result.contact;

      // Populate form with extracted data
      setForm((prev) => ({
        ...prev,
        first_name: extracted.first_name || '',
        last_name: extracted.last_name || '',
        email: extracted.email || '',
        phone: extracted.phone || '',
        address: extracted.address || '',
        city: extracted.city || '',
        state: extracted.state || '',
        zip: extracted.zip || '',
        referral_source: extracted.referral_source || '',
        most_interesting: extracted.most_interesting || '',
        future_topics: extracted.future_topics || '',
        notes: [extracted.title, extracted.company, extracted.notes].filter(Boolean).join(' | ') || '',
      }));

      setStep('review');
    } catch (error) {
      console.error('Scan error:', error);
      Alert.alert(
        'Scan Failed',
        'Could not extract data from the photo. You can try again or enter the information manually.',
        [
          { text: 'Try Again', onPress: () => setStep('camera') },
          { text: 'Enter Manually', onPress: () => setStep('review') },
        ]
      );
    }
  };

  const handleSave = async () => {
    if (!form.first_name || !form.last_name) {
      Alert.alert('Error', 'First name and last name are required.');
      return;
    }
    setSaving(true);
    try {
      await createContact(form);
      Alert.alert('Success', 'Contact created!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Error', (error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  // Permission not yet determined
  if (!permission) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Permission denied
  if (!permission.granted) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Ionicons name="camera-outline" size={64} color={colors.mutedForeground} />
        <Text variant="h3" style={styles.permTitle}>Camera Access Needed</Text>
        <Text variant="body" muted style={styles.permText}>
          PolicyPilot360 needs camera access to scan business cards and forms.
        </Text>
        <Button title="Grant Camera Access" onPress={requestPermission} style={styles.permBtn} />
        <Button title="Enter Manually Instead" onPress={() => setStep('review')} variant="outline" style={styles.permBtn} />
      </View>
    );
  }

  // Processing state
  if (step === 'processing') {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text variant="h3" style={styles.processingTitle}>Extracting Contact Info...</Text>
        <Text variant="body" muted style={styles.processingText}>
          AI is reading the document and extracting the details.
        </Text>
      </View>
    );
  }

  // Camera view
  if (step === 'camera') {
    return (
      <View style={styles.cameraContainer}>
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing="back"
        >
          {/* Overlay guide */}
          <View style={styles.overlay}>
            <View style={styles.overlayTop} />
            <View style={styles.overlayMiddle}>
              <View style={styles.overlaySide} />
              <View style={styles.scanArea}>
                <View style={[styles.corner, styles.cornerTL]} />
                <View style={[styles.corner, styles.cornerTR]} />
                <View style={[styles.corner, styles.cornerBL]} />
                <View style={[styles.corner, styles.cornerBR]} />
              </View>
              <View style={styles.overlaySide} />
            </View>
            <View style={styles.overlayBottom}>
              <Text variant="body" color="white" style={styles.instruction}>
                Position the card or form within the frame
              </Text>
            </View>
          </View>
        </CameraView>

        {/* Bottom controls */}
        <View style={[styles.controls, { backgroundColor: colors.background }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.controlBtn}>
            <Text variant="body" color={colors.mutedForeground}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleCapture} style={styles.captureBtn}>
            <View style={styles.captureInner} />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setStep('review')} style={styles.controlBtn}>
            <Text variant="body" color={colors.info}>Manual</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Review extracted data
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Card style={styles.headerCard}>
          <View style={styles.headerRow}>
            <Ionicons name="checkmark-circle" size={24} color="#22c55e" />
            <View style={styles.headerText}>
              <Text variant="h3">Review Extracted Data</Text>
              <Text variant="caption" muted>Edit any fields before saving</Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => setStep('camera')} style={styles.rescanBtn}>
            <Ionicons name="camera" size={16} color={colors.info} />
            <Text variant="caption" color={colors.info} style={{ marginLeft: 4 }}>Scan Again</Text>
          </TouchableOpacity>
        </Card>

        <Input label="First Name *" value={form.first_name} onChangeText={(v) => updateField('first_name', v)} autoCapitalize="words" />
        <Input label="Last Name *" value={form.last_name} onChangeText={(v) => updateField('last_name', v)} autoCapitalize="words" />
        <Input label="Email" value={form.email} onChangeText={(v) => updateField('email', v)} keyboardType="email-address" autoCapitalize="none" />
        <Input label="Phone" value={form.phone} onChangeText={(v) => updateField('phone', v)} keyboardType="phone-pad" />

        <Input label="Address" value={form.address} onChangeText={(v) => updateField('address', v)} />
        <View style={styles.row}>
          <View style={styles.rowHalf}>
            <Input label="City" value={form.city} onChangeText={(v) => updateField('city', v)} />
          </View>
          <View style={styles.rowQuarter}>
            <Input label="State" value={form.state} onChangeText={(v) => updateField('state', v)} autoCapitalize="characters" />
          </View>
          <View style={styles.rowQuarter}>
            <Input label="Zip" value={form.zip} onChangeText={(v) => updateField('zip', v)} keyboardType="number-pad" />
          </View>
        </View>

        <Input label="Referred By" value={form.referral_source} onChangeText={(v) => updateField('referral_source', v)} />
        <Input label="Most Interesting Topic" value={form.most_interesting} onChangeText={(v) => updateField('most_interesting', v)} />
        <Input label="Future Topics of Interest" value={form.future_topics} onChangeText={(v) => updateField('future_topics', v)} />
        <Input
          label="Notes"
          value={form.notes}
          onChangeText={(v) => updateField('notes', v)}
          multiline
          numberOfLines={3}
          style={styles.textArea}
        />

        <View style={styles.saveActions}>
          <Button title="Save Contact" onPress={handleSave} loading={saving} />
          <Button title="Cancel" onPress={() => router.back()} variant="outline" style={styles.cancelBtn} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing['3xl'] },
  permTitle: { marginTop: Spacing.xl, marginBottom: Spacing.sm },
  permText: { textAlign: 'center', marginBottom: Spacing.xl },
  permBtn: { width: '100%', marginBottom: Spacing.md },
  processingTitle: { marginTop: Spacing.xl, marginBottom: Spacing.sm },
  processingText: { textAlign: 'center' },

  // Camera
  cameraContainer: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  overlay: { flex: 1 },
  overlayTop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  overlayMiddle: { flexDirection: 'row', height: 260 },
  overlaySide: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  scanArea: { width: 320, height: 260, position: 'relative' },
  corner: { position: 'absolute', width: 30, height: 30, borderColor: 'white', borderWidth: 3 },
  cornerTL: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  cornerTR: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  cornerBL: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
  cornerBR: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },
  overlayBottom: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  instruction: { textAlign: 'center', fontSize: 16 },

  // Controls
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing['3xl'],
    paddingVertical: Spacing.xl,
    paddingBottom: Spacing['4xl'],
  },
  controlBtn: { width: 70, alignItems: 'center' },
  captureBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'white',
  },

  // Review
  headerCard: { marginBottom: Spacing.xl },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  headerText: { marginLeft: Spacing.md, flex: 1 },
  rescanBtn: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.md },
  row: { flexDirection: 'row', gap: Spacing.sm },
  rowHalf: { flex: 2 },
  rowQuarter: { flex: 1 },
  textArea: { height: 80, textAlignVertical: 'top' },
  saveActions: { marginTop: Spacing.lg, gap: Spacing.md },
  cancelBtn: {},
});
