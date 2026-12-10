import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../src/components/Screen';
import { SearchBar } from '../../src/components/SearchBar';
import { CompanyCard } from '../../src/components/CompanyCard';
import { api, type Company, type LandingStats } from '../../src/lib/api';
import { Colors, Typography, Spacing, Radius } from '../../src/lib/theme';
import { t } from '../../src/lib/i18n';

const { width } = Dimensions.get('window');

export default function DiscoverScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Company[]>([]);
  const [stats, setStats] = useState<LandingStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      const data = await api.getLandingStats();
      setStats(data);
    } catch {}
  }

  async function handleSearch() {
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const data = await api.discoverCompanies(query.trim());
      setResults(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Search failed');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  }, []);

  const handleCompanyPress = useCallback((company: Company) => {
    router.push(`/company/${company.slug}`);
  }, []);

  const renderHeader = () => (
    <View style={styles.headerSection}>
      <LinearGradient
        colors={[Colors.navyMid, Colors.navy]}
        style={styles.heroGradient}
      >
        <View style={styles.logoRow}>
          <View style={styles.logoBox}>
            <Ionicons name="briefcase" size={20} color={Colors.blue} />
          </View>
          <Text style={styles.logoText}>B2BLife</Text>
          <View style={styles.betaBadge}>
            <Text style={styles.betaText}>INTEL</Text>
          </View>
        </View>
        <Text style={styles.heroTitle}>Company Intelligence</Text>
        <Text style={styles.heroSub}>Search, analyze, and track B2B companies with AI</Text>

        {stats && (
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNum}>{stats.total_analyzed.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Analyzed</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>14</Text>
              <Text style={styles.statLabel}>AI Agents</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNum}>Live</Text>
              <Text style={styles.statLabel}>Signals</Text>
            </View>
          </View>
        )}
      </LinearGradient>

      <View style={styles.searchSection}>
        <SearchBar
          placeholder="Search companies, domains, sectors…"
          value={query}
          onChangeText={setQuery}
          onSubmit={handleSearch}
          loading={loading}
          autoFocus={false}
        />
        <TouchableOpacity style={styles.searchBtn} onPress={handleSearch} disabled={loading}>
          <Text style={styles.searchBtnText}>Search</Text>
        </TouchableOpacity>
      </View>

      {!searched && stats?.recent_companies && stats.recent_companies.length > 0 && (
        <View style={styles.recentSection}>
          <Text style={styles.sectionLabel}>Recently Analyzed</Text>
          <View style={styles.recentChips}>
            {stats.recent_companies.map((name) => (
              <TouchableOpacity
                key={name}
                style={styles.chip}
                onPress={() => { setQuery(name); }}
              >
                <Text style={styles.chipText} numberOfLines={1}>{name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {searched && (
        <View style={styles.resultsMeta}>
          <Text style={styles.resultsLabel}>
            {results.length > 0
              ? `${results.length} result${results.length !== 1 ? 's' : ''} for "${query}"`
              : loading
              ? 'Searching…'
              : 'No results found'}
          </Text>
        </View>
      )}

      {error && (
        <View style={styles.errorBanner}>
          <Ionicons name="warning-outline" size={16} color={Colors.amber} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );

  return (
    <Screen>
      <FlatList
        data={results}
        keyExtractor={(item) => String(item.id ?? item.slug)}
        renderItem={({ item }) => (
          <CompanyCard company={item} onPress={() => handleCompanyPress(item)} />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          searched && !loading ? (
            <View style={styles.emptyState}>
              <Ionicons name="search-outline" size={48} color={Colors.gray600} />
              <Text style={styles.emptyTitle}>No companies found</Text>
              <Text style={styles.emptySubtitle}>
                Try a different name, domain, or sector
              </Text>
            </View>
          ) : undefined
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.blue}
          />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingBottom: Spacing['3xl'],
    paddingHorizontal: Spacing.base,
  },
  headerSection: {
    marginBottom: Spacing.base,
  },
  heroGradient: {
    marginHorizontal: -Spacing.base,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
    marginBottom: Spacing.base,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  logoBox: {
    width: 32,
    height: 32,
    backgroundColor: Colors.blue + '20',
    borderRadius: Radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: Typography.lg,
    fontWeight: Typography.bold,
    color: Colors.white,
    letterSpacing: -0.5,
  },
  betaBadge: {
    backgroundColor: Colors.blue,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  betaText: {
    fontSize: 9,
    fontWeight: Typography.bold,
    color: Colors.white,
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize: Typography['3xl'],
    fontWeight: Typography.extrabold,
    color: Colors.white,
    letterSpacing: -0.8,
    lineHeight: 34,
  },
  heroSub: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    lineHeight: 22,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.lg,
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.blue,
  },
  statLabel: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.surfaceBorder,
  },
  searchSection: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  searchBtn: {
    backgroundColor: Colors.blue,
    paddingHorizontal: Spacing.base,
    borderRadius: Radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 68,
  },
  searchBtnText: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.white,
  },
  recentSection: {
    marginBottom: Spacing.base,
  },
  sectionLabel: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  recentChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    backgroundColor: Colors.navyLight,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    maxWidth: (width - Spacing.base * 2 - Spacing.sm * 2) / 2,
  },
  chipText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  resultsMeta: {
    marginBottom: Spacing.sm,
  },
  resultsLabel: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.amber + '15',
    borderWidth: 1,
    borderColor: Colors.amber + '30',
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  errorText: {
    fontSize: Typography.sm,
    color: Colors.amber,
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
    gap: Spacing.md,
  },
  emptyTitle: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
  },
  emptySubtitle: {
    fontSize: Typography.base,
    color: Colors.textMuted,
    textAlign: 'center',
  },
});
