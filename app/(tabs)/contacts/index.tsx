import { useState, useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { SearchBar } from '@/components/ui/SearchBar';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useContactLabelsStore } from '@/lib/store';
import { Spacing } from '@/constants/theme';
import { fetchContacts } from '@/lib/api';
import type { Contact } from '@/types';

export default function ContactsListScreen() {
  const { colors } = useColorScheme();
  const contactTypeBadge = useContactLabelsStore((s) => s.labels);
  const filterLabels = useContactLabelsStore((s) => s.filterLabels);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  const loadContacts = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (filter !== 'all') params.type = filter;
      const result = await fetchContacts(params);
      setContacts(result.contacts || []);
    } catch (error) {
      Alert.alert('Error', 'Failed to load contacts.');
    } finally {
      setIsLoading(false);
    }
  }, [search, filter]);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  const renderContact = ({ item }: { item: Contact }) => {
    const badge = contactTypeBadge[item.type];
    return (
      <TouchableOpacity
        style={[styles.contactRow, { borderBottomColor: colors.border }]}
        onPress={() => router.push({ pathname: '/(tabs)/contacts/[id]', params: { id: item.id } })}
        activeOpacity={0.7}
      >
        <Avatar name={`${item.first_name} ${item.last_name}`} size={44} />
        <View style={styles.contactInfo}>
          <Text variant="body" style={styles.contactName}>
            {item.first_name} {item.last_name}
          </Text>
          <Text variant="caption" muted numberOfLines={1}>
            {item.email || item.phone || 'No contact info'}
          </Text>
        </View>
        <Badge label={badge.label} variant={badge.variant} />
        <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} style={styles.chevron} />
      </TouchableOpacity>
    );
  };

  const filters = filterLabels;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.searchContainer}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search contacts..." />
        <View style={styles.filters}>
          {filters.map((f) => (
            <TouchableOpacity
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: filter === f.key ? colors.primary : colors.secondary,
                },
              ]}
            >
              <Text
                variant="caption"
                color={filter === f.key ? colors.primaryForeground : colors.foreground}
                style={styles.filterText}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={contacts}
        renderItem={renderContact}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadContacts} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              title="No contacts found"
              description={search ? 'Try a different search' : 'Add your first contact to get started'}
              actionLabel="Add Contact"
              onAction={() => router.push('/(tabs)/contacts/new')}
            />
          ) : null
        }
      />

      <TouchableOpacity
        style={[styles.fabScan, { backgroundColor: colors.info }]}
        onPress={() => router.push('/(tabs)/contacts/scan')}
        activeOpacity={0.8}
      >
        <Ionicons name="camera" size={24} color="white" />
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/(tabs)/contacts/new')}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color={colors.primaryForeground} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchContainer: { padding: Spacing.lg, paddingBottom: 0 },
  filters: { flexDirection: 'row', marginBottom: Spacing.md },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 20,
    marginRight: Spacing.sm,
  },
  filterText: { fontWeight: '500' },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  contactInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  contactName: { fontWeight: '600' },
  chevron: { marginLeft: Spacing.sm },
  fabScan: {
    position: 'absolute',
    bottom: 86,
    right: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});
