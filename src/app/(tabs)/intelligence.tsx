import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, type Company } from '../../lib/api';
import { CompanyCard } from '../../components/CompanyCard';
import { SearchBar } from '../../components/SearchBar';
import { WebPanel } from '../../components/WebPanel';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../lib/theme';
import { webUrl } from '../../lib/api';

const SECTORS = ['Technology', 'Finance', 'Healthcare', 'Retail', 'Manufacturing', 'Energy', 'Media', 'Real Estate'];
const COUNTRIES = ['US', 'UK', 'DE', 'FR', 'TR', 'CA', 'AU', 'SG'];

export default function IntelligenceScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [sector, setSector] = useState('');
  const [country, setCountry] = useState('');
  const [results, setResults] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [webUrl_, setWebUrl] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const data = await api.discoverCompanies(query.trim(), sector || undefined, country || undefined);
      setResults(data ?? []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [query, sector, country]);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Intelligence</Text>
          <Text style={styles.subtitle}>Deep company research</Text>
        </View>
        <TouchableOpacity
          style={styles.filterBtn}
          onPress={() => setShowFilters(true)}
          hitSlop={8}
        >
          <Ionicons name="options-outline" size={20} color={sector || country ? Colors.blue : Colors.gray400} />
          {(sector || country) && <View style={styles.filterDot} />}
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={{ flex: 1 }}>
          <SearchBar
            placeholder="Company name or domain…"
            value={query}
            onChangeText={setQuery}
            onSubmit={handleSearch}
            loading={loading}
          />
        </View>
        <TouchableOpacity style={styles.searchBtn} onPress={handleSearch} activeOpacity={0.8}>
          <Text style={styles.searchBtnText}>Search</Text>
        </TouchableOpacity>
      </View>

      {/* Active filters */}
      {(sector || country) && (
        <View style={styles.activeFilters}>
          {sector && (
            <TouchableOpacity style={styles.activeChip} onPress={() => setSector('')}>
              <Text style={styles.activeChipText}>{sector}</Text>
              <Ionicons name="close" size={12} color={Colors.blue} />
            </TouchableOpacity>
          )}
          {country && (
            <TouchableOpacity style={styles.activeChip} onPress={() => setCountry('')}>
              <Text style={styles.activeChipText}>{country}</Text>
              <Ionicons name="close" size={12} color={Colors.blue} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Results */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.blue} />
          <Text style={styles.loadingText}>Analyzing companies…</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            searched && results.length > 0 ? (
              <Text style={styles.resultCount}>{results.length} companies found</Text>
            ) : null
          }
          ListEmptyComponent={
            searched ? (
              <View style={styles.emptyBox}>
                <Ionicons name="telescope-outline" size={48} color={Colors.gray600} />
                <Text style={styles.emptyText}>No results found</Text>
                <TouchableOpacity
                  style={styles.openWebBtn}
                  onPress={() => setWebUrl(webUrl.intelligence())}
                >
                  <Ionicons name="globe-outline" size={16} color={Colors.blue} />
                  <Text style={styles.openWebText}>Search on b2blife.com</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.hintBox}>
                <Ionicons name="search-circle-outline" size={56} color={Colors.navyLight} />
                <Text style={styles.hintTitle}>Intelligence Search</Text>
                <Text style={styles.hintText}>
                  Search by company name, domain, sector, or location to get deep AI-powered intelligence.
                </Text>
                <TouchableOpacity
                  style={styles.openWebBtn}
                  onPress={() => setWebUrl(webUrl.intelligence())}
                >
                  <Ionicons name="globe-outline" size={16} color={Colors.blue} />
                  <Text style={styles.openWebText}>Open full intelligence dashboard</Text>
                </TouchableOpacity>
              </View>
            )
          }
          renderItem={({ item }) => (
            <CompanyCard
              company={item}
              onPress={() =>
                router.push({ pathname: '/company/[slug]', params: { slug: item.slug, name: item.name } })
              }
            />
          )}
        />
      )}

      {/* Filter modal */}
      <Modal visible={showFilters} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filters</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)} hitSlop={8}>
                <Ionicons name="close" size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.filterLabel}>Sector</Text>
            <View style={styles.chipGrid}>
              {SECTORS.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.filterChip, sector === s && styles.filterChipActive]}
                  onPress={() => setSector(sector === s ? '' : s)}
                >
                  <Text style={[styles.filterChipText, sector === s && styles.filterChipTextActive]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.filterLabel}>Country</Text>
            <View style={styles.chipGrid}>
              {COUNTRIES.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.filterChip, country === c && styles.filterChipActive]}
                  onPress={() => setCountry(country === c ? '' : c)}
                >
                  <Text style={[styles.filterChipText, country === c && styles.filterChipTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.applyBtn} onPress={() => { setShowFilters(false); if (query) handleSearch(); }}>
              <Text style={styles.applyBtnText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Web panel modal */}
      <Modal visible={!!webUrl_} animationType="slide">
        <WebPanel url={webUrl_ ?? ''} onClose={() => setWebUrl(null)} />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.navy },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  title: {
    fontSize: Typography['2xl'],
    fontWeight: Typography.bold,
    color: Colors.white,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  filterBtn: {
    padding: Spacing.sm,
    position: 'relative',
  },
  filterDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: Colors.blue,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  searchBtn: {
    backgroundColor: Colors.blue,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.base,
    height: 46,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBtnText: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.white,
  },
  activeFilters: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  activeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.blue + '20',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.blue + '40',
  },
  activeChipText: { fontSize: Typography.xs, color: Colors.blue, fontWeight: Typography.medium },
  list: { padding: Spacing.base, paddingBottom: Spacing['3xl'] },
  resultCount: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
  },
  loadingText: { fontSize: Typography.sm, color: Colors.textSecondary },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
    gap: Spacing.base,
  },
  emptyText: { fontSize: Typography.lg, fontWeight: Typography.semibold, color: Colors.textSecondary },
  hintBox: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
    paddingHorizontal: Spacing['2xl'],
    gap: Spacing.md,
  },
  hintTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.white,
    textAlign: 'center',
  },
  hintText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  openWebBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.blue + '40',
    marginTop: Spacing.sm,
  },
  openWebText: { fontSize: Typography.sm, color: Colors.blue, fontWeight: Typography.medium },
  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalSheet: {
    backgroundColor: Colors.navyMid,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  modalTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.white },
  filterLabel: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: Colors.navyLight,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  filterChipActive: {
    backgroundColor: Colors.blue + '20',
    borderColor: Colors.blue,
  },
  filterChipText: { fontSize: Typography.sm, color: Colors.textSecondary },
  filterChipTextActive: { color: Colors.blue, fontWeight: Typography.semibold },
  applyBtn: {
    backgroundColor: Colors.blue,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  applyBtnText: { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.white },
});
