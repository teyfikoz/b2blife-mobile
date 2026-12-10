import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../src/components/Screen';
import { SearchBar } from '../../src/components/SearchBar';
import { CompanyCard } from '../../src/components/CompanyCard';
import { api, type Company } from '../../src/lib/api';
import { Colors, Typography, Spacing, Radius } from '../../src/lib/theme';

const SECTORS = ['Technology', 'Finance', 'Healthcare', 'Retail', 'Manufacturing', 'Energy', 'SaaS'];
const COUNTRIES = ['US', 'UK', 'DE', 'FR', 'TR', 'NL', 'CA', 'AU'];

export default function IntelligenceScreen() {
  const [query, setQuery] = useState('');
  const [sector, setSector] = useState<string | undefined>();
  const [country, setCountry] = useState<string | undefined>();
  const [results, setResults] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  async function handleSearch() {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const data = await api.discoverCompanies(query.trim(), sector, country);
      setResults(Array.isArray(data) ? data : []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Intelligence</Text>
          <Text style={styles.subtitle}>Deep company research & analysis</Text>
        </View>

        {/* Search bar */}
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
          <TouchableOpacity
            style={[styles.filterBtn, showFilters && styles.filterBtnActive]}
            onPress={() => setShowFilters(!showFilters)}
            hitSlop={4}
          >
            <Ionicons
              name="options-outline"
              size={20}
              color={showFilters ? Colors.blue : Colors.gray400}
            />
          </TouchableOpacity>
        </View>

        {/* Filters */}
        {showFilters && (
          <View style={styles.filtersBox}>
            <Text style={styles.filterLabel}>Sector</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
              <TouchableOpacity
                style={[styles.filterChip, !sector && styles.filterChipActive]}
                onPress={() => setSector(undefined)}
              >
                <Text style={[styles.filterChipText, !sector && styles.filterChipTextActive]}>All</Text>
              </TouchableOpacity>
              {SECTORS.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.filterChip, sector === s && styles.filterChipActive]}
                  onPress={() => setSector(sector === s ? undefined : s)}
                >
                  <Text style={[styles.filterChipText, sector === s && styles.filterChipTextActive]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={[styles.filterLabel, { marginTop: Spacing.md }]}>Country</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
              <TouchableOpacity
                style={[styles.filterChip, !country && styles.filterChipActive]}
                onPress={() => setCountry(undefined)}
              >
                <Text style={[styles.filterChipText, !country && styles.filterChipTextActive]}>Any</Text>
              </TouchableOpacity>
              {COUNTRIES.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.filterChip, country === c && styles.filterChipActive]}
                  onPress={() => setCountry(country === c ? undefined : c)}
                >
                  <Text style={[styles.filterChipText, country === c && styles.filterChipTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
              <Text style={styles.searchBtnText}>Search with Filters</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Results */}
        {searched && !loading && results.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="telescope-outline" size={48} color={Colors.gray600} />
            <Text style={styles.emptyText}>No results found</Text>
          </View>
        )}

        {results.map((company) => (
          <CompanyCard
            key={company.id ?? company.slug}
            company={company}
            onPress={() => router.push(`/company/${company.slug}`)}
          />
        ))}

        {/* Quick access */}
        {!searched && (
          <View style={styles.quickSection}>
            <Text style={styles.sectionTitle}>Quick Access</Text>
            {[
              { label: 'Browse All Companies', icon: 'business-outline', url: '/intelligence' },
              { label: 'Company Profiles', icon: 'person-circle-outline', url: '/intelligence' },
            ].map((item) => (
              <TouchableOpacity
                key={item.label}
                style={styles.quickItem}
                onPress={() => router.push(`/agent/intelligence` as any)}
              >
                <View style={styles.quickIcon}>
                  <Ionicons name={item.icon as any} size={20} color={Colors.blue} />
                </View>
                <Text style={styles.quickLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={Colors.gray500} />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: {
    padding: Spacing.base,
    paddingBottom: Spacing['4xl'],
  },
  header: {
    marginBottom: Spacing.lg,
    marginTop: Spacing.sm,
  },
  title: {
    fontSize: Typography['3xl'],
    fontWeight: Typography.extrabold,
    color: Colors.white,
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  searchRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
    alignItems: 'center',
  },
  filterBtn: {
    width: 46,
    height: 46,
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBtnActive: {
    borderColor: Colors.blue,
    backgroundColor: Colors.blue + '15',
  },
  filtersBox: {
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    padding: Spacing.base,
    marginBottom: Spacing.base,
  },
  filterLabel: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  filterScroll: { marginBottom: Spacing.sm },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.navy,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    marginRight: Spacing.sm,
  },
  filterChipActive: {
    backgroundColor: Colors.blue + '20',
    borderColor: Colors.blue,
  },
  filterChipText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  filterChipTextActive: {
    color: Colors.blue,
    fontWeight: Typography.semibold,
  },
  searchBtn: {
    backgroundColor: Colors.blue,
    padding: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  searchBtnText: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.white,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
    gap: Spacing.md,
  },
  emptyText: {
    fontSize: Typography.lg,
    color: Colors.textSecondary,
  },
  quickSection: {
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.md,
  },
  quickItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    gap: Spacing.md,
  },
  quickIcon: {
    width: 36,
    height: 36,
    backgroundColor: Colors.blue + '15',
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickLabel: {
    flex: 1,
    fontSize: Typography.base,
    color: Colors.white,
    fontWeight: Typography.medium,
  },
});
