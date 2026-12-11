import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Switch,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { WebPanel } from '../../components/WebPanel';
import { getLang, setLang, type Lang } from '../../lib/i18n';
import { Colors, Typography, Spacing, Radius, Shadow } from '../../lib/theme';
import { webUrl } from '../../lib/api';

interface RowItem {
  icon: string;
  label: string;
  hint?: string;
  action: () => void;
  color?: string;
  badge?: string;
}

export default function MoreScreen() {
  const insets = useSafeAreaInsets();
  const [lang, setLangState] = useState<Lang>(getLang());
  const [webUrl_, setWebUrl] = useState<string | null>(null);

  const toggleLang = async () => {
    const next: Lang = lang === 'en' ? 'tr' : 'en';
    await setLang(next);
    setLangState(next);
  };

  const Row = ({ icon, label, hint, action, color = Colors.blue, badge }: RowItem) => (
    <TouchableOpacity style={styles.row} onPress={action} activeOpacity={0.7}>
      <View style={[styles.rowIcon, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon as any} size={20} color={color} />
      </View>
      <View style={styles.rowContent}>
        <Text style={styles.rowLabel}>{label}</Text>
        {hint && <Text style={styles.rowHint}>{hint}</Text>}
      </View>
      {badge ? (
        <View style={[styles.badge, { backgroundColor: color + '20' }]}>
          <Text style={[styles.badgeText, { color }]}>{badge}</Text>
        </View>
      ) : (
        <Ionicons name="chevron-forward" size={16} color={Colors.gray600} />
      )}
    </TouchableOpacity>
  );

  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>More</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Brand card */}
        <View style={styles.brandCard}>
          <View style={styles.brandLogo}>
            <Text style={styles.brandLogoBig}>B2</Text>
            <Text style={styles.brandLogoBig2}>B</Text>
          </View>
          <View>
            <Text style={styles.brandName}>B2BLife</Text>
            <Text style={styles.brandTagline}>Company Intelligence Platform</Text>
          </View>
        </View>

        {/* Tools */}
        <Text style={styles.sectionLabel}>Intelligence Tools</Text>
        <View style={styles.section}>
          <Row icon="telescope-outline" label="Company Intelligence" hint="Deep research on any company" action={() => setWebUrl(webUrl.intelligence())} />
          <Row icon="shield-outline" label="Competitor Intel" hint="Analyze your competition" action={() => setWebUrl(webUrl.competitorIntel())} color={Colors.red} badge="HOT" />
          <Row icon="git-compare-outline" label="WebsiteGap" hint="Gap analysis vs competitors" action={() => setWebUrl(webUrl.websiteGap())} color={Colors.purple} />
          <Row icon="document-text-outline" label="File XPert" hint="AI document analysis" action={() => setWebUrl(webUrl.fileXpert())} color={Colors.cyan} />
          <Row icon="pulse-outline" label="FounderSignal" hint="Live business intelligence" action={() => setWebUrl(webUrl.founderSignal())} color={Colors.green} />
          <Row icon="server-outline" label="Local AI Suite" hint="Run AI models locally" action={() => setWebUrl(webUrl.localSuite())} color={Colors.amber} />
        </View>

        {/* Account */}
        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.section}>
          <Row icon="pricetag-outline" label="Pricing" hint="Plans & features" action={() => setWebUrl(webUrl.pricing())} color={Colors.amber} />
          <Row
            icon="globe-outline"
            label="Language"
            hint={lang === 'en' ? 'English' : 'Türkçe'}
            action={toggleLang}
            color={Colors.purple}
            badge={lang.toUpperCase()}
          />
        </View>

        {/* Resources */}
        <Text style={styles.sectionLabel}>Resources</Text>
        <View style={styles.section}>
          <Row icon="newspaper-outline" label="Blog" hint="Insights & updates" action={() => setWebUrl(webUrl.blog())} />
          <Row icon="help-circle-outline" label="Help & Guide" hint="How to use B2BLife" action={() => Linking.openURL('https://b2blife.com/docs')} />
          <Row icon="shield-checkmark-outline" label="Privacy Policy" action={() => Linking.openURL('https://b2blife.com/legal/privacy')} color={Colors.gray400} />
          <Row icon="document-outline" label="Terms of Service" action={() => Linking.openURL('https://b2blife.com/legal/terms')} color={Colors.gray400} />
        </View>

        {/* Open in browser */}
        <TouchableOpacity
          style={styles.openWebBtn}
          onPress={() => Linking.openURL('https://b2blife.com')}
          activeOpacity={0.8}
        >
          <Ionicons name="open-outline" size={18} color={Colors.blue} />
          <Text style={styles.openWebText}>Open b2blife.com in browser</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>Version {version} · B2BLife Mobile</Text>
      </ScrollView>

      <Modal visible={!!webUrl_} animationType="slide">
        <WebPanel url={webUrl_ ?? ''} onClose={() => setWebUrl(null)} />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.navy },
  header: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  title: { fontSize: Typography['2xl'], fontWeight: Typography.bold, color: Colors.white, letterSpacing: -0.5 },
  scroll: { padding: Spacing.base, paddingBottom: Spacing['4xl'] },

  brandCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    ...Shadow.md,
  },
  brandLogo: {
    width: 56,
    height: 56,
    borderRadius: Radius.lg,
    backgroundColor: Colors.blue,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  brandLogoBig: { fontSize: Typography.lg, fontWeight: Typography.extrabold, color: Colors.white },
  brandLogoBig2: { fontSize: Typography.lg, fontWeight: Typography.extrabold, color: Colors.blueLight },
  brandName: { fontSize: Typography.xl, fontWeight: Typography.bold, color: Colors.white },
  brandTagline: { fontSize: Typography.sm, color: Colors.textSecondary, marginTop: 2 },

  sectionLabel: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing.sm,
    marginTop: Spacing.md,
    paddingHorizontal: 2,
  },
  section: {
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: Colors.navyMid,
    gap: Spacing.md,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  rowContent: { flex: 1 },
  rowLabel: { fontSize: Typography.base, fontWeight: Typography.medium, color: Colors.white },
  rowHint: { fontSize: Typography.xs, color: Colors.textMuted, marginTop: 1 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  badgeText: { fontSize: Typography.xs, fontWeight: Typography.bold },

  openWebBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    marginTop: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.blue + '30',
  },
  openWebText: { fontSize: Typography.base, color: Colors.blue, fontWeight: Typography.medium },

  versionText: {
    textAlign: 'center',
    fontSize: Typography.xs,
    color: Colors.gray600,
    marginTop: Spacing.xl,
  },
});
