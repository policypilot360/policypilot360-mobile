import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from './Text';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';

interface ListItemProps {
  title: string;
  subtitle?: string;
  rightText?: string;
  rightComponent?: React.ReactNode;
  leftComponent?: React.ReactNode;
  onPress?: () => void;
  showChevron?: boolean;
}

export function ListItem({
  title,
  subtitle,
  rightText,
  rightComponent,
  leftComponent,
  onPress,
  showChevron = true,
}: ListItemProps) {
  const { colors } = useColorScheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
      style={[styles.container, { borderBottomColor: colors.border }]}
    >
      {leftComponent && <View style={styles.left}>{leftComponent}</View>}
      <View style={styles.content}>
        <Text variant="body" style={styles.title}>{title}</Text>
        {subtitle && <Text variant="caption" muted>{subtitle}</Text>}
      </View>
      {rightText && <Text variant="caption" muted style={styles.rightText}>{rightText}</Text>}
      {rightComponent}
      {onPress && showChevron && (
        <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  left: {
    marginRight: Spacing.md,
  },
  content: {
    flex: 1,
  },
  title: {
    fontWeight: '500',
  },
  rightText: {
    marginRight: Spacing.sm,
  },
});
