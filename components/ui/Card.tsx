import { View, ViewProps, StyleSheet } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { BorderRadius, Spacing } from '@/constants/theme';

interface CardProps extends ViewProps {
  padding?: number;
}

export function Card({ padding = Spacing.lg, style, children, ...props }: CardProps) {
  const { colors } = useColorScheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          padding,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    elevation: 2,
  },
});
