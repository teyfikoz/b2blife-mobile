import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, type AgentInfo } from '../../lib/api';
import { AgentCard, AgentCardLarge } from '../../components/AgentCard';
import { WebPanel } from '../../components/WebPanel';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../lib/theme';
import { webUrl } from '../../lib/api';

interface AgentMeta {
  id: string;
  icon: string;
  accentColor: string;
  badge?: string;
  webPath: string;
}

const AGENT_META: Record<string, AgentMeta> = {
  'competitor-intel':     { id: 'competitor-intel',   icon: 'shield-outline',        accentColor: Colors.red,    badge: 'HOT',  webPath: '/agents/competitor-intel' },
  'website-gap':          { id: 'website-gap',         icon: 'git-compare-outline',   accentColor: Colors.purple, badge: 'PRO',  webPath: '/website-gap' },
  'file-xpert':           { id: 'file-xpert',          icon: 'document-text-outline', accentColor: Colors.cyan,                 webPath: '/file-xpert' },
  'founder-signal':       { id: 'founder-signal',      icon: 'pulse-outline',         accentColor: Colors.green,  badge: 'NEW',  webPath: '/founder-signal' },
  'market-radar':         { id: 'market-radar',        icon: 'radar-outline',         accentColor: Colors.amber,                webPath: '/agents/market-radar' },
  'lead-enrichment':      { id: 'lead-enrichment',     icon: 'people-circle-outline', accentColor: Colors.blue,                 webPath: '/agents/lead-enrichment' },
  'sentiment-scanner':    { id: 'sentiment-scanner',   icon: 'chatbubbles-outline',   accentColor: Colors.purple,               webPath: '/agents/sentiment-scanner' },
  'tech-stack-detect':    { id: 'tech-stack-detect',   icon: 'code-slash-outline',    accentColor: Colors.cyan,                 webPath: '/agents/tech-stack-detect' },
  'pricing-spy':          { id: 'pricing-spy',         icon: 'pricetag-outline',      accentColor: Colors.amber,                webPath: '/agents/pricing-spy' },
  'decision-maker-id':    { id: 'decision-maker-id',   icon: 'person-circle-outline', accentColor: Colors.green,                webPath: '/agents/decision-maker-id' },
  'industry-trend':       { id: 'industry-trend',      icon: 'trending-up-outline',   accentColor: Colors.blue,                 webPath: '/agents/industry-trend' },
  'content-analyzer':     { id: 'content-analyzer',    icon: 'newspaper-outline',     accentColor: Colors.red,                  webPath: '/agents/content-analyzer' },
  'social-signal':        { id: 'social-signal',       icon: 'share-social-outline',  accentColor: Colors.purple,               webPath: '/agents/social-signal' },
  'regulatory-scanner':   { id: 'regulatory-scanner',  icon: 'scale-outline',         accentColor: Colors.amber,                webPath: '/agents/regulatory-scanner' },
};

function getAgentMeta(id: string): AgentMeta {
  return AGENT_META[id] ?? {
    id,
    icon: 'sparkles-outline',
    accentColor: Colors.blue,
    webPath: `/agents/${id}`,
  };
}

// Featured agents shown at top as large cards
const FEATURED_IDS = ['competitor-intel', 'website-gap', 'founder-signal'];

export default function AgentsScreen() {
  const insets = useSafeAreaInsets();
  const [agents, setAgents] = useState<AgentInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [webUrl_, setWebUrl] = useState<string | null>(null);

  const loadAgents = useCallback(async () => {
    try {
      const data = await api.getAgentStatus();
      setAgents(data.agents ?? []);
    } catch {
      // Show fallback static agents if API fails
      setAgents([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadAgents(); }, [loadAgents]);

  const featured = agents.filter((a) => FEATURED_IDS.includes(a.id));
  const rest = agents.filter((a) => !FEATURED_IDS.includes(a.id));

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>AI Agents</Text>
          <Text style={styles.subtitle}>
            {agents.length > 0 ? `${agents.length} specialized intelligence agents` : '14 specialized intelligence agents'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.openAllBtn}
          onPress={() => setWebUrl(webUrl.agents())}
          activeOpacity={0.8}
        >
          <Ionicons name="globe-outline" size={15} color={Colors.blue} />
          <Text style={styles.openAllText}>Web</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.blue} />
          <Text style={styles.loadingText}>Loading agents…</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scroll}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadAgents(); }} tintColor={Colors.blue} />}
          showsVerticalScrollIndicator={false}
        >
          {/* Featured */}
          {featured.length > 0 && (
            <>
              <Text style={styles.sectionLabel}>Featured</Text>
              {featured.map((agent) => {
                const meta = getAgentMeta(agent.id);
                return (
                  <AgentCardLarge
                    key={agent.id}
                    title={agent.name}
                    description={agent.description}
                    icon={meta.icon}
                    accentColor={meta.accentColor}
                    badge={meta.badge ?? (agent.status === 'active' ? 'ACTIVE' : undefined)}
                    onPress={() => setWebUrl(`https://b2blife.com${meta.webPath}`)}
                  />
                );
              })}
            </>
          )}

          {/* Quick access when API has no agents */}
          {agents.length === 0 && (
            <>
              <Text style={styles.sectionLabel}>Featured</Text>
              {Object.values(AGENT_META).slice(0, 3).map((meta) => (
                <AgentCardLarge
                  key={meta.id}
                  title={meta.id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                  description="AI-powered intelligence agent"
                  icon={meta.icon}
                  accentColor={meta.accentColor}
                  badge={meta.badge}
                  onPress={() => setWebUrl(`https://b2blife.com${meta.webPath}`)}
                />
              ))}
              <Text style={styles.sectionLabel}>All Agents</Text>
              {Object.values(AGENT_META).slice(3).map((meta) => (
                <AgentCard
                  key={meta.id}
                  title={meta.id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                  description="AI-powered intelligence agent"
                  icon={meta.icon}
                  accentColor={meta.accentColor}
                  badge={meta.badge}
                  onPress={() => setWebUrl(`https://b2blife.com${meta.webPath}`)}
                />
              ))}
            </>
          )}

          {/* Rest */}
          {rest.length > 0 && (
            <>
              <Text style={styles.sectionLabel}>All Agents</Text>
              {rest.map((agent) => {
                const meta = getAgentMeta(agent.id);
                return (
                  <AgentCard
                    key={agent.id}
                    title={agent.name}
                    description={agent.description}
                    icon={meta.icon}
                    accentColor={meta.accentColor}
                    badge={meta.badge ?? (agent.status === 'active' ? undefined : agent.status?.toUpperCase())}
                    onPress={() => setWebUrl(`https://b2blife.com${meta.webPath}`)}
                  />
                );
              })}
            </>
          )}
        </ScrollView>
      )}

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
  subtitle: { fontSize: Typography.sm, color: Colors.textSecondary, marginTop: 2 },
  openAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.blue + '15',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: Colors.blue + '30',
  },
  openAllText: { fontSize: Typography.sm, color: Colors.blue, fontWeight: Typography.medium },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md },
  loadingText: { fontSize: Typography.sm, color: Colors.textSecondary },
  scroll: { padding: Spacing.base, paddingBottom: Spacing['3xl'] },
  sectionLabel: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
});
