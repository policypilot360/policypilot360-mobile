import { Text as RNText, TextProps, StyleSheet } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { FontSize } from '@/constants/theme';

interface ThemedTextProps extends TextProps {
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label';
  color?: string;
  muted?: boolean;
}

export function Text({ variant = 'body', color, muted, style, ...props }: ThemedTextProps) {
  const { colors } = useColorScheme();

  const textColor = color ?? (muted ? colors.mutedForeground : colors.foreground);

  return (
    <RNText
      style={[
        styles[variant],
        { color: textColor },
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: FontSize['3xl'], fontWeight: '700' },
  h2: { fontSize: FontSize['2xl'], fontWeight: '600' },
  h3: { fontSize: FontSize.xl, fontWeight: '600' },
  body: { fontSize: FontSize.base, fontWeight: '400' },
  caption: { fontSize: FontSize.sm, fontWeight: '400' },
  label: { fontSize: FontSize.sm, fontWeight: '500' },
});
