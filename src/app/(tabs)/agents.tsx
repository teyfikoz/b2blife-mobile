import { useLang } from '../../hooks/useLang';
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
  ScrollView,
  RefreshControl,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, type AgentInfo } from '../../lib/api';
import { type ThemeColors, Colors, Typography, Spacing, Radius, Shadow } from '../../lib/theme';
import { useTheme } from '../../lib/ThemeContext';

interface AgentMeta {
  icon: string;
  accentColor: string;
  badge?: string;
  inputLabel: string;
  inputPlaceholder: string;
}

// Backend ID → meta mapping (both _ and - forms)
const AGENT_META: Record<string, AgentMeta> = {
  partner_fit:          { icon: 'people-circle-outline',   accentColor: Colors.green,  badge: 'NEW', inputLabel: 'Company or domain',    inputPlaceholder: 'company.com' },
  'partner-fit':        { icon: 'people-circle-outline',   accentColor: Colors.green,  badge: 'NEW', inputLabel: 'Company or domain',    inputPlaceholder: 'company.com' },
  feedback_radar:       { icon: 'radio-outline',           accentColor: Colors.amber,               inputLabel: 'Company name or domain', inputPlaceholder: 'company.com' },
  'feedback-radar':     { icon: 'radio-outline',           accentColor: Colors.amber,               inputLabel: 'Company name or domain', inputPlaceholder: 'company.com' },
  trust_score:          { icon: 'shield-checkmark-outline', accentColor: Colors.green,              inputLabel: 'Company or domain',      inputPlaceholder: 'company.com' },
  'trust-score':        { icon: 'shield-checkmark-outline', accentColor: Colors.green,              inputLabel: 'Company or domain',      inputPlaceholder: 'company.com' },
  market_signals:       { icon: 'trending-up-outline',     accentColor: Colors.blue,  badge: 'HOT', inputLabel: 'Industry or market',    inputPlaceholder: 'SaaS, fintech...' },
  'market-signals':     { icon: 'trending-up-outline',     accentColor: Colors.blue,  badge: 'HOT', inputLabel: 'Industry or market',    inputPlaceholder: 'SaaS, fintech...' },
  profile_improvement:  { icon: 'sparkles-outline',        accentColor: Colors.purple,              inputLabel: 'Company or domain',     inputPlaceholder: 'company.com' },
  'profile-improvement':{ icon: 'sparkles-outline',        accentColor: Colors.purple,              inputLabel: 'Company or domain',     inputPlaceholder: 'company.com' },
  due_diligence:        { icon: 'clipboard-outline',       accentColor: Colors.cyan,                inputLabel: 'Company or domain',     inputPlaceholder: 'company.com' },
  'due-diligence':      { icon: 'clipboard-outline',       accentColor: Colors.cyan,                inputLabel: 'Company or domain',     inputPlaceholder: 'company.com' },
  competitor_comparison:{ icon: 'git-compare-outline',     accentColor: Colors.red,   badge: 'PRO', inputLabel: '2–5 companies (comma-separated)', inputPlaceholder: 'acme.com, rival.com' },
  'competitor-comparison':{ icon: 'git-compare-outline',   accentColor: Colors.red,   badge: 'PRO', inputLabel: '2–5 companies (comma-separated)', inputPlaceholder: 'acme.com, rival.com' },
  report_writer:        { icon: 'document-text-outline',   accentColor: Colors.amber,               inputLabel: 'Company or domain',     inputPlaceholder: 'company.com' },
  'report-writer':      { icon: 'document-text-outline',   accentColor: Colors.amber,               inputLabel: 'Company or domain',     inputPlaceholder: 'company.com' },
  tech_intel:           { icon: 'code-slash-outline',      accentColor: Colors.cyan,                inputLabel: 'GitHub repo URL',       inputPlaceholder: 'https://github.com/owner/repo' },
  'tech-intel':         { icon: 'code-slash-outline',      accentColor: Colors.cyan,                inputLabel: 'GitHub repo URL',       inputPlaceholder: 'https://github.com/owner/repo' },
  // Legacy web agent IDs
  'competitor-intel':   { icon: 'shield-outline',          accentColor: Colors.red,   badge: 'HOT', inputLabel: 'Your domain',           inputPlaceholder: 'yourcompany.com' },
  'website-gap':        { icon: 'git-compare-outline',     accentColor: Colors.purple, badge: 'PRO', inputLabel: 'Your domain',           inputPlaceholder: 'yourcompany.com' },
};

interface AgentItem {
  id: string;
  name: string;
  description: string;
  status: string;
  icon: string;
  accentColor: string;
  badge?: string;
  inputLabel: string;
  inputPlaceholder: string;
}

