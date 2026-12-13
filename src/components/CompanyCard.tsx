import { companyLocation } from '../lib/companyLocation';
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius, Shadow } from '../lib/theme';
import { useTheme } from '../lib/ThemeContext';
import type { Company } from '../lib/api';

interface CompanyCardProps {
  company: Company;
  onPress: () => void;
}

const SECTOR_COLORS: Record<string, string> = {
  technology: Colors.blue,
  tech: Colors.blue,
  finance: Colors.amber,
  healthcare: Colors.green,
  retail: Colors.purple,
  manufacturing: Colors.cyan,
  energy: Colors.amber,
};

function getSectorColor(sector?: string): string {
  if (!sector) return Colors.blue;
  const lower = sector.toLowerCase();
  for (const [key, color] of Object.entries(SECTOR_COLORS)) {
    if (lower.includes(key)) return color;
  }
  return Colors.blue;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

export function CompanyCard({ company, onPress }: CompanyCardProps) {
  const { colors } = useTheme();
  const sectorColor = getSectorColor(company.sector);
  const initials = getInitials(company.name);

  const location = companyLocation(company.city, company.country);
  const trustScore = company.trust_score;
  const trustColor = trustScore != null
    ? trustScore >= 80 ? colors.success : trustScore >= 60 ? colors.warning : colors.error
    : null;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.avatar, { backgroundColor: sectorColor + '20', borderColor: sectorColor + '40' }]}>
        <Text style={[styles.avatarText, { color: sectorColor }]}>{initials}</Text>
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>{company.name}</Text>
        <View style={styles.meta}>
          {company.sector && (
            <View style={[styles.tag, { backgroundColor: sectorColor + '15' }]}>
              <Text style={[styles.tagText, { color: sectorColor }]}>{company.sector}</Text>
            </View>
          )}
          {!!location && (
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={11} color={colors.textMuted} />
              <Text style={[styles.locationText, { color: colors.textMuted }]}>
                {location}
              </Text>
            </View>
          )}
        </View>
        {company.description && (
          <Text style={[styles.desc, { color: colors.textSecondary }]} numberOfLines={2}>{company.description}</Text>
        )}
      </View>
      <View style={styles.right}>
        {trustColor && trustScore != null && (
          <View style={[styles.trustBadge, { borderColor: trustColor }]}>
            <Text style={[styles.trustText, { color: trustColor }]}>{trustScore}</Text>
          </View>
        )}
        <Ionicons name="chevron-forward" size={16} color={colors.textMuted} style={{ marginTop: 4 }} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    ...Shadow.sm,
  },
  avatar: {
    width: 44, height: 44,
    borderRadius: Radius.md, borderWidth: 1,
    justifyContent: 'center', alignItems: 'center',
    marginRight: Spacing.md, flexShrink: 0,
  },
  avatarText: { fontSize: Typography.md, fontWeight: Typography.bold },
  info: { flex: 1, gap: 4 },
  name: { fontSize: Typography.base, fontWeight: Typography.semibold, letterSpacing: -0.2 },
  meta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  tag: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.full },
  tagText: { fontSize: Typography.xs, fontWeight: Typography.medium },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  locationText: { fontSize: Typography.xs },
  desc: { fontSize: Typography.sm, lineHeight: 18, marginTop: 2 },
  right: { alignItems: 'flex-end', marginLeft: Spacing.sm },
  trustBadge: {
    borderWidth: 1, borderRadius: Radius.full,
    paddingHorizontal: 7, paddingVertical: 2,
    minWidth: 32, alignItems: 'center',
  },
  trustText: { fontSize: Typography.xs, fontWeight: Typography.bold },
});
