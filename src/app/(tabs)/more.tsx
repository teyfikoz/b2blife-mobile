import { webUrl } from '../../lib/api';
import { useLang } from '../../hooks/useLang';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import type { Lang } from '../../lib/i18n';
import { Typography, Spacing, Radius, PALETTES, type AppearanceMode, type PaletteName } from '../../lib/theme';
import { useTheme } from '../../lib/ThemeContext';

type MenuItem = { key: string; icon: string; label: string; hint?: string; color: string; badge?: string; onPress: () => void };

function SectionLabel({ title, colors }: { title: string; colors: any }) {
  return <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>{title}</Text>;
}

function MenuRow({ item, colors, isLast }: { item: MenuItem; colors: any; isLast: boolean }) {
  return (
    <TouchableOpacity
      style={[styles.row, { backgroundColor: colors.surface }, !isLast && { borderBottomWidth: 1, borderBottomColor: colors.bgMid }]}
      onPress={item.onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.rowIcon, { backgroundColor: item.color + '18' }]}>
        <Ionicons name={item.icon as any} size={20} color={item.color} />
      </View>
      <View style={styles.rowContent}>
        <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>{item.label}</Text>
        {item.hint && <Text style={[styles.rowHint, { color: colors.textMuted }]}>{item.hint}</Text>}
      </View>
      {item.badge ? (
        <View style={[styles.badge, { backgroundColor: item.color + '20' }]}>
          <Text style={[styles.badgeText, { color: item.color }]}>{item.badge}</Text>
        </View>
      ) : (
        <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
      )}
    </TouchableOpacity>
  );
}

// ─── Appearance mode options ──────────────────────────────────────────────────
const MODES: { value: AppearanceMode; icon: string }[] = [
  { value: 'system', icon: 'phone-portrait-outline' },
  { value: 'light',  icon: 'sunny-outline' },
  { value: 'dark',   icon: 'moon-outline' },
];

const PALETTE_NAMES: PaletteName[] = ['ocean', 'midnight', 'signal'];

