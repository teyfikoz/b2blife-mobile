import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Screen } from '../../src/components/Screen';
import { WebPanel } from '../../src/components/WebPanel';
import { Header } from '../../src/components/Header';
import { webUrl } from '../../src/lib/api';
import { Colors } from '../../src/lib/theme';

export default function CompanyScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();

  return (
    <Screen edges={['top']}>
      <Header
        title={decodeURIComponent(slug ?? 'Company')}
        showBack
        onBack={() => router.back()}
      />
      <WebPanel
        url={webUrl.company(slug ?? '')}
        title="Company Intelligence"
      />
    </Screen>
  );
}
