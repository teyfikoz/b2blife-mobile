import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius, Shadow } from '../lib/theme';
import type { Company } from '../lib/api';

interface CompanyCardProps {
  company: Company;
  onPress: () => void;
}

function getSectorColor(sector?: string): string {
  const map: Record<string, string> = {
    technology: Colors.blue,
    tech: Colors.blue,
    finance: Colors.amber,
    healthcare: Colors.green,
    retail: Colors.purple,
    manufacturing: Colors.cyan,
    energy: Colors.amber,
  };
  if (!sector) return Colors.blue;
  const lower = sector.toLowerCase();
  for (const [key, color] of Object.entries(map)) {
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

function trustBadge(score?: number) {
  if (!score) return null;
  const color = score >= 80 ? Colors.green : score >= 60 ? Colors.amber : Colors.red;
  return (
    <View style={[styles.trustBadge, { borderColor: color }]}>
      <Text style={[styles.trustText, { color }]}>{score}</Text>
    </View>
  );
}

export function CompanyCard({ company, onPress }: CompanyCardProps) {
  const sectorColor = getSectorColor(company.sector);
  const initials = getInitials(company.name);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.avatar, { backgroundColor: sectorColor + '20', borderColor: sectorColor + '40' }]}>
        <Text style={[styles.avatarText, { color: sectorColor }]}>{initials}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{company.name}</Text>
        <View style={styles.meta}>
          {company.sector && (
            <View style={[styles.tag, { backgroundColor: sectorColor + '15' }]}>
              <Text style={[styles.tagText, { color: sectorColor }]}>{company.sector}</Text>
            </View>
          )}
          {company.country && (
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={11} color={Colors.textMuted} />
              <Text style={styles.locationText}>
                {company.city ? `${company.city}, ` : ''}{company.country}
              </Text>
            </View>
          )}
        </View>
        {company.description && (
          <Text style={styles.desc} numberOfLines={2}>{company.description}</Text>
        )}
      </View>
      <View style={styles.right}>
        {trustBadge(company.trust_score)}
        <Ionicons name="chevron-forward" size={16} color={Colors.gray500} style={{ marginTop: 4 }} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    ...Shadow.sm,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
    flexShrink: 0,
  },
  avatarText: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.white,
    letterSpacing: -0.2,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  tagText: {
    fontSize: Typography.xs,
    fontWeight: Typography.medium,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  locationText: {
    fontSize: Typography.xs,
    color: Colors.textMuted,
  },
  desc: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
    marginLeft: Spacing.sm,
  },
  trustBadge: {
    borderWidth: 1,
    borderRadius: Radius.full,
    paddingHorizontal: 7,
    paddingVertical: 2,
    minWidth: 32,
    alignItems: 'center',
  },
  trustText: {
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
  },
});
