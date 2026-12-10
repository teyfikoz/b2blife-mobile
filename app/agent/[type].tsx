import React from 'react';
import { StyleSheet } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Screen } from '../../src/components/Screen';
import { WebPanel } from '../../src/components/WebPanel';
import { Header } from '../../src/components/Header';

export default function AgentScreen() {
  const { type, url, title } = useLocalSearchParams<{ type: string; url: string; title: string }>();

  const resolvedUrl = url ?? `https://b2blife.com/agents/${type}`;
  const resolvedTitle = title ?? (type ?? 'Agent');

  return (
    <Screen edges={['top']}>
      <Header
        title={resolvedTitle}
        showBack
        onBack={() => router.back()}
      />
      <WebPanel url={resolvedUrl} title={resolvedTitle} />
    </Screen>
  );
}
