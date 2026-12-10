import React from 'react';
import { router } from 'expo-router';
import { Screen } from '../../src/components/Screen';
import { WebPanel } from '../../src/components/WebPanel';
import { Header } from '../../src/components/Header';

export default function BlogScreen() {
  return (
    <Screen edges={['top']}>
      <Header title="Blog" showBack onBack={() => router.back()} />
      <WebPanel url="https://b2blife.com/blog" title="B2BLife Blog" />
    </Screen>
  );
}
