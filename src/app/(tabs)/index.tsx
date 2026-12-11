import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, type Company, type LandingStats } from '../../lib/api';
import { CompanyCard } from '../../components/CompanyCard';
import { SearchBar } from '../../components/SearchBar';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../lib/theme';

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const [stats, setStats] = useState<LandingStats | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searched, setSearched] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const data = await api.getLandingStats();
      setStats(data);
    } catch {}
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const results = await api.discoverCompanies(query.trim());
      setCompanies(results ?? []);
    } catch {
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  }, [query]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  }, [loadStats]);

  const handleClear = useCallback(() => {
    setQuery('');
    setCompanies([]);
    setSearched(false);
  }, []);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Hero */}
      <LinearGradient
        colors={[Colors.navyMid, Colors.navy]}
        style={styles.hero}
      >
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroTitle}>B2BLife</Text>
            <Text style={styles.heroSub}>Company Intelligence Platform</Text>
          </View>
          {stats && (
            <View style={styles.statPill}>
              <Text style={styles.statNum}>{stats.total_analyzed.toLocaleString()}</Text>
              <Text style={styles.statLabel}>analyzed</Text>
            </View>
          )}
        </View>

        <SearchBar
          placeholder="Search companies, sectors, domains…"
          value={query}
          onChangeText={(t) => { setQuery(t); if (!t) handleClear(); }}
          onSubmit={handleSearch}
          loading={loading}
          autoFocus={false}
        />

        {/* Quick filters */}
        <View style={styles.chips}>
          {['SaaS', 'Fintech', 'Healthcare', 'E-commerce', 'AI'].map((sector) => (
            <TouchableOpacity
              key={sector}
              style={styles.chip}
              onPress={() => { setQuery(sector); }}
              activeOpacity={0.7}
            >
              <Text style={styles.chipText}>{sector}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      {/* Results / Recent */}
      <FlatList
        data={searched ? companies : []}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.blue}
          />
        }
        ListHeaderComponent={
          !searched && stats?.recent_companies?.length ? (
            <View>
              <View style={styles.sectionHeader}>
                <Ionicons name="time-outline" size={15} color={Colors.textMuted} />
                <Text style={styles.sectionTitle}>Recently Analyzed</Text>
              </View>
              {stats.recent_companies.slice(0, 5).map((name, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.recentRow}
                  onPress={() => { setQuery(name); }}
                  activeOpacity={0.7}
                >
                  <Ionicons name="business-outline" size={15} color={Colors.gray400} />
                  <Text style={styles.recentText}>{name}</Text>
                  <Ionicons name="arrow-up-outline" size={13} color={Colors.gray600} style={{ transform: [{ rotate: '45deg' }] }} />
                </TouchableOpacity>
              ))}
            </View>
          ) : null
        }
        ListEmptyComponent={
          searched && !loading ? (
            <View style={styles.emptyBox}>
              <Ionicons name="search-outline" size={44} color={Colors.gray600} />
              <Text style={styles.emptyText}>No companies found</Text>
              <Text style={styles.emptyHint}>Try a different name, domain, or sector</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <CompanyCard
            company={item}
            onPress={() => router.push({ pathname: '/company/[slug]', params: { slug: item.slug, name: item.name } })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  hero: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.base,
    gap: Spacing.md,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroTitle: {
    fontSize: Typography['3xl'],
    fontWeight: Typography.extrabold,
    color: Colors.white,
    letterSpacing: -0.8,
  },
  heroSub: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statPill: {
    backgroundColor: Colors.blue + '20',
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.blue + '30',
  },
  statNum: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.blue,
  },
  statLabel: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
  },
  chips: {
    flexDirection: 'row',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  chip: {
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  chipText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    fontWeight: Typography.medium,
  },
  list: {
    padding: Spacing.base,
    paddingBottom: Spacing['3xl'],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.navyLight,
  },
  recentText: {
    flex: 1,
    fontSize: Typography.base,
    color: Colors.textSecondary,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
    gap: Spacing.md,
  },
  emptyText: {
    fontSize: Typography.lg,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
  },
  emptyHint: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textAlign: 'center',
  },
});
