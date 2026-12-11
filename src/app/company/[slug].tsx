import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Alert,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, type Company, type AgentInfo, webUrl } from '../../lib/api';
import { WebPanel } from '../../components/WebPanel';
import { AgentCard } from '../../components/AgentCard';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../lib/theme';

function getSectorColor(sector?: string): string {
  const map: Record<string, string> = {
    technology: Colors.blue, tech: Colors.blue,
    finance: Colors.amber, healthcare: Colors.green,
    retail: Colors.purple, manufacturing: Colors.cyan,
    energy: Colors.amber,
  };
  if (!sector) return Colors.blue;
  for (const [k, v] of Object.entries(map)) {
    if (sector.toLowerCase().includes(k)) return v;
  }
  return Colors.blue;
}

function getInitials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
}

const AGENT_ICONS: Record<string, { icon: string; color: string }> = {
  'competitor-intel': { icon: 'shield-outline', color: Colors.red },
  'website-gap': { icon: 'git-compare-outline', color: Colors.purple },
  'market-radar': { icon: 'radar-outline', color: Colors.amber },
  'sentiment-scanner': { icon: 'chatbubbles-outline', color: Colors.purple },
  'tech-stack-detect': { icon: 'code-slash-outline', color: Colors.cyan },
  default: { icon: 'sparkles-outline', color: Colors.blue },
};

