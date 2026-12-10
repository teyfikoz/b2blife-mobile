import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../src/components/Screen';
import { Colors, Typography, Spacing, Radius } from '../../src/lib/theme';

const AGENTS = [
  {
    id: 'competitor-intel',
    title: 'Competitor Intel',
    description: 'Deep competitive analysis — funding, tech stack, SEO, LinkedIn headcount, and growth signals.',
    icon: 'git-compare-outline',
    color: Colors.red,
    badge: 'PRO',
    url: 'https://b2blife.com/agents/competitor-intel',
  },
  {
    id: 'website-gap',
    title: 'WebsiteGap',
    description: 'Find companies with websites ready to upgrade — your next B2B prospect list.',
    icon: 'globe-outline',
    color: Colors.cyan,
    badge: '$9.99',
    url: 'https://b2blife.com/website-gap',
  },
  {
    id: 'partner-fit',
    title: 'PartnerFit',
    description: 'AI-powered partnership compatibility scoring between two companies.',
    icon: 'git-merge-outline',
    color: Colors.green,
    url: 'https://b2blife.com/agents',
  },
  {
    id: 'trust-score',
    title: 'TrustScore',
    description: 'Instant credibility score from 25+ digital signals. Know before you deal.',
    icon: 'shield-checkmark-outline',
    color: Colors.amber,
    url: 'https://b2blife.com/agents',
  },
  {
    id: 'market-pulse',
    title: 'MarketPulse',
    description: 'Real-time sector trends, funding rounds, and market movement signals.',
    icon: 'pulse-outline',
    color: Colors.purple,
    url: 'https://b2blife.com/agents',
  },
  {
    id: 'talent-radar',
    title: 'TalentRadar',
    description: 'Track hiring trends and LinkedIn headcount growth as market signals.',
    icon: 'people-outline',
    color: Colors.blue,
    url: 'https://b2blife.com/agents',
  },
  {
    id: 'tech-stack',
    title: 'TechStack Mapper',
    description: 'Identify the exact technologies powering any company\'s digital stack.',
    icon: 'code-slash-outline',
    color: Colors.cyan,
    url: 'https://b2blife.com/agents',
  },
  {
    id: 'file-xpert',
    title: 'File XPert',
    description: 'Extract, translate, and analyze business documents with AI precision.',
    icon: 'document-text-outline',
    color: Colors.amber,
    url: 'https://b2blife.com/file-xpert',
  },
  {
    id: 'founder-signal',
    title: 'FounderSignal',
    description: 'Track when target companies signal growth, change, or opportunity.',
    icon: 'notifications-outline',
    color: Colors.green,
    url: 'https://b2blife.com/founder-signal',
  },
  {
    id: 'repo-xray',
    title: 'RepoXray',
    description: 'GitHub tech fingerprinting — open source activity signals for B2B intelligence.',
    icon: 'git-branch-outline',
    color: Colors.red,
    url: 'https://b2blife.com/agents',
  },
  {
    id: 'decision-sense',
    title: 'DecisionSense',
    description: 'Strategic options analysis powered by real market data and AI reasoning.',
    icon: 'bulb-outline',
    color: Colors.amber,
    url: 'https://b2blife.com/agents',
  },
  {
    id: 'strategy-lab',
    title: 'StrategyLab',
    description: 'Build competitive positioning and go-to-market strategies with AI.',
    icon: 'flask-outline',
    color: Colors.purple,
    url: 'https://b2blife.com/agents',
  },
  {
    id: 'web-search',
    title: 'WebSearch Intel',
    description: 'Real-time Tavily-powered search for the latest company news and signals.',
    icon: 'search-outline',
    color: Colors.blue,
    url: 'https://b2blife.com/agents',
  },
  {
    id: 'local-suite',
    title: 'Local AI Suite',
    description: 'Downloadable CRM + BI dashboards for SQL Server & Teradata. $100 one-time.',
    icon: 'desktop-outline',
    color: Colors.gray400,
    badge: '$100',
    url: 'https://b2blife.com/local-suite',
  },
];

function AgentRow({ agent }: { agent: typeof AGENTS[0] }) {
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={() => router.push({ pathname: '/agent/[type]', params: { type: agent.id, url: agent.url, title: agent.title } })}
      activeOpacity={0.75}
    >
      <View style={[styles.iconBox, { backgroundColor: agent.color + '18' }]}>
        <Ionicons name={agent.icon as any} size={22} color={agent.color} />
      </View>
      <View style={styles.info}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{agent.title}</Text>
          {agent.badge && (
            <View style={[styles.badge, { backgroundColor: agent.color + '20' }]}>
              <Text style={[styles.badgeText, { color: agent.color }]}>{agent.badge}</Text>
            </View>
          )}
        </View>
        <Text style={styles.desc} numberOfLines={2}>{agent.description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={Colors.gray500} />
    </TouchableOpacity>
  );
}

export default function AgentsScreen() {
  const featured = AGENTS.slice(0, 2);
  const rest = AGENTS.slice(2);

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.pageTitle}>AI Agents</Text>
          <Text style={styles.pageSub}>14 specialized intelligence engines</Text>
        </View>

        {/* Featured agents */}
        {featured.map((agent) => (
          <TouchableOpacity
            key={agent.id}
            style={[styles.featuredCard, { borderColor: agent.color + '40' }]}
            onPress={() => router.push({ pathname: '/agent/[type]', params: { type: agent.id, url: agent.url, title: agent.title } })}
            activeOpacity={0.75}
          >
            <View style={styles.featuredTop}>
              <View style={[styles.featuredIcon, { backgroundColor: agent.color + '20' }]}>
                <Ionicons name={agent.icon as any} size={28} color={agent.color} />
              </View>
              {agent.badge && (
                <View style={[styles.badge, { backgroundColor: agent.color + '25' }]}>
                  <Text style={[styles.badgeText, { color: agent.color }]}>{agent.badge}</Text>
                </View>
              )}
            </View>
            <Text style={styles.featuredTitle}>{agent.title}</Text>
            <Text style={styles.featuredDesc}>{agent.description}</Text>
            <View style={[styles.launchBtn, { backgroundColor: agent.color }]}>
              <Text style={styles.launchText}>Launch Agent</Text>
              <Ionicons name="arrow-forward" size={14} color={Colors.white} />
            </View>
          </TouchableOpacity>
        ))}

        {/* All agents */}
        <Text style={styles.sectionLabel}>All Agents</Text>
        {rest.map((agent) => (
          <AgentRow key={agent.id} agent={agent} />
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.base,
    paddingBottom: Spacing['4xl'],
  },
  header: {
    marginBottom: Spacing.lg,
    marginTop: Spacing.sm,
  },
  pageTitle: {
    fontSize: Typography['3xl'],
    fontWeight: Typography.extrabold,
    color: Colors.white,
    letterSpacing: -0.8,
  },
  pageSub: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  featuredCard: {
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.md,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  featuredTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  featuredIcon: {
    width: 56,
    height: 56,
    borderRadius: Radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.white,
    letterSpacing: -0.4,
  },
  featuredDesc: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  launchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    marginTop: Spacing.sm,
  },
  launchText: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.white,
  },
  sectionLabel: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
    flexShrink: 0,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.white,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: Typography.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  desc: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
});
