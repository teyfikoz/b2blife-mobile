import { useLang } from '../../hooks/useLang';
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, ai, type Company } from '../../lib/api';
import { CompanyCard } from '../../components/CompanyCard';
import { SearchBar } from '../../components/SearchBar';
import { type ThemeColors, Typography, Spacing, Radius } from '../../lib/theme';
import { useTheme } from '../../lib/ThemeContext';

const SECTORS = ['Technology', 'Finance', 'Healthcare', 'Retail', 'Manufacturing', 'Energy', 'Media', 'Real Estate'];
const COUNTRIES = ['US', 'UK', 'DE', 'FR', 'TR', 'CA', 'AU', 'SG'];

export default function IntelligenceScreen() {
  const { t } = useLang();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const [query, setQuery] = useState('');
  const [sector, setSector] = useState('');
  const [country, setCountry] = useState('');
  const [results, setResults] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [aiInsight, setAiInsight] = useState('');
  const [aiInsightLoading, setAiInsightLoading] = useState(false);

  const [failed, setFailed] = useState(false);
  const requestId = React.useRef(0);
  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    const id = ++requestId.current;
    setFailed(false);
    setAiInsightLoading(false);
    setLoading(true);
    setSearched(true);
    setShowFilters(false);
    setAiInsight('');
    try {
      const data = await api.discoverCompanies(query.trim(), sector || undefined, country || undefined);
      if (id !== requestId.current) return;
      setResults(data ?? []);
      // Kick off AI insight in background
      if (data?.length > 0) {
        setAiInsightLoading(true);
        ai.searchInsight(query.trim(), data.slice(0, 6).map((c: Company) => c.name))
          .then((r) => { if (id === requestId.current) setAiInsight(r.reply); })
          .catch(() => {})
          .finally(() => { if (id === requestId.current) setAiInsightLoading(false); });
      }
    } catch {
      if (id !== requestId.current) return;
      setFailed(true);
      setResults([]);
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [query, sector, country]);

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: colors.bg }]}>
      {/* Fixed header */}
      <View style={[styles.header, { backgroundColor: colors.bgHeader, borderBottomColor: colors.surfaceBorder }]}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.title}>{t('intel_title')}</Text>
            <Text style={styles.subtitle}>{t('intel_subtitle')}</Text>
          </View>
          <TouchableOpacity style={styles.filterBtn} onPress={() => setShowFilters(true)} hitSlop={8}>
            <Ionicons name="options-outline" size={20} color={sector || country ? colors.accent : colors.textSecondary} />
            {(sector || country) && <View style={styles.filterDot} />}
          </TouchableOpacity>
        </View>

        <View style={styles.searchRow}>
          <View style={{ flex: 1 }}>
            <SearchBar
              placeholder={t('intel_search_hint')}
              value={query}
              onChangeText={setQuery}
              onSubmit={handleSearch}
              loading={loading}
              autoFocus={!searched}
            />
          </View>
          <TouchableOpacity style={styles.searchBtn} onPress={handleSearch} activeOpacity={0.8}>
            <Text style={styles.searchBtnText}>{t('home_search_btn')}</Text>
          </TouchableOpacity>
        </View>

        {(sector || country) && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.activeFilters}>
            {sector ? (
              <TouchableOpacity style={styles.activeChip} onPress={() => setSector('')}>
                <Text style={styles.activeChipText}>{sector}</Text>
                <Ionicons name="close" size={12} color={colors.accent} />
              </TouchableOpacity>
            ) : null}
            {country ? (
              <TouchableOpacity style={styles.activeChip} onPress={() => setCountry('')}>
                <Text style={styles.activeChipText}>{country}</Text>
                <Ionicons name="close" size={12} color={colors.accent} />
              </TouchableOpacity>
            ) : null}
          </ScrollView>
        )}
      </View>

      {/* Results */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.loadingText}>{t('analyzing')}</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => String(item.id)}
          style={{ flex: 1 }}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          ListHeaderComponent={
            searched && results.length > 0 ? (
              <View>
                <Text style={styles.resultCount}>{results.length} companies found</Text>
                {(aiInsightLoading || aiInsight) && (
                  <View style={styles.aiInsightCard}>
                    <View style={styles.aiInsightHeader}>
                      <Ionicons name="sparkles" size={13} color={colors.accent} />
                      <Text style={styles.aiInsightLabel}>AI Market Insight</Text>
                      {aiInsightLoading && <ActivityIndicator size="small" color={colors.accent} style={{ marginLeft: 'auto' }} />}
                    </View>
                    {aiInsight ? (
                      <Text style={styles.aiInsightText}>{aiInsight}</Text>
                    ) : (
                      <Text style={styles.aiInsightText}>Analyzing competitive landscape…</Text>
                    )}
                  </View>
                )}
              </View>
            ) : undefined
          }
          ListEmptyComponent={() => searched ? (
              <View style={styles.emptyBox}>
                <Ionicons name="telescope-outline" size={48} color={colors.textMuted} />
                <Text style={styles.emptyText}>{failed ? t('network_error') : t('home_no_results')}</Text>
              </View>
            ) : (
              <View style={styles.hintBox}>
                <Ionicons name="search-circle-outline" size={56} color={colors.surface} />
                <Text style={styles.hintTitle}>{t('intel_search')}</Text>
                <Text style={styles.hintText}>
                  {t('intel_summary')}
                </Text>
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

      {/* Filter bottom sheet */}
      <Modal visible={showFilters} animationType="slide" transparent presentationStyle="overFullScreen">
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setShowFilters(false)} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.base, backgroundColor: colors.bgMid }]}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{t('filters')}</Text>
            <TouchableOpacity onPress={() => setShowFilters(false)} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.filterLabel}>{t('sector')}</Text>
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

          <Text style={styles.filterLabel}>{t('country')}</Text>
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

          <TouchableOpacity
            style={styles.applyBtn}
            onPress={() => { setShowFilters(false); if (query) handleSearch(); }}
          >
            <Text style={styles.applyBtnText}>{t('apply_filters')}</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Web modal */}
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: {
    backgroundColor: colors.bgMid,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface,
  },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  title: { fontSize: Typography['2xl'], fontWeight: Typography.bold, color: colors.textPrimary, letterSpacing: -0.5 },
  subtitle: { fontSize: Typography.sm, color: colors.textSecondary, marginTop: 2 },
  filterBtn: { padding: Spacing.sm, position: 'relative' },
  filterDot: { position: 'absolute', top: 6, right: 6, width: 7, height: 7, borderRadius: 3.5, backgroundColor: colors.accent },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  searchBtn: {
    backgroundColor: colors.accent, borderRadius: Radius.lg,
    paddingHorizontal: Spacing.base, height: 46, justifyContent: 'center',
  },
  searchBtnText: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: colors.textOnAccent },
  activeFilters: { gap: Spacing.sm, paddingVertical: 2 },
  activeChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: colors.accent + '20', borderRadius: Radius.full,
    paddingHorizontal: Spacing.md, paddingVertical: 4,
    borderWidth: 1, borderColor: colors.accent + '40',
  },
  activeChipText: { fontSize: Typography.xs, color: colors.accent, fontWeight: Typography.medium },
  list: { padding: Spacing.base, paddingBottom: Spacing['2xl'], flexGrow: 1 },
  resultCount: { fontSize: Typography.sm, color: colors.textMuted, marginBottom: Spacing.sm },
  aiInsightCard: {
    backgroundColor: colors.accent + '10', borderRadius: Radius.lg,
    borderWidth: 1, borderColor: colors.accent + '25',
    padding: Spacing.md, marginBottom: Spacing.md, gap: 6,
  },
  aiInsightHeader: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  aiInsightLabel: { fontSize: Typography.xs, fontWeight: Typography.semibold, color: colors.accent, textTransform: 'uppercase', letterSpacing: 0.5 },
  aiInsightText: { fontSize: Typography.sm, color: colors.textSecondary, lineHeight: 19 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md },
  loadingText: { fontSize: Typography.sm, color: colors.textSecondary },
  emptyBox: { alignItems: 'center', paddingVertical: Spacing['4xl'], gap: Spacing.base },
  emptyText: { fontSize: Typography.lg, fontWeight: Typography.semibold, color: colors.textSecondary },
  hintBox: { alignItems: 'center', paddingVertical: Spacing['4xl'], paddingHorizontal: Spacing['2xl'], gap: Spacing.md },
  hintTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: colors.textPrimary, textAlign: 'center' },
  hintText: { fontSize: Typography.sm, color: colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  webBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md,
    borderRadius: Radius.lg, borderWidth: 1, borderColor: colors.accent + '40', marginTop: Spacing.sm,
  },
  webBtnText: { fontSize: Typography.sm, color: colors.accent, fontWeight: Typography.medium },
  // Sheet
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: {
    backgroundColor: colors.bgMid,
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: Spacing.xl, gap: Spacing.md,
  },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: colors.textMuted, alignSelf: 'center', marginBottom: Spacing.sm },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: colors.textPrimary },
  filterLabel: { fontSize: Typography.xs, fontWeight: Typography.semibold, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  filterChip: {
    paddingHorizontal: Spacing.md, paddingVertical: 7,
    borderRadius: Radius.full, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.surfaceBorder,
  },
  filterChipActive: { backgroundColor: colors.accent + '20', borderColor: colors.accent },
  filterChipText: { fontSize: Typography.sm, color: colors.textSecondary },
  filterChipTextActive: { color: colors.accent, fontWeight: Typography.semibold },
  applyBtn: { backgroundColor: colors.accent, borderRadius: Radius.lg, paddingVertical: Spacing.md, alignItems: 'center', marginTop: Spacing.sm },
  applyBtnText: { fontSize: Typography.base, fontWeight: Typography.semibold, color: colors.textOnAccent },
});
