import { useLang } from '../../hooks/useLang';
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert,
  Linking,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, ApiError, webUrl, type Signal, type WatchlistItem } from '../../lib/api';
import { SignalCard } from '../../components/SignalCard';
import { type ThemeColors, Typography, Spacing, Radius } from '../../lib/theme';
import { useTheme } from '../../lib/ThemeContext';

type Tab = 'signals' | 'watchlist' | 'digest';

export default function SignalsScreen() {
  const { t } = useLang();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const [tab, setTab] = useState<Tab>('signals');
  const [signals, setSignals] = useState<Signal[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [digest, setDigest] = useState<{ digest: string; generated_at: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [scanDomain, setScanDomain] = useState('');
  const [scanning, setScanning] = useState(false);

  const [issue, setIssue] = useState<'session' | 'network' | null>(null);
  const sequence = React.useRef(0);
  const loadTab = useCallback(() => {
    const id = ++sequence.current;
    const load = tab === 'signals'
      ? api.getFounderSignals(30).then(data => {
          if (id === sequence.current) setSignals(data.signals ?? []);
        })
      : tab === 'watchlist'
        ? api.getWatchlist().then(data => {
            if (id === sequence.current) setWatchlist(data.items ?? []);
          })
        : api.getDigest().then(data => {
            if (id === sequence.current) setDigest(data);
          });
    return load.catch(error => {
      if (id === sequence.current) setIssue(error instanceof ApiError && error.status === 401 ? 'session' : 'network');
    }).finally(() => {
      if (id === sequence.current) {
        setLoading(false);
        setRefreshing(false);
      }
    });
  }, [tab]);

  useEffect(() => { void loadTab(); }, [loadTab]);
  const selectTab = (next: Tab) => {
    if (next === tab) return;
    sequence.current++;
    setIssue(null);
    setLoading(true);
    setTab(next);
  };
  const handleRefresh = () => {
    setIssue(null);
    setRefreshing(true);
    void loadTab();
  };

  const handleScan = async () => {
    const domain = scanDomain.trim();
    if (!domain) return;
    setScanning(true);
    try {
      const results = await api.scanCompany(domain);
      if (results.length > 0) {
        setSignals((prev) => [...results, ...prev]);
        selectTab('signals');
      }
      setScanDomain('');
      Alert.alert('Scan Complete', `Found ${results.length} signal(s) for ${domain}`);
    } catch (e: any) {
      Alert.alert('Scan Failed', e?.message ?? 'Could not scan domain');
    } finally {
      setScanning(false);
    }
  };

  const handleRemove = useCallback(async (companyId: number) => {
    try {
      await api.removeFromWatchlist(companyId);
      setWatchlist((prev) => prev.filter((w) => w.company_id !== companyId));
    } catch { Alert.alert('Could not update watchlist', 'Please try again.'); }
  }, []);

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: colors.bg }]}>
      {/* Fixed header */}
      <View style={[styles.header, { backgroundColor: colors.bgHeader, borderBottomColor: colors.surfaceBorder }]}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.title}>FounderSignal</Text>
            <Text style={styles.subtitle}>Live business intelligence</Text>
          </View>
          {signals.length > 0 && tab === 'signals' && (
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>{signals.length}</Text>
            </View>
          )}
        </View>

        {/* Scan bar */}
        {!issue && !loading && <View style={styles.scanRow}>
          <View style={styles.scanInputBox}>
            <Ionicons name="scan-outline" size={16} color={colors.textSecondary} />
            <TextInput
              style={styles.scanInput}
              placeholder="Scan a domain (e.g. stripe.com)"
              placeholderTextColor={colors.textMuted}
              value={scanDomain}
              onChangeText={setScanDomain}
              onSubmitEditing={handleScan}
              returnKeyType="go"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              selectionColor={colors.green}
            />
          </View>
          <TouchableOpacity
            style={[styles.scanBtn, scanning && styles.scanBtnDisabled]}
            onPress={handleScan}
            disabled={scanning}
            activeOpacity={0.8}
          >
            {scanning
              ? <ActivityIndicator size="small" color={colors.textOnAccent} />
              : <Text style={styles.scanBtnText}>Scan</Text>
            }
          </TouchableOpacity>
        </View>}

        {/* Tabs */}
        <View style={styles.tabRow}>
          {(['signals', 'watchlist', 'digest'] as Tab[]).map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
              onPress={() => selectTab(t)}
              activeOpacity={0.8}
            >
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Content */}
      {issue ? (
        <View style={[styles.center, { paddingHorizontal: 24, gap: 12 }]}>
          <Text style={{ color: colors.textPrimary, textAlign: 'center' }}>
            {issue === 'session' ? t('session_needed') : t('network_error')}
          </Text>
          {issue === 'session' && (
            <TouchableOpacity accessibilityRole="link" style={{ padding: 14 }}
              onPress={() => Linking.openURL(webUrl.founderSignal()).catch(() => Alert.alert(t('error_title'), webUrl.founderSignal()))}>
              <Text style={{ color: colors.accent }}>{t('open_in_browser')}</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity accessibilityRole="button" style={{ padding: 14 }} onPress={() => { setIssue(null); setLoading(true); void loadTab(); }}>
            <Text style={{ color: colors.accent }}>{t('error_retry')}</Text>
          </TouchableOpacity>
        </View>
      ) : loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.green} />
        </View>
      ) : tab === 'signals' ? (
        <FlatList
          data={signals}
          keyExtractor={(item) => String(item.id)}
          style={{ flex: 1 }}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          removeClippedSubviews
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.green} />
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="pulse-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>No signals yet</Text>
              <Text style={styles.emptyHint}>Scan a domain above to detect business signals</Text>
            </View>
          }
          renderItem={({ item }) => (
            <SignalCard
              signal={item}
              onPress={() => router.push({ pathname: '/signal/[id]', params: { id: item.id } })}
            />
          )}
        />
      ) : tab === 'watchlist' ? (
        <FlatList
          data={watchlist}
          keyExtractor={(item) => String(item.company_id)}
          style={{ flex: 1 }}
          contentContainerStyle={styles.list}
          removeClippedSubviews
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.green} />
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="eye-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>Watchlist is empty</Text>
              <Text style={styles.emptyHint}>Add companies from their detail page</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.watchRow}>
              <View style={styles.watchAvatar}>
                <Text style={styles.watchInitials}>{item.company_name.slice(0, 2).toUpperCase()}</Text>
              </View>
              <View style={styles.watchInfo}>
                <Text style={styles.watchName}>{item.company_name}</Text>
                {item.domain && <Text style={styles.watchDomain}>{item.domain}</Text>}
              </View>
              <TouchableOpacity hitSlop={12} onPress={() => handleRemove(item.company_id)}>
                <Ionicons name="close-circle-outline" size={22} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          )}
        />
      ) : (
        // Digest
        <FlatList
          data={digest ? [{ key: 'digest', digest: digest.digest, date: digest.generated_at }] : []}
          keyExtractor={(item) => item.key}
          style={{ flex: 1 }}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="document-text-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>No digest available</Text>
              <Text style={styles.emptyHint}>Generated daily from your signals</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View>
              <View style={styles.digestHeader}>
                <Ionicons name="newspaper-outline" size={18} color={colors.amber} />
                <Text style={styles.digestDate}>
                  {new Date(item.date).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}
                </Text>
              </View>
              <Text style={styles.digestText}>{item.digest}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: {
    backgroundColor: colors.bgMid,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface,
    gap: Spacing.sm,
  },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  title: { fontSize: Typography['2xl'], fontWeight: Typography.bold, color: colors.textPrimary, letterSpacing: -0.5 },
  subtitle: { fontSize: Typography.sm, color: colors.textSecondary, marginTop: 2 },
  livePill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: colors.green + '15', borderRadius: Radius.full,
    paddingHorizontal: Spacing.md, paddingVertical: 6,
    borderWidth: 1, borderColor: colors.green + '30',
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.green },
  liveText: { fontSize: Typography.xs, fontWeight: Typography.semibold, color: colors.green },
  scanRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  scanInputBox: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: colors.surfaceBorder,
    paddingHorizontal: Spacing.md, height: 44,
  },
  scanInput: { flex: 1, fontSize: Typography.sm, color: colors.textPrimary, paddingVertical: 0 },
  scanBtn: {
    backgroundColor: colors.accent, borderRadius: Radius.lg,
    paddingHorizontal: Spacing.base, height: 44,
    justifyContent: 'center', alignItems: 'center', minWidth: 60,
  },
  scanBtnDisabled: { opacity: 0.6 },
  scanBtnText: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: colors.textOnAccent },
  tabRow: { flexDirection: 'row', marginTop: Spacing.xs },
  tabBtn: {
    flex: 1, alignItems: 'center', paddingVertical: Spacing.sm,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabBtnActive: { borderBottomColor: colors.green },
  tabText: { fontSize: Typography.sm, color: colors.textMuted, fontWeight: Typography.medium },
  tabTextActive: { color: colors.green, fontWeight: Typography.semibold },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: Spacing.base, paddingBottom: Spacing['2xl'], flexGrow: 1 },
  emptyBox: { alignItems: 'center', paddingVertical: Spacing['4xl'], gap: Spacing.md },
  emptyText: { fontSize: Typography.lg, fontWeight: Typography.semibold, color: colors.textSecondary },
  emptyHint: { fontSize: Typography.sm, color: colors.textMuted, textAlign: 'center' },
  watchRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: Radius.lg,
    padding: Spacing.base, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: colors.surfaceBorder, gap: Spacing.md,
  },
  watchAvatar: {
    width: 40, height: 40, borderRadius: Radius.md,
    backgroundColor: colors.accent + '20', justifyContent: 'center', alignItems: 'center',
  },
  watchInitials: { fontSize: Typography.sm, fontWeight: Typography.bold, color: colors.accent },
  watchInfo: { flex: 1 },
  watchName: { fontSize: Typography.base, fontWeight: Typography.semibold, color: colors.textPrimary },
  watchDomain: { fontSize: Typography.sm, color: colors.textMuted, marginTop: 2 },
  digestHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.base },
  digestDate: { fontSize: Typography.base, fontWeight: Typography.semibold, color: colors.amber },
  digestText: { fontSize: Typography.base, color: colors.textSecondary, lineHeight: 24 },
});
