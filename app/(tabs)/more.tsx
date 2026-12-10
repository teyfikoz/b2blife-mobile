import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Linking, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../src/components/Screen';
import { Colors, Typography, Spacing, Radius } from '../../src/lib/theme';
import { getLang, setLang, type Lang } from '../../src/lib/i18n';

const APP_VERSION = '1.0.0';

interface MenuRowProps {
  icon: string;
  label: string;
  iconColor?: string;
  onPress: () => void;
  value?: string;
  rightEl?: React.ReactNode;
  chevron?: boolean;
}

function MenuRow({ icon, label, iconColor = Colors.blue, onPress, value, rightEl, chevron = true }: MenuRowProps) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.rowIcon, { backgroundColor: iconColor + '18' }]}>
        <Ionicons name={icon as any} size={18} color={iconColor} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowRight}>
        {value && <Text style={styles.rowValue}>{value}</Text>}
        {rightEl}
        {chevron && <Ionicons name="chevron-forward" size={16} color={Colors.gray500} />}
      </View>
    </TouchableOpacity>
  );
}

function SectionHeader({ title }: { title: string }) {
  return <Text style={styles.sectionHeader}>{title}</Text>;
}

export default function MoreScreen() {
  const [lang, setLangState] = useState<Lang>(getLang());

  async function toggleLang() {
    const next: Lang = lang === 'en' ? 'tr' : 'en';
    await setLang(next);
    setLangState(next);
  }

  function openUrl(url: string) {
    Linking.openURL(url).catch(() =>
      Alert.alert('Error', 'Could not open URL')
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile / branding */}
        <View style={styles.brandCard}>
          <View style={styles.brandIcon}>
            <Ionicons name="briefcase" size={28} color={Colors.blue} />
          </View>
          <View>
            <Text style={styles.brandName}>B2BLife</Text>
            <Text style={styles.brandTagline}>Company Intelligence Platform</Text>
          </View>
        </View>

        {/* Main features */}
        <SectionHeader title="Features" />
        <View style={styles.section}>
          <MenuRow
            icon="analytics-outline"
            label="Intelligence Reports"
            iconColor={Colors.blue}
            onPress={() => router.push('/(tabs)/intelligence')}
          />
          <MenuRow
            icon="flash-outline"
            label="AI Agents (14)"
            iconColor={Colors.purple}
            onPress={() => router.push('/(tabs)/agents')}
          />
          <MenuRow
            icon="pulse-outline"
            label="FounderSignal"
            iconColor={Colors.green}
            onPress={() => router.push('/(tabs)/signals')}
          />
          <MenuRow
            icon="globe-outline"
            label="WebsiteGap"
            iconColor={Colors.cyan}
            onPress={() => router.push({ pathname: '/agent/[type]', params: { type: 'website-gap', url: 'https://b2blife.com/website-gap', title: 'WebsiteGap' } })}
          />
          <MenuRow
            icon="document-text-outline"
            label="File XPert"
            iconColor={Colors.amber}
            onPress={() => router.push({ pathname: '/agent/[type]', params: { type: 'file-xpert', url: 'https://b2blife.com/file-xpert', title: 'File XPert' } })}
          />
        </View>

        {/* Products */}
        <SectionHeader title="Products" />
        <View style={styles.section}>
          <MenuRow
            icon="pricetag-outline"
            label="Pricing"
            iconColor={Colors.amber}
            onPress={() => router.push({ pathname: '/agent/[type]', params: { type: 'pricing', url: 'https://b2blife.com/pricing', title: 'Pricing' } })}
          />
          <MenuRow
            icon="desktop-outline"
            label="Local AI Suite — $100"
            iconColor={Colors.gray400}
            value="$100"
            onPress={() => openUrl('https://b2blife.com/local-suite')}
          />
          <MenuRow
            icon="newspaper-outline"
            label="Blog"
            iconColor={Colors.blue}
            onPress={() => router.push('/blog')}
          />
          <MenuRow
            icon="book-outline"
            label="User Guide"
            iconColor={Colors.textSecondary}
            onPress={() => router.push({ pathname: '/agent/[type]', params: { type: 'guide', url: 'https://b2blife.com/guide', title: 'Guide' } })}
          />
        </View>

        {/* Settings */}
        <SectionHeader title="Settings" />
        <View style={styles.section}>
          <MenuRow
            icon="language-outline"
            label="Language"
            iconColor={Colors.purple}
            onPress={toggleLang}
            rightEl={
              <View style={styles.langPill}>
                <Text style={styles.langText}>{lang === 'en' ? '🇬🇧 EN' : '🇹🇷 TR'}</Text>
              </View>
            }
            chevron={false}
          />
        </View>

        {/* Legal */}
        <SectionHeader title="Legal" />
        <View style={styles.section}>
          <MenuRow
            icon="shield-outline"
            label="Privacy Policy"
            iconColor={Colors.gray400}
            onPress={() => openUrl('https://b2blife.com/legal/privacy')}
          />
          <MenuRow
            icon="document-outline"
            label="Terms of Service"
            iconColor={Colors.gray400}
            onPress={() => openUrl('https://b2blife.com/legal/terms')}
          />
          <MenuRow
            icon="card-outline"
            label="Refund Policy"
            iconColor={Colors.gray400}
            onPress={() => openUrl('https://b2blife.com/legal/refund')}
          />
          <MenuRow
            icon="lock-closed-outline"
            label="KVKK / GDPR"
            iconColor={Colors.gray400}
            onPress={() => openUrl('https://b2blife.com/legal/kvkk')}
          />
        </View>

        {/* About */}
        <SectionHeader title="About" />
        <View style={styles.section}>
          <MenuRow
            icon="globe-outline"
            label="Open b2blife.com"
            iconColor={Colors.blue}
            onPress={() => openUrl('https://b2blife.com')}
          />
          <View style={styles.versionRow}>
            <Ionicons name="information-circle-outline" size={18} color={Colors.gray500} />
            <Text style={styles.versionText}>Version {APP_VERSION}</Text>
          </View>
        </View>

        <Text style={styles.poweredBy}>Powered by Groq + HuggingFace</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: Spacing.base,
    paddingBottom: Spacing['4xl'],
  },
  brandCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.blue + '30',
    marginTop: Spacing.sm,
  },
  brandIcon: {
    width: 56,
    height: 56,
    backgroundColor: Colors.blue + '20',
    borderRadius: Radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandName: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.white,
  },
  brandTagline: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  sectionHeader: {
    fontSize: Typography.xs,
    fontWeight: Typography.semibold,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: Spacing.sm,
    marginTop: Spacing.base,
    marginLeft: 2,
  },
  section: {
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    overflow: 'hidden',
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
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rowLabel: {
    flex: 1,
    fontSize: Typography.base,
    color: Colors.white,
    fontWeight: Typography.regular,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rowValue: {
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
  langPill: {
    backgroundColor: Colors.purple + '20',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.purple + '40',
  },
  langText: {
    fontSize: Typography.sm,
    color: Colors.purple,
    fontWeight: Typography.semibold,
  },
  versionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    gap: Spacing.md,
  },
  versionText: {
    fontSize: Typography.base,
    color: Colors.textMuted,
  },
  poweredBy: {
    textAlign: 'center',
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginTop: Spacing['2xl'],
  },
});
