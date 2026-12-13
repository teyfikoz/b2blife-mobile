import { useLang } from '../../../hooks/useLang';
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, type Company, type LandingStats } from '../../../lib/api';
import { CompanyCard } from '../../../components/CompanyCard';
import { SearchBar } from '../../../components/SearchBar';
import { Typography, Spacing, Radius } from '../../../lib/theme';
import { useTheme } from '../../../lib/ThemeContext';

const QUICK_FILTERS = ['SaaS', 'Fintech', 'Healthcare', 'E-commerce', 'AI'];

export default function DiscoverScreen() {
  const { lang, t } = useLang();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [stats, setStats] = useState<LandingStats | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searched, setSearched] = useState(false);

  const [statsFailed, setStatsFailed] = useState(false);
  const [searchFailed, setSearchFailed] = useState(false);
  const requestId = React.useRef(0);
  const loadStats = useCallback(() => api.getLandingStats()
    .then(data => {
      setStats(data);
      setStatsFailed(false);
    })
    .catch(() => setStatsFailed(true)), []);

  useEffect(() => { void loadStats(); }, [loadStats]);

  const handleSearch = useCallback(async (q?: string) => {
    const term = (q ?? query).trim();
    if (!term) return;
    const id = ++requestId.current;
    setSearchFailed(false);
    setCompanies([]);
    if (q) setQuery(q);
    setLoading(true);
    setSearched(true);
    try {
      const results = await api.discoverCompanies(term);
      if (id === requestId.current) setCompanies(results ?? []);
    } catch {
      if (id === requestId.current) setSearchFailed(true);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [query]);

  const handleClear = useCallback(() => {
    requestId.current++;
    setLoading(false);
    setSearchFailed(false);
    setQuery('');
    setCompanies([]);
    setSearched(false);
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    if (searched && query.trim()) await handleSearch();
    else await loadStats();
    setRefreshing(false);
  }, [loadStats, searched, query, handleSearch]);

  const s = makeStyles(colors);

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      {/* Header: search-first */}
      <View style={s.header}>
        {/* Stat row — always visible, anchors the product purpose */}
        <View style={s.statRow}>
          <View style={s.statLeft}>
            <Text style={s.statBig}>{stats ? stats.total_analyzed.toLocaleString() : '—'}</Text>
            <Text style={s.statSub}>{t('home_stats_analyzed')}</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.statRight}>
            <Ionicons name="analytics-outline" size={18} color={colors.accent} />
            <Text style={s.statRightText}>{lang === 'tr' ? 'B2B İstihbarat' : 'B2B Intelligence'}</Text>
          </View>
        </View>

        <SearchBar
          placeholder={t('home_search_placeholder')}
          value={query}
          onChangeText={(t) => { setQuery(t); if (!t) handleClear(); }}
          onSubmit={() => handleSearch()}
          loading={loading}
          autoFocus={false}
        />

        {/* Quick filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.chipsContent}
          style={s.chipsScroll}
        >
          {QUICK_FILTERS.map((sector) => (
            <TouchableOpacity
              key={sector}
              style={[s.chip, query === sector && s.chipActive]}
              onPress={() => handleSearch(sector)}
              activeOpacity={0.7}
            >
              <Text style={[s.chipText, query === sector && s.chipTextActive]}>{sector}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Results */}
      <FlatList
        data={
          searched
            ? companies
            : (stats?.recent_companies ?? []).map((name, i) => ({
                id: -i - 1,
                slug: name.toLowerCase().replace(/\s+/g, '-'),
                name,
              } as Company))
        }
        keyExtractor={(item) => String(item.id)}
        style={{ flex: 1 }}
        contentContainerStyle={s.list}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.accent} />
        }
        ListHeaderComponent={
          !searched && (stats?.recent_companies?.length ?? 0) > 0 ? (
            <View style={s.sectionHeader}>
              <Ionicons name="time-outline" size={14} color={colors.textMuted} />
              <Text style={s.sectionTitle}>{t('home_recent')}</Text>
            </View>
          ) : searched && !loading && !searchFailed ? (
            <Text style={s.resultCount}>{companies.length} {lang === 'tr' ? 'sonuç' : companies.length === 1 ? 'result' : 'results'}</Text>
          ) : undefined
        }
        ListEmptyComponent={
          (searched ? searchFailed : statsFailed) ? (
            <View style={s.emptyBox}>
              <Text style={s.emptyText}>{t('network_error')}</Text>
              <TouchableOpacity accessibilityRole="button" onPress={handleRefresh} style={{ padding: 14 }}>
                <Text style={{ color: colors.accent }}>{t('error_retry')}</Text>
              </TouchableOpacity>
            </View>
          ) : searched && !loading ? (
            <View style={s.emptyBox}>
              <Ionicons name="search-outline" size={44} color={colors.textMuted} />
              <Text style={s.emptyText}>{t('home_no_results')}</Text>
              <Text style={s.emptyHint}>{t('search_hint')}</Text>
            </View>
          ) : !searched && !stats ? (
            <View style={s.emptyBox}>
              <ActivityIndicator color={colors.accent} />
            </View>
          ) : undefined
        }
        renderItem={({ item }) =>
          searched ? (
            <CompanyCard
              company={item}
              onPress={() =>
                router.push({ pathname: '/company/[slug]', params: { slug: item.slug, name: item.name } })
              }
            />
          ) : (
            <TouchableOpacity
              style={s.recentRow}
              onPress={() => handleSearch(item.name)}
              activeOpacity={0.7}
            >
              <Ionicons name="business-outline" size={15} color={colors.textMuted} />
              <Text style={s.recentText}>{item.name}</Text>
              <Ionicons name="arrow-forward-outline" size={14} color={colors.textMuted} />
            </TouchableOpacity>
          )
        }
      />
    </View>
  );
}

