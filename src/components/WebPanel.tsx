import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Typography, Spacing, Radius, Shadow } from '../lib/theme';
import { useTheme } from '../lib/ThemeContext';

interface WebPanelProps {
  url: string;
  onClose?: () => void;
  title?: string;
}

export function WebPanel({ url, onClose, title }: WebPanelProps) {
  const { colors } = useTheme();
  const displayUrl = url.replace('https://', '').split('/')[0];
  const displayTitle = title ?? displayUrl;

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.toolbar, { backgroundColor: colors.surface, borderBottomColor: colors.surfaceBorder }]}>
        <View style={[styles.urlPill, { backgroundColor: colors.bg }]}>
          <Ionicons name="lock-closed" size={11} color={colors.success} />
          <Text style={[styles.urlText, { color: colors.textSecondary }]} numberOfLines={1}>{displayTitle}</Text>
        </View>
        <TouchableOpacity onPress={() => Linking.openURL(url)} style={styles.toolbarBtn} hitSlop={8}>
          <Ionicons name="open-outline" size={18} color={colors.accent} />
        </TouchableOpacity>
        {onClose && (
          <TouchableOpacity onPress={onClose} style={styles.toolbarBtn} hitSlop={8}>
            <Ionicons name="close" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.body}>
        <View style={[styles.iconWrap, { backgroundColor: colors.accentMuted }]}>
          <Ionicons name="globe-outline" size={48} color={colors.accentLight} />
        </View>
        <Text style={[styles.heading, { color: colors.textPrimary }]}>Open in Browser</Text>
        <Text style={[styles.sub, { color: colors.textSecondary }]}>This report is best viewed in your browser.</Text>
        <Text style={[styles.urlDisplay, { color: colors.textMuted, backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]} numberOfLines={2}>{url}</Text>
        <TouchableOpacity style={[styles.openBtn, { backgroundColor: colors.accent }, Shadow.md]} onPress={() => Linking.openURL(url)} activeOpacity={0.85}>
          <Ionicons name="open-outline" size={18} color={colors.textOnAccent} />
          <Text style={[styles.openBtnText, { color: colors.textOnAccent }]}>Open in Safari</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    gap: Spacing.sm,
  },
  urlPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.lg,
  },
  urlText: { fontSize: Typography.sm, flex: 1 },
  toolbarBtn: { padding: Spacing.xs },
  body: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing['2xl'],
    gap: Spacing.lg,
  },
  iconWrap: {
    width: 96, height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  heading: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    textAlign: 'center',
  },
  sub: {
    fontSize: Typography.base,
    textAlign: 'center',
    lineHeight: 22,
  },
  urlDisplay: {
    fontSize: Typography.xs,
    textAlign: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  openBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    marginTop: Spacing.sm,
  },
  openBtnText: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
  },
});
