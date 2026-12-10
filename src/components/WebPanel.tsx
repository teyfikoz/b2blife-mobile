import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
} from 'react-native';
import WebView from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radius } from '../lib/theme';

const INJECT = `
(function() {
  // Hide desktop navigation, header, footer for mobile focus
  var selectors = ['nav', 'header.site-header', 'footer', '.navbar', '.nav-wrapper', '.top-nav'];
  selectors.forEach(function(sel) {
    var els = document.querySelectorAll(sel);
    els.forEach(function(el) { el.style.display = 'none'; });
  });
  // Dark background
  document.body.style.backgroundColor = '#0D1B2A';
  document.body.style.color = '#FFFFFF';
  // Add viewport meta
  var meta = document.querySelector('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'viewport';
    document.head.appendChild(meta);
  }
  meta.content = 'width=device-width, initial-scale=1, maximum-scale=1';
  true;
})();
`;

interface WebPanelProps {
  url: string;
  onClose?: () => void;
  title?: string;
}

export function WebPanel({ url, onClose, title }: WebPanelProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const webRef = useRef<InstanceType<typeof WebView>>(null);

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <View style={styles.urlPill}>
          <Ionicons name="lock-closed" size={11} color={Colors.green} />
          <Text style={styles.urlText} numberOfLines={1}>
            {title ?? url.replace('https://', '').split('/')[0]}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => Linking.openURL(url)}
          style={styles.toolbarBtn}
          hitSlop={8}
        >
          <Ionicons name="open-outline" size={18} color={Colors.blue} />
        </TouchableOpacity>
        {onClose && (
          <TouchableOpacity onPress={onClose} style={styles.toolbarBtn} hitSlop={8}>
            <Ionicons name="close" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={Colors.blue} />
          <Text style={styles.loadingText}>Loading…</Text>
        </View>
      )}

      {error ? (
        <View style={styles.errorBox}>
          <Ionicons name="wifi-outline" size={40} color={Colors.gray500} />
          <Text style={styles.errorText}>Unable to load page</Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => { setError(false); webRef.current?.reload(); }}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <WebView
          ref={webRef}
          source={{ uri: url }}
          style={styles.webview}
          onLoadStart={() => { setLoading(true); setError(false); }}
          onLoadEnd={() => setLoading(false)}
          onError={() => { setLoading(false); setError(true); }}
          injectedJavaScript={INJECT}
          javaScriptEnabled
          domStorageEnabled
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          cacheEnabled
          startInLoadingState={false}
          userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1 B2BLifeApp/1.0"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceBorder,
    gap: Spacing.sm,
    backgroundColor: Colors.navyLight,
  },
  urlPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.navy,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.lg,
  },
  urlText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
    flex: 1,
  },
  toolbarBtn: {
    padding: Spacing.xs,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.navy,
    zIndex: 1,
    gap: Spacing.md,
  },
  loadingText: {
    fontSize: Typography.sm,
    color: Colors.textSecondary,
  },
  errorBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing['2xl'],
  },
  errorText: {
    fontSize: Typography.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: Colors.blue,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
  },
  retryText: {
    fontSize: Typography.base,
    fontWeight: Typography.semibold,
    color: Colors.white,
  },
  webview: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
});