export default function CompanyDetailScreen() {
  const insets = useSafeAreaInsets();
  const { slug, name: nameParam } = useLocalSearchParams<{ slug: string; name?: string }>();
  const [company, setCompany] = useState<Company | null>(null);
  const [agents, setAgents] = useState<AgentInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [webUrl_, setWebUrl] = useState<string | null>(null);
  const [onWatchlist, setOnWatchlist] = useState(false);
  const [watchlistLoading, setWatchlistLoading] = useState(false);

  const load = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    try {
      const data = await api.getCompanyAgents(slug);
      setCompany(data.company);
      setAgents(data.agents ?? []);
    } catch {
      // If API fails, show a stub with the name param
      if (nameParam) {
        setCompany({ id: 0, slug, name: nameParam } as Company);
      }
    } finally {
      setLoading(false);
    }
  }, [slug, nameParam]);

  useEffect(() => { load(); }, [load]);

  const handleWatchlist = useCallback(async () => {
    if (!company?.id) return;
    setWatchlistLoading(true);
    try {
      if (onWatchlist) {
        await api.removeFromWatchlist(company.id);
        setOnWatchlist(false);
      } else {
        await api.addToWatchlist(company.id);
        setOnWatchlist(true);
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Failed');
    } finally {
      setWatchlistLoading(false);
    }
  }, [company, onWatchlist]);

  if (loading) {
    return (
      <View style={[styles.root, styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Colors.blue} />
        <Text style={styles.loadingText}>Loading company data…</Text>
      </View>
    );
  }

  const co = company ?? { id: 0, slug, name: nameParam ?? slug } as Company;
  const sectorColor = getSectorColor(co.sector);
  const initials = getInitials(co.name);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Nav */}
      <View style={styles.nav}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
          <Ionicons name="chevron-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>{co.name}</Text>
        <View style={styles.navActions}>
          <TouchableOpacity
            style={styles.navBtn}
            onPress={handleWatchlist}
            disabled={watchlistLoading}
            hitSlop={8}
          >
            {watchlistLoading
              ? <ActivityIndicator size="small" color={Colors.blue} />
              : <Ionicons name={onWatchlist ? 'eye' : 'eye-outline'} size={22} color={Colors.blue} />
            }
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.navBtn}
            onPress={() => setWebUrl(webUrl.company(slug))}
            hitSlop={8}
          >
            <Ionicons name="open-outline" size={22} color={Colors.blue} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={[styles.avatar, { backgroundColor: sectorColor + '25', borderColor: sectorColor + '50' }]}>
            <Text style={[styles.avatarText, { color: sectorColor }]}>{initials}</Text>
          </View>
          <Text style={styles.companyName}>{co.name}</Text>
          {co.sector && (
            <View style={[styles.sectorBadge, { backgroundColor: sectorColor + '20' }]}>
              <Text style={[styles.sectorText, { color: sectorColor }]}>{co.sector}</Text>
            </View>
          )}
          {co.description && (
            <Text style={styles.desc}>{co.description}</Text>
          )}
        </View>

        {/* Meta grid */}
        {(co.country || co.employee_count || co.revenue_range || co.trust_score) && (
          <View style={styles.metaGrid}>
            {co.country && (
              <View style={styles.metaCell}>
                <Ionicons name="location-outline" size={16} color={Colors.textMuted} />
                <Text style={styles.metaLabel}>Location</Text>
                <Text style={styles.metaValue}>{co.city ? `${co.city}, ` : ''}{co.country}</Text>
              </View>
            )}
            {co.employee_count && (
              <View style={styles.metaCell}>
                <Ionicons name="people-outline" size={16} color={Colors.textMuted} />
                <Text style={styles.metaLabel}>Employees</Text>
                <Text style={styles.metaValue}>{co.employee_count.toLocaleString()}</Text>
              </View>
            )}
            {co.revenue_range && (
              <View style={styles.metaCell}>
                <Ionicons name="cash-outline" size={16} color={Colors.textMuted} />
                <Text style={styles.metaLabel}>Revenue</Text>
                <Text style={styles.metaValue}>{co.revenue_range}</Text>
              </View>
            )}
            {co.trust_score && (
              <View style={styles.metaCell}>
                <Ionicons name="shield-checkmark-outline" size={16} color={Colors.textMuted} />
                <Text style={styles.metaLabel}>Trust</Text>
                <Text style={[styles.metaValue, {
                  color: co.trust_score >= 80 ? Colors.green : co.trust_score >= 60 ? Colors.amber : Colors.red
                }]}>{co.trust_score}/100</Text>
              </View>
            )}
          </View>
        )}

        {/* Website */}
        {co.website && (
          <TouchableOpacity
            style={styles.websiteRow}
            onPress={() => setWebUrl(co.website!.startsWith('http') ? co.website! : `https://${co.website}`)}
            activeOpacity={0.7}
          >
            <Ionicons name="globe-outline" size={16} color={Colors.blue} />
            <Text style={styles.websiteText} numberOfLines={1}>{co.website}</Text>
            <Ionicons name="open-outline" size={14} color={Colors.blue} />
          </TouchableOpacity>
        )}

        {/* Full report CTA */}
        <TouchableOpacity
          style={styles.reportBtn}
          onPress={() => setWebUrl(webUrl.company(slug))}
          activeOpacity={0.85}
        >
          <Ionicons name="analytics-outline" size={20} color={Colors.white} />
          <Text style={styles.reportBtnText}>View Full Intelligence Report</Text>
          <Ionicons name="arrow-forward" size={18} color={Colors.white} />
        </TouchableOpacity>

        {/* Agents */}
        {agents.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>Available Agents</Text>
            {agents.map((agent) => {
              const meta = AGENT_ICONS[agent.id] ?? AGENT_ICONS.default;
              return (
                <AgentCard
                  key={agent.id}
                  title={agent.name}
                  description={agent.description}
                  icon={meta.icon}
                  accentColor={meta.color}
                  badge={agent.status === 'active' ? 'ACTIVE' : undefined}
                  onPress={() => setWebUrl(`https://b2blife.com/agents/${agent.id}?company=${slug}`)}
                />
              );
            })}
          </>
        )}
      </ScrollView>

      <Modal visible={!!webUrl_} animationType="slide">
        <WebPanel url={webUrl_ ?? ''} onClose={() => setWebUrl(null)} />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.navy },
  center: { justifyContent: 'center', alignItems: 'center', gap: Spacing.md },
  loadingText: { fontSize: Typography.sm, color: Colors.textSecondary },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.navyLight,
  },
  backBtn: { padding: 2, marginRight: Spacing.sm },
  navTitle: { flex: 1, fontSize: Typography.lg, fontWeight: Typography.semibold, color: Colors.white },
  navActions: { flexDirection: 'row', gap: Spacing.sm },
  navBtn: { padding: Spacing.xs },
  scroll: { padding: Spacing.base, paddingBottom: Spacing['4xl'] },
  hero: { alignItems: 'center', paddingVertical: Spacing.xl, gap: Spacing.md },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: Radius.xl,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: Typography['2xl'], fontWeight: Typography.bold },
  companyName: { fontSize: Typography['2xl'], fontWeight: Typography.bold, color: Colors.white, textAlign: 'center', letterSpacing: -0.5 },
  sectorBadge: { paddingHorizontal: Spacing.md, paddingVertical: 5, borderRadius: Radius.full },
  sectorText: { fontSize: Typography.sm, fontWeight: Typography.semibold },
  desc: { fontSize: Typography.base, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginHorizontal: Spacing.lg },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    marginBottom: Spacing.base,
    overflow: 'hidden',
  },
  metaCell: {
    width: '50%',
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.navyMid,
    alignItems: 'center',
    gap: 4,
  },
  metaLabel: { fontSize: Typography.xs, color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  metaValue: { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.white },
  websiteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    marginBottom: Spacing.base,
  },
  websiteText: { flex: 1, fontSize: Typography.sm, color: Colors.blue },
  reportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.blue,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.xl,
    ...Shadow.lg,
  },
  reportBtnText: { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.white },
  sectionLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: Spacing.md,
  },
});
