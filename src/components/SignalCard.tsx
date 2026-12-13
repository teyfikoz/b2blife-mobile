import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius } from '../lib/theme';
import { useTheme } from '../lib/ThemeContext';
import type { Signal } from '../lib/api';

const signalIcons: Record<string, { icon: string; color: string }> = {
  funding: { icon: 'cash-outline', color: Colors.green },
  hiring: { icon: 'people-outline', color: Colors.blue },
  product_launch: { icon: 'rocket-outline', color: Colors.purple },
  partnership: { icon: 'git-merge-outline', color: Colors.cyan },
  leadership_change: { icon: 'person-outline', color: Colors.amber },
  acquisition: { icon: 'business-outline', color: Colors.amber },
  default: { icon: 'pulse-outline', color: Colors.blue },
};

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const diff = Date.now() - d.getTime();
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString();
  } catch {
    return dateStr;
  }
}

interface SignalCardProps {
  signal: Signal;
  onPress: () => void;
}

export function SignalCard({ signal, onPress }: SignalCardProps) {
  const { colors } = useTheme();
  const type = signalIcons[signal.signal_type] ?? signalIcons.default;
  const confidence = signal.confidence_score;
  const confColor = confidence >= 80 ? Colors.green : confidence >= 60 ? Colors.amber : Colors.red;

  return (
    <TouchableOpacity style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.iconBox, { backgroundColor: type.color + '15' }]}>
        <Ionicons name={type.icon as any} size={20} color={type.color} />
      </View>
      <View style={styles.content}>
        <View style={styles.row}>
          <Text style={[styles.company, { color: colors.accent }]} numberOfLines={1}>{signal.company_name}</Text>
          <Text style={[styles.time, { color: colors.textMuted }]}>{formatDate(signal.detected_at)}</Text>
        </View>
        <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={2}>{signal.title}</Text>
        {signal.summary && (
          <Text style={[styles.summary, { color: colors.textSecondary }]} numberOfLines={2}>{signal.summary}</Text>
        )}
        <View style={styles.footer}>
          <View style={[styles.confPill, { backgroundColor: confColor + '20' }]}>
            <View style={[styles.confDot, { backgroundColor: confColor }]} />
            <Text style={[styles.confText, { color: confColor }]}>{confidence}%</Text>
          </View>
          <View style={[styles.typePill, { backgroundColor: colors.bgMid }]}>
            <Text style={[styles.typeText, { color: colors.textSecondary }]}>{signal.signal_type.replace('_', ' ')}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
    flexShrink: 0,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  company: {
    fontSize: Typography.sm,
    fontWeight: Typography.semibold,
    color: Colors.blue,
    flex: 1,
  },
  time: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginLeft: Spacing.sm,
  },
  title: {
    fontSize: Typography.base,
    fontWeight: Typography.medium,
    color: Colors.white,
    lineHeight: 20,
  },
  summary: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  confPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  confDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  confText: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
  },
  typePill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceBorder,
  },
  typeText: {
    fontSize: Typography.xs,
    color: Colors.textSecondary,
    textTransform: 'capitalize',
  },
});
