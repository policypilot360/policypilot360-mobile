import { View, StyleSheet } from 'react-native';
import { Text } from './Text';
import { BorderRadius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/useColorScheme';

interface BadgeProps {
  label: string;
  variant?: 'default' | 'success' | 'warning' | 'destructive' | 'info' | 'secondary';
}

export function Badge({ label, variant = 'default' }: BadgeProps) {
  const { colors } = useColorScheme();

  const variantColors: Record<string, { bg: string; text: string }> = {
    default: { bg: colors.primary, text: colors.primaryForeground },
    success: { bg: '#dcfce7', text: '#166534' },
    warning: { bg: '#fef3c7', text: '#92400e' },
    destructive: { bg: '#fee2e2', text: '#991b1b' },
    info: { bg: '#dbeafe', text: '#1e40af' },
    secondary: { bg: colors.secondary, text: colors.secondaryForeground },
  };

  const v = variantColors[variant];

  return (
    <View style={[styles.badge, { backgroundColor: v.bg }]}>
      <Text variant="caption" color={v.text} style={styles.text}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
    fontSize: 11,
  },
});
