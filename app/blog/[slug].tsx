import React from 'react';
import { useLocalSearchParams, router } from 'expo-router';
import { Screen } from '../../src/components/Screen';
import { WebPanel } from '../../src/components/WebPanel';
import { Header } from '../../src/components/Header';

export default function BlogPostScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();

  return (
    <Screen edges={['top']}>
      <Header title="Article" showBack onBack={() => router.back()} />
      <WebPanel
        url={`https://b2blife.com/blog/${slug}`}
        title="B2BLife Blog"
      />
    </Screen>
  );
}
