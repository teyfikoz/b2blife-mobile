import React from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Spacing, Radius, Typography } from '../lib/theme';
import { useTheme } from '../lib/ThemeContext';

interface SearchBarProps {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  loading?: boolean;
  autoFocus?: boolean;
}

export function SearchBar({
  placeholder,
  value,
  onChangeText,
  onSubmit,
  loading,
  autoFocus,
}: SearchBarProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.surfaceBorder }]}>
      <Ionicons name="search" size={18} color={colors.textMuted} style={styles.icon} />
      <TextInput
        style={[styles.input, { color: colors.textPrimary }]}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus={autoFocus}
        selectionColor={colors.accent}
      />
      {loading ? (
        <ActivityIndicator size="small" color={colors.accent} style={styles.action} />
      ) : value.length > 0 ? (
        <TouchableOpacity accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => onChangeText('')} style={styles.action} hitSlop={8}>
          <Ionicons name="close-circle" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    height: 46,
  },
  icon: { marginRight: Spacing.sm },
  input: {
    flex: 1,
    fontSize: Typography.base,
    paddingVertical: 0,
  },
  action: {
    marginLeft: Spacing.sm,
    padding: 2,
  },
});
