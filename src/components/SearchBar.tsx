import React, { useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography } from '../lib/theme';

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
  return (
    <View style={styles.container}>
      <Ionicons name="search" size={18} color={Colors.gray400} style={styles.icon} />
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={Colors.gray500}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus={autoFocus}
        selectionColor={Colors.blue}
      />
      {loading ? (
        <ActivityIndicator size="small" color={Colors.blue} style={styles.action} />
      ) : value.length > 0 ? (
        <TouchableOpacity onPress={() => onChangeText('')} style={styles.action} hitSlop={8}>
          <Ionicons name="close-circle" size={18} color={Colors.gray500} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.navyLight,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.surfaceBorder,
    paddingHorizontal: Spacing.md,
    height: 46,
  },
  icon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: Typography.base,
    color: Colors.white,
    paddingVertical: 0,
  },
  action: {
    marginLeft: Spacing.sm,
    padding: 2,
  },
});
