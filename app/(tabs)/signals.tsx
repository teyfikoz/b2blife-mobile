import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../src/components/Screen';
import { SignalCard } from '../../src/components/SignalCard';
import { api, type Signal, type WatchlistItem } from '../../src/lib/api';
import { Colors, Typography, Spacing, Radius } from '../../src/lib/theme';

type Tab = 'signals' | 'watchlist';

export default function SignalsScreen() {
  const [activeTab, setActiveTab] = useState<Tab>('signals');
  const [signals, setSignals] = useState<Signal[]>([]);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [scanDomain, setScanDomain] = useState('');
  const [scanning, setScanning] = useState(false);
  const [signalError, setSignalError] = useState<string | null>(null);

  useEffect(() => {
    loadSignals();
    loadWatchlist();
  }, []);

  async function loadSignals() {
    setLoading(true);
    setSignalError(null);
    try {
      const data = await api.getFounderSignals(30);
      setSignals(data.signals ?? []);
    } catch (e) {
      setSignalError('Could not load signals');
    } finally {
      setLoading(false);
    }
  }

  async function loadWatchlist() {
    try {
      const data = await api.getWatchlist();
      setWatchlist(data.items ?? []);
    } catch {}
  }

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([loadSignals(), loadWatchlist()]);
    setRefreshing(false);
  }, []);

  async function handleScan() {
    const domain = scanDomain.trim().replace(/^https?:\/\//, '').split('/')[0];
    if (!domain) return;
    setScanning(true);
    try {
      await api.scanCompany(domain);
      setScanDomain('');
      await loadSignals();
      Alert.alert('Scan Started', `FounderSignal is now monitoring ${domain}`);
    } catch (e) {
      Alert.alert('Scan Failed', e instanceof Error ? e.message : 'Try again');
    } finally {
      setScanning(false);
    }
  }

  async function handleRemoveFromWatchlist(companyId: number) {
    try {
      await api.removeFromWatchlist(companyId);
      setWatchlist((prev) => prev.filter((w) => w.company_id !== companyId));
    } catch {}
  }

  const renderSignalHeader = () => (
    <View style={styles.scanBox}>
      <Text style={styles.scanLabel}>Scan a Company</Text>
      <View style={styles.scanRow}>
        <TextInput
          style={styles.scanInput}
          placeholder="company.com"
          placeholderTextColor={Colors.gray500}
          value={scanDomain}
          onChangeText={setScanDomain}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          returnKeyType="go"
          onSubmitEditing={handleScan}
          selectionColor={Colors.blue}
        />
        <TouchableOpacity
          style={[styles.scanBtn, scanning && styles.scanBtnDisabled]}
          onPress={handleScan}
          disabled={scanning}
        >
          {scanning ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <Text style={styles.scanBtnText}>Scan</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <Screen>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.pageTitle}>FounderSignal</Text>
          <Text style={styles.pageSub}>Live business intelligence</Text>
        </View>
        <TouchableOpacity
          style={styles.digestBtn}
          onPress={() => router.push({ pathname: '/agent/[type]', params: { type: 'founder-signal', url: 'https://b2blife.com/founder-signal', title: 'FounderSignal' } })}
          hitSlop={4}
        >
          <Ionicons name="open-outline" size={18} color={Colors.blue} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['signals', 'watchlist'] as Tab[]).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'signals' ? 'Live Signals' : 'Watchlist'}
              {tab === 'signals' && signals.length > 0 && (
                <Text style={styles.tabCount}> {signals.length}</Text>
              )}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      {activeTab === 'signals' ? (
        <FlatList
          data={signals}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <SignalCard
              signal={item}
              onPress={() => router.push(`/signal/${item.id}`)}
            />
          )}
          ListHeaderComponent={renderSignalHeader}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.empty}>
                {signalError ? (
                  <>
                    <Ionicons name="warning-outline" size={40} color={Colors.gray600} />
                    <Text style={styles.emptyText}>{signalError}</Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="pulse-outline" size={48} color={Colors.gray600} />
                    <Text style={styles.emptyText}>No signals yet</Text>
                    <Text style={styles.emptySubtext}>Scan a company to start tracking</Text>
                  </>
                )}
              </View>
            ) : undefined
          }
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.blue} />
          }
        />
      ) : (
        <FlatList
          data={watchlist}
          keyExtractor={(item) => String(item.company_id)}
          renderItem={({ item }) => (
            <View style={styles.watchItem}>
              <View style={styles.watchIcon}>
                <Ionicons name="business-outline" size={18} color={Colors.blue} />
              </View>
              <View style={styles.watchInfo}>
                <Text style={styles.watchName}>{item.company_name}</Text>
                {item.domain && <Text style={styles.watchDomain}>{item.domain}</Text>}
              </View>
              <TouchableOpacity
                onPress={() => handleRemoveFromWatchlist(item.company_id)}
                hitSlop={8}
              >
                <Ionicons name="trash-outline" size={18} color={Colors.red} />
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="eye-outline" size={48} color={Colors.gray600} />
              <Text style={styles.emptyText}>No companies watched</Text>
              <Text style={styles.emptySubtext}>Scan a company to add it here</Text>
            </View>
          }
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.base,
    paddingBottom: Spacing.sm,
  },
  pageTitle: {
    fontSize: Typography['2xl'],
    fontWeight: Typography.extrabold,
    color: Colors.white,
    letterSpacing: -0.6,
  },
  pageSub: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  digestBtn: {
    width: 38,
    height: 38,
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  tab: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    backgroundColor: Colors.navyLight,
  },
  tabActive: {
    backgroundColor: Colors.blue + '20',
    borderColor: Colors.blue,
  },
  tabText: {
    fontSize: Typography.sm,
    fontWeight: Typography.medium,
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.blue,
    fontWeight: Typography.semibold,
  },
  tabCount: {
    fontSize: Typography.xs,
    color: Colors.blue,
  },
  list: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing['4xl'],
  },
  scanBox: {
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  scanLabel: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  scanRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  scanInput: {
    flex: 1,
    backgroundColor: Colors.navy,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: Typography.base,
    color: Colors.white,
  },
  scanBtn: {
    backgroundColor: Colors.blue,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 68,
  },
  scanBtnDisabled: {
    opacity: 0.6,
  },
  scanBtnText: {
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
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: Typography.base,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  watchItem: {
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
  watchIcon: {
    width: 38,
    height: 38,
    backgroundColor: Colors.blue + '15',
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  watchInfo: { flex: 1 },
  watchName: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.white,
  },
  watchDomain: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
});
