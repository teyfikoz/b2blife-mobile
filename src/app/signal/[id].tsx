import { useTheme } from '../../lib/ThemeContext';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, type Signal, webUrl } from '../../lib/api';
import { WebPanel } from '../../components/WebPanel';
import { type ThemeColors, Colors, Typography, Spacing, Radius, Shadow } from '../../lib/theme';

function getConfidenceColor(score?: number) {
  if (!score) return Colors.textMuted;
  if (score >= 80) return Colors.green;
  if (score >= 60) return Colors.amber;
  return Colors.red;
}

function getSignalTypeColor(type?: string) {
  if (!type) return Colors.blue;
  const t = type.toLowerCase();
  if (t.includes('fund') || t.includes('invest')) return Colors.green;
  if (t.includes('partner') || t.includes('acquire')) return Colors.purple;
  if (t.includes('hire') || t.includes('expansion')) return Colors.blue;
  if (t.includes('product') || t.includes('launch')) return Colors.amber;
  if (t.includes('risk') || t.includes('exit')) return Colors.red;
  return Colors.blue;
}

type FlatItem =
  | { type: 'hero' }
  | { type: 'summary' }
  | { type: 'company' }
  | { type: 'confidence' }
  | { type: 'detail-header' }
  | { type: 'detail'; label: string; value: string; icon: string }
  | { type: 'cta' };

