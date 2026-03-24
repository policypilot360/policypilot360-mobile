import { useColorScheme as useNativeColorScheme } from 'react-native';
import { Colors } from '@/constants/theme';

export function useColorScheme() {
  const scheme = useNativeColorScheme() ?? 'light';
  return {
    scheme,
    colors: Colors[scheme],
    isDark: scheme === 'dark',
  };
}
