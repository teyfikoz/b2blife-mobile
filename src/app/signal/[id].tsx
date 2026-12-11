import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Linking,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, type Signal, webUrl } from '../../lib/api';
import { WebPanel } from '../../components/WebPanel';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../lib/theme';

const SIGNAL_META: Record<string, { icon: string; color: string; label: string }> = {
  funding:          { icon: 'cash-outline',         color: Colors.green,  label: 'Funding' },
  hiring:           { icon: 'people-outline',        color: Colors.blue,   label: 'Hiring' },
  product_launch:   { icon: 'rocket-outline',        color: Colors.purple, label: 'Product Launch' },
  partnership:      { icon: 'git-merge-outline',     color: Colors.cyan,   label: 'Partnership' },
  leadership_change:{ icon: 'person-outline',        color: Colors.amber,  label: 'Leadership Change' },
  acquisition:      { icon: 'business-outline',      color: Colors.amber,  label: 'Acquisition' },
  default:          { icon: 'pulse-outline',         color: Colors.blue,   label: 'Signal' },
};

function formatDate(str: string) {
  try {
    return new Date(str).toLocaleString('en', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch { return str; }
}

export default function SignalDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [signal, setSignal] = useState<Signal | null>(null);
  const [loading, setLoading] = useState(true);
  const [webUrl_, setWebUrl] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await api.getSignalDetail(Number(id));
      setSignal(data);
    } catch {
      setSignal(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) {
    return (
      <View style={[styles.root, styles.center, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Colors.green} />
      </View>
    );
  }

  if (!signal) {
    return (
      <View style={[styles.root, styles.center, { paddingTop: insets.top }]}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.gray600} />
        <Text style={styles.errorText}>Signal not found</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtnFallback}>
          <Text style={styles.backBtnText}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const meta = SIGNAL_META[signal.signal_type] ?? SIGNAL_META.default;
  const confColor = signal.confidence_score >= 80 ? Colors.green
    : signal.confidence_score >= 60 ? Colors.amber
    : Colors.red;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Nav */}
      <View style={styles.nav}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
          <Ionicons name="chevron-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>Signal Detail</Text>
        <TouchableOpacity
          style={styles.navBtn}
          onPress={() => setWebUrl(webUrl.signal(signal.id))}
          hitSlop={8}
        >
          <Ionicons name="open-outline" size={22} color={Colors.blue} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Type badge */}
        <View style={[styles.typeBadge, { backgroundColor: meta.color + '15' }]}>
          <Ionicons name={meta.icon as any} size={20} color={meta.color} />
          <Text style={[styles.typeText, { color: meta.color }]}>{meta.label}</Text>
        </View>

        {/* Company */}
        <TouchableOpacity
          style={styles.companyRow}
          onPress={() => router.push({ pathname: '/company/[slug]', params: { slug: signal.company_name.toLowerCase().replace(/\s+/g, '-'), name: signal.company_name } })}
          activeOpacity={0.7}
        >
          <View style={styles.companyAvatar}>
            <Text style={styles.companyInitials}>
              {signal.company_name.slice(0, 2).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.companyName}>{signal.company_name}</Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.gray500} />
        </TouchableOpacity>

        {/* Title */}
        <Text style={styles.title}>{signal.title}</Text>

        {/* Confidence + date */}
        <View style={styles.metaRow}>
          <View style={[styles.confPill, { backgroundColor: confColor + '15' }]}>
            <View style={[styles.confDot, { backgroundColor: confColor }]} />
            <Text style={[styles.confText, { color: confColor }]}>
              {signal.confidence_score}% confidence
            </Text>
          </View>
          <Text style={styles.dateText}>{formatDate(signal.detected_at)}</Text>
        </View>

        {/* Summary */}
        {signal.summary && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Summary</Text>
            <Text style={styles.summaryText}>{signal.summary}</Text>
          </View>
        )}

        {/* Source */}
        {signal.source_url && (
          <TouchableOpacity
            style={styles.sourceRow}
            onPress={() => Linking.openURL(signal.source_url!)}
            activeOpacity={0.7}
          >
            <Ionicons name="link-outline" size={16} color={Colors.blue} />
            <Text style={styles.sourceText} numberOfLines={1}>{signal.source_url}</Text>
            <Ionicons name="open-outline" size={14} color={Colors.blue} />
          </TouchableOpacity>
        )}

        {/* CTA: open web */}
        <TouchableOpacity
          style={styles.cta}
          onPress={() => setWebUrl(webUrl.signal(signal.id))}
          activeOpacity={0.85}
        >
          <Ionicons name="analytics-outline" size={18} color={Colors.white} />
          <Text style={styles.ctaText}>View Full Analysis</Text>
          <Ionicons name="arrow-forward" size={16} color={Colors.white} />
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={!!webUrl_} animationType="slide">
        <WebPanel url={webUrl_ ?? ''} onClose={() => setWebUrl(null)} />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.navy },
  center: { justifyContent: 'center', alignItems: 'center', gap: Spacing.base },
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
  navBtn: { padding: Spacing.xs },
  scroll: { padding: Spacing.base, paddingBottom: Spacing['4xl'] },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: Radius.full,
    marginBottom: Spacing.base,
  },
  typeText: { fontSize: Typography.sm, fontWeight: Typography.semibold },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  companyAvatar: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: Colors.blue + '20',
    justifyContent: 'center',
    alignItems: 'center',
  },
  companyInitials: { fontSize: Typography.xs, fontWeight: Typography.bold, color: Colors.blue },
  companyName: { flex: 1, fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.blue },
  title: {
    fontSize: Typography['2xl'],
    fontWeight: Typography.bold,
    color: Colors.white,
    letterSpacing: -0.4,
    lineHeight: 32,
    marginBottom: Spacing.base,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
    flexWrap: 'wrap',
  },
  confPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  confDot: { width: 6, height: 6, borderRadius: 3 },
  confText: { fontSize: Typography.sm, fontWeight: Typography.semibold },
  dateText: { fontSize: Typography.sm, color: Colors.textMuted },
  summaryCard: {
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  summaryLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  summaryText: { fontSize: Typography.base, color: Colors.textSecondary, lineHeight: 24 },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    marginBottom: Spacing.xl,
  },
  sourceText: { flex: 1, fontSize: Typography.sm, color: Colors.blue },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.blue,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    ...Shadow.lg,
  },
  ctaText: { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.white },
  errorText: { fontSize: Typography.lg, color: Colors.textSecondary, fontWeight: Typography.semibold },
  backBtnFallback: {
    backgroundColor: Colors.blue,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    marginTop: Spacing.sm,
  },
  backBtnText: { fontSize: Typography.base, fontWeight: Typography.semibold, color: Colors.white },
});