export default function SignalDetailScreen() {
  const { colors } = useTheme();
  const styles = React.useMemo(() => makeStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [signal, setSignal] = useState<Signal | null>(null);
  const [loading, setLoading] = useState(true);
  const [openWeb, setOpenWeb] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api.getSignalDetail(Number(id))
      .then(setSignal)
      .catch(() => setSignal(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={[styles.root, styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={colors.green} />
      </View>
    );
  }

  if (!signal) {
    return (
      <View style={[styles.root, styles.center, { paddingTop: insets.top }]}>
        <View style={styles.nav}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.navTitle}>Signal Detail</Text>
          <View style={{ width: 36 }} />
        </View>
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle-outline" size={56} color={colors.textMuted} />
          <Text style={styles.errorText}>Signal not found</Text>
          <TouchableOpacity style={styles.backLink} onPress={() => router.back()}>
            <Text style={styles.backLinkText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const typeColor = getSignalTypeColor(signal.signal_type);
  const confidenceColor = getConfidenceColor(signal.confidence_score);
  const detailRows: { label: string; value: string; icon: string }[] = [];

  if (signal.detected_at) detailRows.push({ label: 'Detected', value: new Date(signal.detected_at).toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' }), icon: 'calendar-outline' });
  if (signal.source) detailRows.push({ label: 'Source', value: signal.source, icon: 'link-outline' });
  if (signal.category) detailRows.push({ label: 'Category', value: signal.category, icon: 'folder-outline' });
  if (signal.severity) detailRows.push({ label: 'Severity', value: signal.severity, icon: 'alert-outline' });

  const flatData: FlatItem[] = [
    { type: 'hero' },
    ...(signal.summary ? [{ type: 'summary' as const }] : []),
    ...(signal.company_name ? [{ type: 'company' as const }] : []),
    ...(signal.confidence_score ? [{ type: 'confidence' as const }] : []),
    ...(detailRows.length > 0 ? [{ type: 'detail-header' as const }, ...detailRows.map((r) => ({ type: 'detail' as const, ...r }))] : []),
    { type: 'cta' },
  ];

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Nav */}
      <View style={styles.nav}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>Signal</Text>
        <TouchableOpacity onPress={() => setOpenWeb(webUrl.signal(signal.id))} hitSlop={8} style={styles.navBtn}>
          <Ionicons name="open-outline" size={22} color={colors.accent} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={flatData}
        keyExtractor={(item, i) => item.type + i}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
        renderItem={({ item }) => {
          if (item.type === 'hero') {
            return (
              <View style={styles.hero}>
                <View style={[styles.typeIcon, { backgroundColor: typeColor + '20', borderColor: typeColor + '40' }]}>
                  <Ionicons name="pulse" size={28} color={typeColor} />
                </View>
                <Text style={styles.signalTitle}>{signal.title ?? `Signal #${signal.id}`}</Text>
                {signal.signal_type && (
                  <View style={[styles.typeBadge, { backgroundColor: typeColor + '20' }]}>
                    <Text style={[styles.typeText, { color: typeColor }]}>
                      {signal.signal_type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                    </Text>
                  </View>
                )}
              </View>
            );
          }

          if (item.type === 'summary') {
            return (
              <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Summary</Text>
                <Text style={styles.summaryText}>{signal.summary}</Text>
              </View>
            );
          }

          if (item.type === 'company') {
            return (
              <TouchableOpacity
                style={styles.companyRow}
                activeOpacity={0.7}
                onPress={() =>
                  signal.company_slug &&
                  router.push({ pathname: '/company/[slug]', params: { slug: signal.company_slug, name: signal.company_name } })
                }
              >
                <View style={styles.companyAvatar}>
                  <Text style={styles.companyInitials}>{signal.company_name!.slice(0, 2).toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.companyLabel}>Company</Text>
                  <Text style={styles.companyName}>{signal.company_name}</Text>
                </View>
                {signal.company_slug && <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />}
              </TouchableOpacity>
            );
          }

          if (item.type === 'confidence') {
            const pct = signal.confidence_score!;
            return (
              <View style={styles.confCard}>
                <View style={styles.confHeader}>
                  <Text style={styles.confLabel}>Confidence Score</Text>
                  <Text style={[styles.confValue, { color: confidenceColor }]}>{pct}%</Text>
                </View>
                <View style={styles.confBar}>
                  <View style={[styles.confFill, { width: `${pct}%` as any, backgroundColor: confidenceColor }]} />
                </View>
              </View>
            );
          }

          if (item.type === 'detail-header') {
            return <Text style={styles.sectionLabel}>Details</Text>;
          }

          if (item.type === 'detail') {
            return (
              <View style={styles.detailRow}>
                <Ionicons name={item.icon as any} size={15} color={colors.textMuted} />
                <Text style={styles.detailLabel}>{item.label}</Text>
                <Text style={styles.detailValue} numberOfLines={1}>{item.value}</Text>
              </View>
            );
          }

          if (item.type === 'cta') {
            return (
              <TouchableOpacity
                style={styles.ctaBtn}
                onPress={() => setOpenWeb(webUrl.signal(signal.id))}
                activeOpacity={0.85}
              >
                <Ionicons name="analytics-outline" size={20} color={colors.textOnAccent} />
                <Text style={styles.ctaBtnText}>View Full Analysis</Text>
                <Ionicons name="arrow-forward" size={18} color={colors.textOnAccent} />
              </TouchableOpacity>
            );
          }

          return null;
        }}
      />

      <Modal visible={!!openWeb} animationType="slide" presentationStyle="fullScreen">
        <WebPanel url={openWeb ?? ''} onClose={() => setOpenWeb(null)} />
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
  navBtn: { padding: Spacing.xs },
  list: { padding: Spacing.base, paddingBottom: Spacing['3xl'] },

  hero: { alignItems: 'center', paddingVertical: Spacing.xl, gap: Spacing.md, marginBottom: Spacing.sm },
  typeIcon: { width: 68, height: 68, borderRadius: Radius.xl, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  signalTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, color: colors.textPrimary, textAlign: 'center', letterSpacing: -0.4 },
  typeBadge: { paddingHorizontal: Spacing.md, paddingVertical: 5, borderRadius: Radius.full },
  typeText: { fontSize: Typography.sm, fontWeight: Typography.semibold },

  summaryCard: {
    backgroundColor: colors.surface, borderRadius: Radius.lg,
    padding: Spacing.base, borderWidth: 1, borderColor: colors.surfaceBorder,
    marginBottom: Spacing.base, gap: Spacing.sm,
  },
  summaryLabel: { fontSize: Typography.xs, fontWeight: Typography.semibold, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  summaryText: { fontSize: Typography.base, color: colors.textSecondary, lineHeight: 22 },

  companyRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, borderRadius: Radius.lg,
    padding: Spacing.base, borderWidth: 1, borderColor: colors.surfaceBorder,
    marginBottom: Spacing.base, gap: Spacing.md,
  },
  companyAvatar: { width: 40, height: 40, borderRadius: Radius.md, backgroundColor: colors.accent + '20', justifyContent: 'center', alignItems: 'center' },
  companyInitials: { fontSize: Typography.sm, fontWeight: Typography.bold, color: colors.accent },
  companyLabel: { fontSize: Typography.xs, color: colors.textMuted, marginBottom: 2 },
  companyName: { fontSize: Typography.base, fontWeight: Typography.semibold, color: colors.textPrimary },

  confCard: {
    backgroundColor: colors.surface, borderRadius: Radius.lg,
    padding: Spacing.base, borderWidth: 1, borderColor: colors.surfaceBorder,
    marginBottom: Spacing.base, gap: Spacing.sm,
  },
  confHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  confLabel: { fontSize: Typography.sm, fontWeight: Typography.medium, color: colors.textSecondary },
  confValue: { fontSize: Typography.xl, fontWeight: Typography.bold },
  confBar: { height: 6, backgroundColor: colors.bgMid, borderRadius: 3, overflow: 'hidden' },
  confFill: { height: '100%', borderRadius: 3 },

  sectionLabel: { fontSize: Typography.xs, fontWeight: Typography.semibold, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: Spacing.sm },
  detailRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.surface,
  },
  detailLabel: { fontSize: Typography.sm, color: colors.textMuted, width: 72 },
  detailValue: { flex: 1, fontSize: Typography.sm, color: colors.textSecondary, fontWeight: Typography.medium },

  ctaBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.sm, backgroundColor: colors.accent, borderRadius: Radius.lg,
    paddingVertical: Spacing.md, marginTop: Spacing.xl, ...Shadow.lg,
  },
  ctaBtnText: { fontSize: Typography.base, fontWeight: Typography.semibold, color: colors.textOnAccent },

  errorBox: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.base },
  errorText: { fontSize: Typography.lg, color: colors.textSecondary },
  backLink: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.base },
  backLinkText: { fontSize: Typography.base, color: colors.accent, fontWeight: Typography.medium },
});
