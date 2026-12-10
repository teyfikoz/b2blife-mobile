import React from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { Screen } from '../../src/components/Screen';
import { WebPanel } from '../../src/components/WebPanel';
import { Header } from '../../src/components/Header';
import { webUrl } from '../../src/lib/api';

export default function SignalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const signalId = parseInt(id ?? '0', 10);

  return (
    <Screen edges={['top']}>
      <Header
        title="Signal Details"
        showBack
        onBack={() => router.back()}
      />
      <WebPanel url={webUrl.signal(signalId)} title="FounderSignal" />
    </Screen>
  );
}