function makeStyles(c: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    header: {
      backgroundColor: c.bgHeader,
      paddingHorizontal: Spacing.base,
      paddingTop: Spacing.md,
      paddingBottom: Spacing.sm,
      gap: Spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: c.surfaceBorder,
    },

    // Stat row
    statRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.base,
    },
    statLeft: { gap: 2 },
    statBig: {
      fontSize: Typography['3xl'],
      fontWeight: Typography.extrabold,
      color: c.accent,
      letterSpacing: -0.8,
      lineHeight: 32,
    },
    statSub: {
      fontSize: Typography.xs,
      color: c.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    statDivider: {
      width: 1,
      height: 36,
      backgroundColor: c.surfaceBorder,
    },
    statRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.xs,
      flex: 1,
    },
    statRightText: {
      fontSize: Typography.sm,
      fontWeight: Typography.semibold,
      color: c.textSecondary,
    },

    // Chips
    chipsScroll: { flexGrow: 0 },
    chipsContent: { gap: Spacing.sm, paddingRight: Spacing.base },
    chip: {
      backgroundColor: c.surface,
      borderRadius: Radius.full,
      paddingHorizontal: Spacing.md,
      paddingVertical: 7,
      borderWidth: 1,
      borderColor: c.surfaceBorder,
    },
    chipActive: {
      backgroundColor: c.accentMuted,
      borderColor: c.accent,
    },
    chipText: {
      fontSize: Typography.sm,
      color: c.textSecondary,
      fontWeight: Typography.medium,
    },
    chipTextActive: { color: c.accent },

    // List
    list: { padding: Spacing.base, paddingBottom: Spacing['2xl'], flexGrow: 1 },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: Spacing.sm,
    },
    sectionTitle: {
      fontSize: Typography.xs,
      fontWeight: Typography.semibold,
      color: c.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    resultCount: {
      fontSize: Typography.sm,
      color: c.textMuted,
      marginBottom: Spacing.md,
    },
    recentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: c.surfaceBorder,
    },
    recentText: { flex: 1, fontSize: Typography.base, color: c.textSecondary },

    // Empty
    emptyBox: {
      alignItems: 'center',
      paddingVertical: Spacing['4xl'],
      gap: Spacing.md,
    },
    emptyText: {
      fontSize: Typography.lg,
      fontWeight: Typography.semibold,
      color: c.textSecondary,
    },
    emptyHint: {
      fontSize: Typography.sm,
      color: c.textMuted,
      textAlign: 'center',
    },
  });
}