// ─── Appearance panel ─────────────────────────────────────────────────────────
function AppearancePanel() {
  const { t } = useLang();
  const { colors, mode, palette, setMode, setPalette } = useTheme();

  return (
    <View style={[ap.root, { backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]}>
      {/* Mode */}
      <Text style={[ap.sectionTitle, { color: colors.textMuted }]}>{t('mode')}</Text>
      <View style={[ap.segRow, { backgroundColor: colors.bg, borderColor: colors.surfaceBorder }]}>
        {MODES.map((m) => {
          const active = mode === m.value;
          return (
            <TouchableOpacity
              key={m.value}
              style={[ap.seg, active && { backgroundColor: colors.surface }]}
              onPress={() => setMode(m.value)}
              activeOpacity={0.7}
            >
              <Ionicons name={m.icon as any} size={15} color={active ? colors.accent : colors.textMuted} />
              <Text style={[ap.segLabel, { color: active ? colors.accent : colors.textMuted }]}>{t(m.value)}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Palette */}
      <Text style={[ap.sectionTitle, { color: colors.textMuted, marginTop: Spacing.md }]}>{t('color_theme')}</Text>
      <View style={ap.palRow}>
        {PALETTE_NAMES.map((p) => {
          const def = PALETTES[p];
          const active = palette === p;
          return (
            <TouchableOpacity
              key={p}
              style={[ap.palCard, active && { borderColor: colors.accent, borderWidth: 2 }]}
              onPress={() => setPalette(p)}
              activeOpacity={0.8}
            >
              {/* Mini preview */}
              <View style={[ap.preview, { backgroundColor: def.preview.bg }]}>
                <View style={[ap.previewSurface, { backgroundColor: def.preview.surface }]}>
                  <View style={[ap.previewAccent, { backgroundColor: def.preview.accent }]} />
                  <View style={{ gap: 3, flex: 1 }}>
                    <View style={[ap.previewLine, { backgroundColor: def.preview.accent + 'CC', width: '90%' }]} />
                    <View style={[ap.previewLine, { backgroundColor: def.preview.accent + '55', width: '60%' }]} />
                  </View>
                </View>
              </View>
              <Text style={[ap.palLabel, { color: active ? colors.accent : colors.textSecondary }]}>{def.label}</Text>
              {active && (
                <View style={[ap.checkBadge, { backgroundColor: colors.accent }]}>
                  <Ionicons name="checkmark" size={10} color={colors.textOnAccent} />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const ap = StyleSheet.create({
  root: {
    borderRadius: Radius.xl, borderWidth: 1,
    padding: Spacing.base, marginBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontSize: Typography.xs, fontWeight: Typography.semibold,
    textTransform: 'uppercase', letterSpacing: 0.7,
  },
  segRow: {
    flexDirection: 'row', borderRadius: Radius.lg,
    borderWidth: 1, padding: 3, gap: 2,
  },
  seg: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 5,
    paddingVertical: 8, borderRadius: Radius.md,
  },
  segLabel: { fontSize: Typography.sm, fontWeight: Typography.medium },

  palRow: { flexDirection: 'row', gap: Spacing.sm },
  palCard: {
    flex: 1, alignItems: 'center', gap: 6,
    borderRadius: Radius.lg, borderWidth: 1.5,
    borderColor: 'transparent', padding: Spacing.sm,
  },
  preview: {
    width: '100%', height: 60, borderRadius: Radius.md,
    overflow: 'hidden', justifyContent: 'flex-end', padding: 6,
  },
  previewSurface: {
    flexDirection: 'row', borderRadius: 6,
    padding: 6, gap: 6, alignItems: 'center',
  },
  previewAccent: { width: 20, height: 20, borderRadius: 4 },
  previewLine: { height: 4, borderRadius: 2 },
  palLabel: { fontSize: Typography.xs, fontWeight: Typography.medium },
  checkBadge: {
    position: 'absolute', top: 6, right: 6,
    width: 18, height: 18, borderRadius: 9,
    justifyContent: 'center', alignItems: 'center',
  },
});

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function MoreScreen() {
  const { lang, t, changeLang } = useLang();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const toggleLang = async () => {
    const next: Lang = lang === 'en' ? 'tr' : 'en';
    await changeLang(next);
  };

  const openUrl = (url: string) => {
    Alert.alert(t('link_title'), url, [
      { text: t('close'), style: 'cancel' },
      { text: t('open_in_browser'), onPress: () => Linking.openURL(url).catch(() => Alert.alert(t('error_title'), url)) },
    ]);
  };

  const accountItems: MenuItem[] = [
    { key: 'pricing', icon: 'pricetag-outline', color: colors.amber, label: t('more_pricing'), hint: t('price_hint'), onPress: () => openUrl('https://b2blife.com/pricing') },
    { key: 'lang', icon: 'globe-outline', color: colors.purple, label: t('more_language'), hint: lang === 'en' ? 'English' : 'Türkçe', badge: lang.toUpperCase(), onPress: toggleLang },
  ];
  const supportItems: MenuItem[] = [
    { key: 'help', icon: 'help-circle-outline', color: colors.accent, label: t('more_guide'), hint: t('guide_hint'), onPress: () => openUrl('https://b2blife.com/guide') },
    { key: 'blog', icon: 'newspaper-outline', color: colors.accent, label: 'Blog', hint: t('blog_hint'), onPress: () => openUrl('https://b2blife.com/blog') },
  ];
  const legalItems: MenuItem[] = [
    { key: 'privacy', icon: 'shield-checkmark-outline', color: colors.textSecondary, label: t('privacy'), onPress: () => openUrl(webUrl.privacyPolicy()) },
    { key: 'terms', icon: 'document-outline', color: colors.textSecondary, label: t('terms'), onPress: () => openUrl('https://b2blife.com/legal/terms') },
  ];

  return (
    <View style={[{ flex: 1, backgroundColor: colors.bg }, { paddingTop: insets.top }]}>
      <View style={[styles.header, { backgroundColor: colors.bgHeader, borderBottomColor: colors.surfaceBorder }]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{t('more_title')}</Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {/* Brand card */}
        <View style={[styles.brandCard, { backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]}>
          <View style={[styles.brandLogo, { backgroundColor: colors.accent }]}>
            <Text style={[styles.brandB2, { color: colors.textOnAccent }]}>B2</Text>
            <Text style={[styles.brandB, { color: colors.textOnAccent }]}>B</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.brandName, { color: colors.textPrimary }]}>B2BLife</Text>
            <Text style={[styles.brandTagline, { color: colors.textSecondary }]}>{t('home_subtitle')}</Text>
          </View>
          <View style={[styles.versionPill, { backgroundColor: colors.bgMid, borderColor: colors.surfaceBorder }]}>
            <Text style={[styles.versionPillText, { color: colors.textMuted }]}>v{version}</Text>
          </View>
        </View>

        {/* Appearance */}
        <SectionLabel title={t('appearance')} colors={colors} />
        <AppearancePanel />

        {/* Account */}
        <SectionLabel title={t('account')} colors={colors} />
        <View style={[styles.group, { backgroundColor: colors.surface }]}>
          {accountItems.map((item, i) => (
            <MenuRow key={item.key} item={item} colors={colors} isLast={i === accountItems.length - 1} />
          ))}
        </View>

        {/* Support */}
        <SectionLabel title={t('support')} colors={colors} />
        <View style={[styles.group, { backgroundColor: colors.surface }]}>
          {supportItems.map((item, i) => (
            <MenuRow key={item.key} item={item} colors={colors} isLast={i === supportItems.length - 1} />
          ))}
        </View>

        {/* Legal */}
        <SectionLabel title={t('more_legal')} colors={colors} />
        <View style={[styles.group, { backgroundColor: colors.surface }]}>
          {legalItems.map((item, i) => (
            <MenuRow key={item.key} item={item} colors={colors} isLast={i === legalItems.length - 1} />
          ))}
        </View>

        <Text style={[styles.footer, { color: colors.textMuted }]}>B2BLife Mobile · v{version}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
  },
  title: { fontSize: Typography['2xl'], fontWeight: Typography.bold, letterSpacing: -0.5 },
  list: { padding: Spacing.base, paddingBottom: Spacing['3xl'] },

  brandCard: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.base,
    borderRadius: Radius.xl, padding: Spacing.base, marginBottom: Spacing.xl,
    borderWidth: 1,
  },
  brandLogo: {
    width: 48, height: 48, borderRadius: Radius.lg,
    justifyContent: 'center', alignItems: 'center', flexDirection: 'row',
  },
  brandB2: { fontSize: Typography.md, fontWeight: Typography.extrabold, color: '#fff' },
  brandB:  { fontSize: Typography.md, fontWeight: Typography.extrabold },
  brandName: { fontSize: Typography.lg, fontWeight: Typography.bold },
  brandTagline: { fontSize: Typography.xs, marginTop: 1 },
  versionPill: {
    borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1,
  },
  versionPillText: { fontSize: Typography.xs },

  sectionLabel: {
    fontSize: Typography.xs, fontWeight: Typography.semibold,
    textTransform: 'uppercase', letterSpacing: 0.8,
    marginBottom: Spacing.sm, marginTop: Spacing.base, paddingHorizontal: 2,
  },

  group: { borderRadius: Radius.xl, overflow: 'hidden', marginBottom: 0 },
  row: { flexDirection: 'row', alignItems: 'center', padding: Spacing.base, gap: Spacing.md },
  rowIcon: { width: 36, height: 36, borderRadius: Radius.md, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  rowContent: { flex: 1 },
  rowLabel: { fontSize: Typography.base, fontWeight: Typography.medium },
  rowHint: { fontSize: Typography.xs, marginTop: 1 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full },
  badgeText: { fontSize: Typography.xs, fontWeight: Typography.bold },
  footer: { textAlign: 'center', fontSize: Typography.xs, marginTop: Spacing.xl },
});