function buildAgentItem(a: AgentInfo): AgentItem {
  const dashId = a.id.replace(/_/g, '-');
  const meta = AGENT_META[a.id] ?? AGENT_META[dashId] ?? {
    icon: 'sparkles-outline',
    accentColor: Colors.blue,
    inputLabel: 'Company or domain',
    inputPlaceholder: 'company.com',
  };
  return {
    id: a.id,
    name: a.label || a.name || dashId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    description: a.description || 'AI-powered intelligence agent',
    status: a.status ?? 'active',
    ...meta,
  };
}

export default function AgentsScreen() {
  const { t } = useLang();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const [agents, setAgents] = useState<AgentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [runModal, setRunModal] = useState<AgentItem | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState('');

  const [failed, setFailed] = useState(false);
  const loadAgents = useCallback(() => api.getAgentStatus()
    .then(data => {
      setAgents((data.agents ?? []).map(buildAgentItem));
      setFailed(false);
    })
    .catch(() => setFailed(true))
    .finally(() => {
      setLoading(false);
      setRefreshing(false);
    }), []);

  useEffect(() => { void loadAgents(); }, [loadAgents]);

  const handleRunAgent = async () => {
    if (!runModal || !inputValue.trim()) return;
    setRunning(true);
    setResult('');
    try {
      const res = await api.runAgent(runModal.id, inputValue.trim());
      setResult(res.result ?? res.reply ?? JSON.stringify(res));
    } catch (e: any) {
      setResult('Error: ' + (e?.message ?? 'Unknown'));
    } finally {
      setRunning(false);
    }
  };

  const openAgent = (agent: AgentItem) => {
    setInputValue('');
    setResult('');
    setRunModal(agent);
  };

  const closeModal = () => {
    setRunModal(null);
    setInputValue('');
    setResult('');
    setRunning(false);
  };

  if (loading) {
    return (
      <View style={[styles.root, styles.center, { paddingTop: insets.top, backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={styles.loadingText}>Loading agents…</Text>
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: colors.bg }]}>
      <View style={[styles.header, { backgroundColor: colors.bgHeader, borderBottomColor: colors.surfaceBorder }]}>
        <Text style={styles.title}>{t('agents_title')}</Text>
        <Text style={styles.subtitle}>{agents.length} intelligence agents</Text>
      </View>

      <FlatList
        data={agents}
        keyExtractor={(item) => item.id}
        style={styles.flatList}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadAgents(); }} tintColor={colors.accent} />
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.agentRow} onPress={() => openAgent(item)} activeOpacity={0.75}>
            <View style={[styles.iconBox, { backgroundColor: item.accentColor + '20', borderColor: item.accentColor + '40' }]}>
              <Ionicons name={item.icon as any} size={22} color={item.accentColor} />
            </View>
            <View style={styles.rowContent}>
              <View style={styles.rowTitleLine}>
                <Text style={styles.rowTitle}>{item.name}</Text>
                {item.badge && (
                  <View style={[styles.badge, { backgroundColor: item.accentColor + '25' }]}>
                    <Text style={[styles.badgeText, { color: item.accentColor }]}>{item.badge}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.rowDesc} numberOfLines={2}>{item.description}</Text>
            </View>
            <Ionicons name="play-circle-outline" size={24} color={item.accentColor} />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="hardware-chip-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>{failed ? t('network_error') : 'No agents available'}</Text>
            {failed && <TouchableOpacity onPress={loadAgents} style={{ padding: 14 }}>
              <Text style={{ color: colors.accent }}>{t('error_retry')}</Text>
            </TouchableOpacity>}
          </View>
        }
      />

      {/* Native Agent Run Modal */}
      <Modal visible={!!runModal} animationType="slide" transparent presentationStyle="overFullScreen">
        <KeyboardAvoidingView style={styles.modalOuter} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={closeModal} />
          <View style={[styles.modalSheet, { paddingBottom: insets.bottom + Spacing.base }]}>
            <View style={styles.handle} />
            {runModal && (
              <>
                <View style={styles.agentHeader}>
                  <View style={[styles.agentIconBox, { backgroundColor: runModal.accentColor + '20' }]}>
                    <Ionicons name={runModal.icon as any} size={26} color={runModal.accentColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.agentName}>{runModal.name}</Text>
                    <Text style={styles.agentDesc} numberOfLines={2}>{runModal.description}</Text>
                  </View>
                  {runModal.badge && (
                    <View style={[styles.badgeModal, { backgroundColor: runModal.accentColor + '20' }]}>
                      <Text style={[styles.badgeText, { color: runModal.accentColor }]}>{runModal.badge}</Text>
                    </View>
                  )}
                </View>

                <View style={styles.inputSection}>
                  <Text style={styles.inputLabel}>{runModal.inputLabel}</Text>
                  <View style={styles.inputRow}>
                    <TextInput
                      style={styles.input}
                      placeholder={runModal.inputPlaceholder}
                      placeholderTextColor={colors.textMuted}
                      value={inputValue}
                      onChangeText={setInputValue}
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType="done"
                      onSubmitEditing={handleRunAgent}
                      editable={!running}
                    />
                    <TouchableOpacity
                      style={[styles.runBtn, { backgroundColor: colors.accent }, (!inputValue.trim() || running) && styles.runBtnDisabled]}
                      onPress={handleRunAgent}
                      disabled={!inputValue.trim() || running}
                    >
                      {running
                        ? <ActivityIndicator size="small" color={colors.textOnAccent} />
                        : <Ionicons name="play" size={18} color={colors.textOnAccent} />
                      }
                    </TouchableOpacity>
                  </View>
                </View>

                {(running || result) ? (
                  <ScrollView style={styles.resultBox} showsVerticalScrollIndicator={false}>
                    {running && !result ? (
                      <View style={styles.resultLoading}>
                        <ActivityIndicator size="small" color={runModal.accentColor} />
                        <Text style={[styles.resultLoadingText, { color: runModal.accentColor }]}>Agent running…</Text>
                      </View>
                    ) : (
                      <Text style={styles.resultText}>{result}</Text>
                    )}
                  </ScrollView>
                ) : (
                  <View style={styles.resultEmpty}>
                    <Ionicons name="sparkles-outline" size={32} color={colors.textMuted} />
                    <Text style={styles.resultEmptyText}>Enter input and tap run</Text>
                  </View>
                )}
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  center: { justifyContent: 'center', alignItems: 'center', gap: Spacing.md },
  header: {
    backgroundColor: colors.bgMid,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface,
  },
  title: { fontSize: Typography['2xl'], fontWeight: Typography.bold, color: colors.textPrimary, letterSpacing: -0.5 },
  subtitle: { fontSize: Typography.sm, color: colors.textSecondary, marginTop: 2 },
  loadingText: { fontSize: Typography.sm, color: colors.textSecondary },
  flatList: { flex: 1 },
  list: { padding: Spacing.md, paddingBottom: 100 },

  agentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    gap: Spacing.md,
    ...Shadow.sm,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  rowContent: { flex: 1, gap: 3 },
  rowTitleLine: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  rowTitle: { fontSize: Typography.base, fontWeight: Typography.semibold, color: colors.textPrimary },
  rowDesc: { fontSize: Typography.xs, color: colors.textSecondary, lineHeight: 17 },
  badge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.full },
  badgeText: { fontSize: 10, fontWeight: Typography.bold, textTransform: 'uppercase', letterSpacing: 0.5 },

  empty: { alignItems: 'center', paddingVertical: 60, gap: Spacing.base },
  emptyText: { fontSize: Typography.base, color: colors.textSecondary },

  // Modal
  modalOuter: { flex: 1, justifyContent: 'flex-end' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  modalSheet: {
    backgroundColor: colors.bgMid,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    gap: Spacing.base,
    maxHeight: '85%',
    ...Shadow.lg,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.textMuted, alignSelf: 'center', marginBottom: 4 },
  agentHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md },
  agentIconBox: { width: 48, height: 48, borderRadius: Radius.xl, justifyContent: 'center', alignItems: 'center' },
  agentName: { fontSize: Typography.lg, fontWeight: Typography.bold, color: colors.textPrimary },
  agentDesc: { fontSize: Typography.xs, color: colors.textSecondary, marginTop: 2, lineHeight: 17 },
  badgeModal: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full },
  inputSection: { gap: Spacing.sm },
  inputLabel: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: colors.textSecondary },
  inputRow: { flexDirection: 'row', gap: Spacing.sm },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    height: 46,
    fontSize: Typography.base,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  runBtn: { width: 46, height: 46, borderRadius: Radius.lg, justifyContent: 'center', alignItems: 'center' },
  runBtnDisabled: { opacity: 0.4 },
  resultBox: { maxHeight: 220, backgroundColor: colors.surface, borderRadius: Radius.lg, padding: Spacing.md },
  resultLoading: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.md },
  resultLoadingText: { fontSize: Typography.sm, fontWeight: Typography.medium },
  resultText: { fontSize: Typography.sm, color: colors.textSecondary, lineHeight: 20 },
  resultEmpty: { alignItems: 'center', paddingVertical: Spacing.xl, gap: Spacing.sm },
  resultEmptyText: { fontSize: Typography.sm, color: colors.textMuted },
});
