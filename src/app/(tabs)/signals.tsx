import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Modal,
  Alert,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, type Signal, type WatchlistItem } from '../../lib/api';
import { SignalCard } from '../../components/SignalCard';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../lib/theme';

type Tab = 'signals' | 'watchlist' | 'digest';

export default function SignalsScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('signals');
  const [signals, setSignals] = useState<Signal[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [digest, setDigest] = useState<{ digest: string; generated_at: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [scanDomain, setScanDomain] = useState('');
  const [scanning, setScanning] = useState(false);

  const loadSignals = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getFounderSignals(30);
      setSignals(data.signals ?? []);
    } catch {
      setSignals([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadWatchlist = useCallback(async () => {
    try {
      const data = await api.getWatchlist();
      setWatchlist(data.items ?? []);
    } catch {
      setWatchlist([]);
    }
  }, []);

  const loadDigest = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getDigest();
      setDigest(data);
    } catch {
      setDigest(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'signals') loadSignals();
    else if (tab === 'watchlist') { setLoading(false); loadWatchlist(); }
    else if (tab === 'digest') loadDigest();
  }, [tab]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    const p = tab === 'signals' ? loadSignals()
      : tab === 'watchlist' ? loadWatchlist()
      : loadDigest();
    p.finally(() => setRefreshing(false));
  }, [tab, loadSignals, loadWatchlist, loadDigest]);

  const handleScan = useCallback(async () => {
    if (!scanDomain.trim()) return;
    setScanning(true);
    try {
      const results = await api.scanCompany(scanDomain.trim());
      if (results.length > 0) {
        setSignals((prev) => [...results, ...prev]);
        setTab('signals');
      }
      setScanDomain('');
      Alert.alert('Scan Complete', `Found ${results.length} signal(s) for ${scanDomain}`);
    } catch (e: any) {
      Alert.alert('Scan Failed', e?.message ?? 'Could not scan domain');
    } finally {
      setScanning(false);
    }
  }, [scanDomain]);

  const handleRemoveFromWatchlist = useCallback(async (companyId: number) => {
    try {
      await api.removeFromWatchlist(companyId);
      setWatchlist((prev) => prev.filter((w) => w.company_id !== companyId));
    } catch {}
  }, []);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>FounderSignal</Text>
          <Text style={styles.subtitle}>Live business intelligence</Text>
        </View>
        {signals.length > 0 && tab === 'signals' && (
          <View style={styles.countPill}>
            <View style={styles.liveDot} />
            <Text style={styles.countText}>{signals.length} live</Text>
          </View>
        )}
      </View>

      {/* Scan bar */}
      <View style={styles.scanRow}>
        <View style={styles.scanInput}>
          <Ionicons name="scan-outline" size={16} color={Colors.gray400} style={{ marginRight: 6 }} />
          <TextInput
            style={styles.scanText}
            placeholder="Scan a domain (e.g. stripe.com)"
            placeholderTextColor={Colors.gray500}
            value={scanDomain}
            onChangeText={setScanDomain}
            onSubmitEditing={handleScan}
            returnKeyType="go"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            selectionColor={Colors.green}
          />
        </View>
        <TouchableOpacity
          style={[styles.scanBtn, scanning && { opacity: 0.6 }]}
          onPress={handleScan}
          disabled={scanning}
          activeOpacity={0.8}
        >
          {scanning
            ? <ActivityIndicator size="small" color={Colors.white} />
            : <Text style={styles.scanBtnText}>Scan</Text>
          }
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {(['signals', 'watchlist', 'digest'] as Tab[]).map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
            onPress={() => setTab(t)}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.green} />
          <Text style={styles.loadingText}>
            {tab === 'digest' ? 'Generating digest…' : 'Loading…'}
          </Text>
        </View>
      ) : tab === 'signals' ? (
        <FlatList
          data={signals}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.green} />}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="pulse-outline" size={48} color={Colors.gray600} />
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
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.green} />}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="eye-outline" size={48} color={Colors.gray600} />
              <Text style={styles.emptyText}>Watchlist is empty</Text>
              <Text style={styles.emptyHint}>Add companies to track their signals</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.watchRow}>
              <View style={styles.watchAvatar}>
                <Text style={styles.watchInitials}>
                  {item.company_name.slice(0, 2).toUpperCase()}
                </Text>
              </View>
              <View style={styles.watchInfo}>
                <Text style={styles.watchName}>{item.company_name}</Text>
                {item.domain && <Text style={styles.watchDomain}>{item.domain}</Text>}
              </View>
              <TouchableOpacity
                hitSlop={12}
                onPress={() => handleRemoveFromWatchlist(item.company_id)}
              >
                <Ionicons name="close-circle-outline" size={22} color={Colors.gray500} />
              </TouchableOpacity>
            </View>
          )}
        />
      ) : (
        // Digest tab
        <View style={styles.digestContainer}>
          {digest ? (
            <>
              <View style={styles.digestHeader}>
                <Ionicons name="newspaper-outline" size={18} color={Colors.amber} />
                <Text style={styles.digestDate}>
                  {new Date(digest.generated_at).toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}
                </Text>
              </View>
              <Text style={styles.digestText}>{digest.digest}</Text>
            </>
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="document-text-outline" size={48} color={Colors.gray600} />
              <Text style={styles.emptyText}>No digest available</Text>
              <Text style={styles.emptyHint}>Digest is generated daily from your signals</Text>
            </View>
          )}
        </View>
      )}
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
  title: { fontSize: Typography['2xl'], fontWeight: Typography.bold, color: Colors.white, letterSpacing: -0.5 },
  subtitle: { fontSize: Typography.sm, color: Colors.textSecondary, marginTop: 2 },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.green + '15',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.green + '30',
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.green },
  countText: { fontSize: Typography.xs, fontWeight: Typography.semibold, color: Colors.green },
  scanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  scanInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    paddingHorizontal: Spacing.md,
    height: 44,
  },
  scanText: { flex: 1, fontSize: Typography.sm, color: Colors.white, paddingVertical: 0 },
  scanBtn: {
    backgroundColor: Colors.green,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.base,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 60,
  },
  scanBtnText: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: Colors.white },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.navyLight,
  },
  tabBtn: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    marginBottom: -1,
  },
  tabBtnActive: { borderBottomColor: Colors.green },
  tabText: { fontSize: Typography.sm, color: Colors.textMuted, fontWeight: Typography.medium },
  tabTextActive: { color: Colors.green, fontWeight: Typography.semibold },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md },
  loadingText: { fontSize: Typography.sm, color: Colors.textSecondary },
  list: { padding: Spacing.base, paddingBottom: Spacing['3xl'] },
  emptyBox: { alignItems: 'center', paddingVertical: Spacing['4xl'], gap: Spacing.md },
  emptyText: { fontSize: Typography.lg, fontWeight: Typography.semibold, color: Colors.textSecondary },
  emptyHint: { fontSize: Typography.sm, color: Colors.textMuted, textAlign: 'center' },
  // Watchlist
  watchRow: {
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
  watchAvatar: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.blue + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  watchInitials: { fontSize: Typography.sm, fontWeight: Typography.bold, color: Colors.blue },
  watchInfo: { flex: 1 },
  watchName: { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.white },
  watchDomain: { fontSize: Typography.sm, color: Colors.textMuted, marginTop: 2 },
  // Digest
  digestContainer: { flex: 1, padding: Spacing.base },
  digestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  digestDate: { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.amber },
  digestText: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    lineHeight: 24,
  },
});
