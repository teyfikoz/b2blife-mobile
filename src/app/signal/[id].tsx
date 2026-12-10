import React from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { Screen } from '../../components/Screen';
import { WebPanel } from '../../components/WebPanel';
import { Header } from '../../components/Header';
import { webUrl } from '../../lib/api';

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
