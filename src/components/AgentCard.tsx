import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius, Shadow } from '../lib/theme';

interface AgentCardProps {
  title: string;
  description: string;
  icon: string;
  accentColor: string;
  badge?: string;
  onPress: () => void;
}

export function AgentCard({ title, description, icon, accentColor, badge, onPress }: AgentCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.iconBox, { backgroundColor: accentColor + '20', borderColor: accentColor + '40' }]}>
        <Ionicons name={icon as any} size={24} color={accentColor} />
      </View>
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
          {badge && (
            <View style={[styles.badge, { backgroundColor: accentColor + '25' }]}>
              <Text style={[styles.badgeText, { color: accentColor }]}>{badge}</Text>
            </View>
          )}
        </View>
        <Text style={styles.desc} numberOfLines={2}>{description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.gray500} />
    </TouchableOpacity>
  );
}

export function AgentCardLarge({
  title,
  description,
  icon,
  accentColor,
  badge,
  onPress,
}: AgentCardProps) {
  return (
    <TouchableOpacity style={styles.largeCard} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.largeIconBox, { backgroundColor: accentColor + '20' }]}>
        <Ionicons name={icon as any} size={32} color={accentColor} />
      </View>
      <Text style={styles.largeTitle}>{title}</Text>
      <Text style={styles.largeDesc} numberOfLines={3}>{description}</Text>
      {badge && (
        <View style={[styles.largeBadge, { backgroundColor: accentColor + '20' }]}>
          <Text style={[styles.badgeText, { color: accentColor }]}>{badge}</Text>
        </View>
      )}
      <View style={[styles.launchBtn, { backgroundColor: accentColor }]}>
        <Text style={styles.launchText}>Launch</Text>
        <Ionicons name="arrow-forward" size={14} color={Colors.white} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    ...Shadow.sm,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
    flexShrink: 0,
  },
  content: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.white,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: Typography.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  desc: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },

  // Large card
  largeCard: {
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    ...Shadow.md,
    gap: Spacing.sm,
  },
  largeIconBox: {
    width: 60,
    height: 60,
    borderRadius: Radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  largeTitle: {
    fontSize: Typography.xl,
    fontWeight: Typography.bold,
    color: Colors.white,
    letterSpacing: -0.4,
  },
  largeDesc: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  largeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  launchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    marginTop: Spacing.sm,
  },
  launchText: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.white,
  },
});
