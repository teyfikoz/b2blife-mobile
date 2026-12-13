import { companyLocation } from '../../../../lib/companyLocation';
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Button,
  Modal,
  Alert,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Linking,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, ai, type Company } from '../../../../lib/api';
import { type ThemeColors, Colors, Typography, Spacing, Radius, Shadow } from '../../../../lib/theme';
import { suggestDestination } from '../../../../lib/assistantRoutes';
import { useTheme } from '../../../../lib/ThemeContext';

const AI_PRESETS = [
  'Where can I view signals?',
  'What is the growth potential?',
  'Who are the main competitors?',
  'Is this a good partner?',
  'What are the key risks?',
];

function getSectorColor(sector?: string): string {
  if (!sector) return Colors.blue;
  const s = sector.toLowerCase();
  if (s.includes('tech')) return Colors.blue;
  if (s.includes('finance')) return Colors.amber;
  if (s.includes('health')) return Colors.green;
  if (s.includes('retail')) return Colors.purple;
  if (s.includes('manuf')) return Colors.cyan;
  return Colors.blue;
}

function getInitials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
}

export default function CompanyDetailScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const { slug, name: nameParam } = useLocalSearchParams<{ slug: string; name?: string }>();
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [onWatchlist, setOnWatchlist] = useState(false);
  const [watchlistLoading, setWatchlistLoading] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [destination, setDestination] = useState<ReturnType<typeof suggestDestination>>();
  const [aiInput, setAiInput] = useState('');
  const [aiReply, setAiReply] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (!slug) return;
    api.getCompanyAgents(slug)
      .then((data) => { setCompany(data.company); })
      .catch(() => { if (nameParam) setCompany({ id: 0, slug, name: nameParam } as Company); })
      .finally(() => setLoading(false));
  }, [slug, nameParam]);

  const handleAskAI = useCallback(async (question?: string) => {
    const q = (question ?? aiInput).trim();
    if (!q) return;
    const next = suggestDestination(q);
    setDestination(next);
    setAiInput('');
    if (next && /^(where can i|open |show me|take me)/i.test(q)) {
      setAiReply('You can open ' + next.label + ' or keep chatting here.');
      return;
    }
    setAiLoading(true);
    setAiReply('');
    try {
      const data = await ai.chat(q, slug);
      setAiReply(data.reply);
    } catch {
      setAiReply('AI is temporarily unavailable. Please try again.');
    } finally {
      setAiLoading(false);
    }
  }, [aiInput, slug]);

  const handleWatchlist = useCallback(async () => {
    if (!company?.id) return;
    setWatchlistLoading(true);
    try {
      if (onWatchlist) { await api.removeFromWatchlist(company.id); setOnWatchlist(false); }
      else { await api.addToWatchlist(company.id); setOnWatchlist(true); }
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Failed');
    } finally {
      setWatchlistLoading(false);
    }
  }, [company, onWatchlist]);

  if (loading) {
    return (
      <View style={[styles.root, styles.center, { paddingTop: insets.top, backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  const co = company ?? { id: 0, slug, name: nameParam ?? slug } as Company;
  const sectorColor = getSectorColor(co.sector);
  const initials = getInitials(co.name);

  const location = companyLocation(co.city, co.country);
  const metaCells = [
    location && {
      label: 'Location',
      value: location,
      icon: 'location-outline',
    },
    co.employee_count && { label: 'Employees', value: co.employee_count.toLocaleString(), icon: 'people-outline' },
    co.revenue_range && { label: 'Revenue', value: co.revenue_range, icon: 'cash-outline' },
    co.trust_score && {
      label: 'Trust', value: `${co.trust_score}/100`, icon: 'shield-checkmark-outline',
      color: co.trust_score >= 80 ? colors.green : co.trust_score >= 60 ? colors.amber : colors.red,
    },
  ].filter(Boolean) as { label: string; value: string; icon: string; color?: string }[];

  return (
    <View style={[styles.root, { paddingTop: insets.top, backgroundColor: colors.bg }]}>
      {/* Nav bar */}
      <View style={[styles.nav, { backgroundColor: colors.bgHeader, borderBottomColor: colors.surfaceBorder }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>{co.name}</Text>
        <View style={styles.navActions}>
          <TouchableOpacity onPress={() => setShowAI(true)} hitSlop={8} style={styles.navBtn}>
            <Ionicons name="sparkles-outline" size={22} color={colors.accent} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleWatchlist} disabled={watchlistLoading} hitSlop={8} style={styles.navBtn}>
            {watchlistLoading
              ? <ActivityIndicator size="small" color={colors.accent} />
              : <Ionicons name={onWatchlist ? 'eye' : 'eye-outline'} size={22} color={colors.accent} />
            }
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Linking.openURL(`https://b2blife.com/intelligence/company/${slug}`)} hitSlop={8} style={styles.navBtn}>
            <Ionicons name="open-outline" size={22} color={colors.accent} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Body — scrollable, top-aligned */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero — compact, right under nav */}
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
            <Text style={styles.desc} numberOfLines={3}>{co.description}</Text>
          )}
        </View>

        {/* Meta grid — only shown if there is real data */}
        {metaCells.length > 0 && (
          <View style={styles.metaGrid}>
            {metaCells.map((cell) => (
              <View key={cell.label} style={[styles.metaCell, { width: `${100 / metaCells.length}%` as any }]}>
                <Ionicons name={cell.icon as any} size={14} color={colors.textMuted} />
                <Text style={styles.metaLabel}>{cell.label}</Text>
                <Text style={[styles.metaValue, cell.color ? { color: cell.color } : {}]}>{cell.value}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Website */}
        {co.website && (
          <TouchableOpacity
            style={styles.websiteRow}
            onPress={() => Linking.openURL(co.website!.startsWith('http') ? co.website! : `https://${co.website}`)}
            activeOpacity={0.7}
          >
            <Ionicons name="globe-outline" size={16} color={colors.accent} />
            <Text style={styles.websiteText} numberOfLines={1}>{co.website}</Text>
            <Ionicons name="open-outline" size={14} color={colors.accent} />
          </TouchableOpacity>
        )}

        {/* CTA */}
        <TouchableOpacity style={styles.reportBtn} onPress={() => Linking.openURL(`https://b2blife.com/intelligence/company/${slug}`)} activeOpacity={0.85}>
          <Ionicons name="analytics-outline" size={20} color={colors.textOnAccent} />
          <Text style={styles.reportBtnText}>View Full Intelligence Report</Text>
          <Ionicons name="arrow-forward" size={18} color={colors.textOnAccent} />
        </TouchableOpacity>

        {/* AI hint */}
        <TouchableOpacity style={styles.aiHint} onPress={() => setShowAI(true)} activeOpacity={0.8}>
          <Ionicons name="sparkles" size={15} color={colors.accent} />
          <Text style={styles.aiHintText}>Ask AI about {co.name}</Text>
          <Ionicons name="chevron-forward" size={15} color={colors.accent} />
        </TouchableOpacity>
      </ScrollView>

      {/* AI Chat modal */}
      <Modal visible={showAI} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowAI(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.aiSheet}>
          <View style={styles.aiSheetHandle} />
          <View style={styles.aiSheetHeader}>
            <Ionicons name="sparkles" size={18} color={colors.accent} />
            <Text style={styles.aiSheetTitle}>Ask AI about {co.name}</Text>
            <TouchableOpacity onPress={() => setShowAI(false)} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Reply area */}
          <ScrollView style={styles.aiBody} contentContainerStyle={styles.aiBodyContent} keyboardShouldPersistTaps="handled">
            {aiLoading && (
              <View style={styles.aiThinking}>
                <ActivityIndicator size="small" color={colors.accent} />
                <Text style={styles.aiThinkingText}>Thinking…</Text>
              </View>
            )}
            {aiReply ? (
              <View style={styles.aiReplyBox}>
                <Ionicons name="sparkles" size={14} color={colors.accent} style={{ marginBottom: 6 }} />
                <Text style={styles.aiReplyText}>{aiReply}</Text>
              </View>
            ) : !aiLoading ? (
              <Text style={styles.aiPlaceholder}>Ask anything about this company.</Text>
            ) : null}
          </ScrollView>

          {destination && (
            <View>
              <Button title={'Open ' + destination.label} onPress={() => {
                setShowAI(false);
                setDestination(undefined);
                router.navigate(destination.route);
              }} />
              <Button title="Stay in chat" onPress={() => setDestination(undefined)} />
            </View>
          )}
          {/* Presets */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presets}>
            {AI_PRESETS.map((q) => (
              <TouchableOpacity key={q} style={styles.presetChip} onPress={() => handleAskAI(q)} activeOpacity={0.7}>
                <Text style={styles.presetText}>{q}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Input */}
          <View style={styles.aiInputRow}>
            <TextInput
              style={styles.aiInput}
              placeholder="Ask anything…"
              placeholderTextColor={colors.textMuted}
              value={aiInput}
              onChangeText={setAiInput}
              onSubmitEditing={() => handleAskAI()}
              returnKeyType="send"
              selectionColor={colors.accent}
              autoFocus
            />
            <TouchableOpacity
              style={[styles.aiSendBtn, (!aiInput.trim() || aiLoading) && styles.aiSendBtnDisabled]}
              onPress={() => handleAskAI()}
              disabled={!aiInput.trim() || aiLoading}
              activeOpacity={0.8}
            >
              {aiLoading
                ? <ActivityIndicator size="small" color={colors.textOnAccent} />
                : <Ionicons name="send" size={16} color={colors.textOnAccent} />
              }
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  center: { justifyContent: 'center', alignItems: 'center' },

  nav: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.surface,
    backgroundColor: colors.bgMid,
  },
  backBtn: { padding: 2, marginRight: Spacing.sm },
  navTitle: { flex: 1, fontSize: Typography.lg, fontWeight: Typography.semibold, color: colors.textPrimary },
  navActions: { flexDirection: 'row', gap: Spacing.sm },
  navBtn: { padding: Spacing.xs },

  // Top-aligned body — content starts right below nav, no vertical centering
  body: { padding: Spacing.base, gap: Spacing.base, paddingBottom: Spacing['3xl'] },

  hero: { alignItems: 'center', gap: Spacing.sm, paddingTop: Spacing.md },
  avatar: { width: 64, height: 64, borderRadius: Radius.xl, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: Typography['2xl'], fontWeight: Typography.bold },
  companyName: { fontSize: Typography['2xl'], fontWeight: Typography.bold, color: colors.textPrimary, textAlign: 'center', letterSpacing: -0.5 },
  sectorBadge: { paddingHorizontal: Spacing.md, paddingVertical: 4, borderRadius: Radius.full },
  sectorText: { fontSize: Typography.xs, fontWeight: Typography.semibold },
  desc: { fontSize: Typography.sm, color: colors.textSecondary, textAlign: 'center', lineHeight: 20, marginHorizontal: Spacing.md },

  metaGrid: {
    flexDirection: 'row',
    backgroundColor: colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: colors.surfaceBorder, overflow: 'hidden',
  },
  metaCell: { padding: Spacing.sm, alignItems: 'center', gap: 3 },
  metaLabel: { fontSize: 10, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  metaValue: { fontSize: Typography.sm, fontWeight: Typography.semibold, color: colors.textPrimary },

  websiteRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: colors.surface, borderRadius: Radius.lg,
    padding: Spacing.md, borderWidth: 1, borderColor: colors.surfaceBorder,
  },
  websiteText: { flex: 1, fontSize: Typography.sm, color: colors.accent },

  reportBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.sm, backgroundColor: colors.accent, borderRadius: Radius.lg,
    paddingVertical: Spacing.md, ...Shadow.lg,
  },
  reportBtnText: { fontSize: Typography.base, fontWeight: Typography.semibold, color: colors.textOnAccent },

  aiHint: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.sm, paddingVertical: Spacing.sm,
    backgroundColor: colors.accent + '10', borderRadius: Radius.lg,
    borderWidth: 1, borderColor: colors.accent + '25',
  },
  aiHintText: { fontSize: Typography.sm, color: colors.accent, fontWeight: Typography.medium },

  // AI Sheet
  aiSheet: { flex: 1, backgroundColor: colors.bgMid, paddingTop: Spacing.sm },
  aiSheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: colors.textMuted, alignSelf: 'center', marginBottom: Spacing.base },
  aiSheetHeader: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingHorizontal: Spacing.base, paddingBottom: Spacing.base,
    borderBottomWidth: 1, borderBottomColor: colors.surface,
  },
  aiSheetTitle: { flex: 1, fontSize: Typography.base, fontWeight: Typography.semibold, color: colors.textPrimary },
  aiBody: { flex: 1 },
  aiBodyContent: { padding: Spacing.base, flexGrow: 1, justifyContent: 'flex-end' },
  aiPlaceholder: { fontSize: Typography.sm, color: colors.textMuted, textAlign: 'center', paddingVertical: Spacing.xl },
  aiThinking: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.md },
  aiThinkingText: { fontSize: Typography.sm, color: colors.textMuted },
  aiReplyBox: {
    backgroundColor: colors.surface, borderRadius: Radius.lg,
    padding: Spacing.base, borderWidth: 1, borderColor: colors.accent + '25',
  },
  aiReplyText: { fontSize: Typography.sm, color: colors.textSecondary, lineHeight: 21 },
  presets: { gap: Spacing.sm, paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm },
  presetChip: {
    backgroundColor: colors.accent + '15', borderRadius: Radius.full,
    paddingHorizontal: Spacing.md, paddingVertical: 7,
    borderWidth: 1, borderColor: colors.accent + '25',
  },
  presetText: { fontSize: Typography.xs, color: colors.accent, fontWeight: Typography.medium },
  aiInputRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    marginHorizontal: Spacing.base, marginBottom: Spacing.base,
    backgroundColor: colors.surface, borderRadius: Radius.lg,
    paddingLeft: Spacing.md, paddingRight: 6, paddingVertical: 6,
    borderWidth: 1, borderColor: colors.surfaceBorder,
  },
  aiInput: { flex: 1, fontSize: Typography.sm, color: colors.textPrimary, paddingVertical: 4 },
  aiSendBtn: {
    backgroundColor: colors.accent, borderRadius: Radius.md,
    width: 36, height: 36, justifyContent: 'center', alignItems: 'center',
  },
  aiSendBtnDisabled: { backgroundColor: colors.textMuted },
});
