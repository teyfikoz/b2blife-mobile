import AsyncStorage from '@react-native-async-storage/async-storage';

export type Lang = 'en' | 'tr';

const STORAGE_KEY = 'b2blife_lang';

const translations = {
  en: {
    mode: 'Display mode',
    system: 'System',
    light: 'Light',
    dark: 'Dark',
    color_theme: 'Color theme',
    price_hint: 'View plans and upgrade',
    blog_hint: 'Insights and updates',
    guide_hint: 'How to use B2BLife',
    link_title: 'Open link',
    filters: 'Filters',
    sector: 'Sector',
    country: 'Country',
    apply_filters: 'Apply Filters',
    intel_search: 'Intelligence Search',
    analyzing: 'Analyzing companies…',
    intel_summary: 'Search by company name, domain, sector, or location for AI-powered intelligence.',
    network_error: 'Unable to load data. Check your connection and try again.',
    session_needed: 'FounderSignal requires a signed-in session. Continue on the B2BLife website with your account.',
    search_hint: 'Try a different name, domain, or sector',
    appearance: 'Appearance', account: 'Account', support: 'Support',
    privacy: 'Privacy Policy', terms: 'Terms of Service',
    // Tabs
    tab_home: 'Discover',
    tab_intel: 'Intelligence',
    tab_agents: 'Agents',
    tab_signals: 'Signals',
    tab_more: 'More',

    // Home
    home_title: 'B2BLife',
    home_subtitle: 'Company Intelligence Platform',
    home_search_placeholder: 'Search companies, sectors, domains…',
    home_search_btn: 'Search',
    home_recent: 'Recently Analyzed',
    home_stats_analyzed: 'Companies Analyzed',
    home_no_results: 'No companies found',

    // Intelligence
    intel_title: 'Intelligence',
    intel_subtitle: 'Deep company research',
    intel_search_hint: 'Enter company name or domain',
    intel_discover: 'Discover',
    intel_view_full: 'Full Report',

    // Agents
    agents_title: 'AI Agents',
    agents_subtitle: '14 specialized intelligence agents',
    agents_competitor: 'Competitor Intel',
    agents_website_gap: 'WebsiteGap',
    agents_file_xpert: 'File XPert',
    agents_run: 'Run Agent',
    agents_open: 'Open',

    // Signals
    signals_title: 'FounderSignal',
    signals_subtitle: 'Live business intelligence',
    signals_watchlist: 'Watchlist',
    signals_add_domain: 'Add domain to scan',
    signals_scan: 'Scan',
    signals_no_signals: 'No signals yet',
    signals_confidence: 'Confidence',
    signals_scan_success: 'Scan initiated',

    // More
    more_title: 'More',
    more_pricing: 'Pricing',
    more_blog: 'Blog',
    more_local_suite: 'Local AI Suite',
    more_guide: 'User Guide',
    more_legal: 'Legal',
    more_language: 'Language',
    more_version: 'Version',

    // Common
    loading: 'Loading…',
    error_title: 'Something went wrong',
    error_retry: 'Try again',
    back: 'Back',
    open_in_browser: 'Open in Browser',
    close: 'Close',
    view_all: 'View all',
  },
  tr: {
    mode: 'Ekran modu',
    system: 'Sistem',
    light: 'Açık',
    dark: 'Koyu',
    color_theme: 'Renk teması',
    price_hint: 'Planları inceleyin',
    blog_hint: 'Analizler ve yenilikler',
    guide_hint: 'B2BLife nasıl kullanılır?',
    link_title: 'Bağlantıyı aç',
    filters: 'Filtreler',
    sector: 'Sektör',
    country: 'Ülke',
    apply_filters: 'Filtreleri Uygula',
    intel_search: 'İstihbarat Araması',
    analyzing: 'Şirketler analiz ediliyor…',
    intel_summary: 'Şirket adı, alan adı, sektör veya konuma göre arayın.',
    network_error: 'Veriler yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.',
    session_needed: 'FounderSignal için oturum açmanız gerekiyor. B2BLife web sitesinde hesabınızla devam edin.',
    search_hint: 'Farklı bir ad, alan adı veya sektör deneyin',
    appearance: 'Görünüm', account: 'Hesap', support: 'Destek',
    privacy: 'Gizlilik Politikası', terms: 'Kullanım Koşulları',
    tab_home: 'Keşfet',
    tab_intel: 'İstihbarat',
    tab_agents: 'Ajanlar',
    tab_signals: 'Sinyaller',
    tab_more: 'Daha',

    home_title: 'B2BLife',
    home_subtitle: 'Şirket İstihbarat Platformu',
    home_search_placeholder: 'Şirket, sektör, domain ara…',
    home_search_btn: 'Ara',
    home_recent: 'Son Analizler',
    home_stats_analyzed: 'Analiz Edilen Şirket',
    home_no_results: 'Şirket bulunamadı',

    intel_title: 'İstihbarat',
    intel_subtitle: 'Derin şirket araştırması',
    intel_search_hint: 'Şirket adı veya domain girin',
    intel_discover: 'Keşfet',
    intel_view_full: 'Tam Rapor',

    agents_title: 'AI Ajanları',
    agents_subtitle: '14 uzman istihbarat ajanı',
    agents_competitor: 'Rakip İstihbaratı',
    agents_website_gap: 'WebsiteGap',
    agents_file_xpert: 'Dosya Uzmanı',
    agents_run: 'Çalıştır',
    agents_open: 'Aç',

    signals_title: 'FounderSignal',
    signals_subtitle: 'Canlı iş zekası',
    signals_watchlist: 'İzleme Listesi',
    signals_add_domain: 'Taranacak domain ekle',
    signals_scan: 'Tara',
    signals_no_signals: 'Henüz sinyal yok',
    signals_confidence: 'Güven',
    signals_scan_success: 'Tarama başlatıldı',

    more_title: 'Daha Fazla',
    more_pricing: 'Fiyatlandırma',
    more_blog: 'Blog',
    more_local_suite: 'Yerel AI Paketi',
    more_guide: 'Kullanıcı Kılavuzu',
    more_legal: 'Yasal',
    more_language: 'Dil',
    more_version: 'Versiyon',

    loading: 'Yükleniyor…',
    error_title: 'Bir şeyler ters gitti',
    error_retry: 'Tekrar dene',
    back: 'Geri',
    open_in_browser: 'Tarayıcıda Aç',
    close: 'Kapat',
    view_all: 'Tümünü gör',
  },
} as const;

type TranslationKeys = keyof typeof translations.en;

const listeners = new Set<() => void>();

export function subscribeLanguage(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

let currentLang: Lang = 'en';

export async function loadLang(): Promise<Lang> {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored === 'tr' || stored === 'en') {
      currentLang = stored;
    }
  } catch {}
  return currentLang;
}

export async function setLang(lang: Lang): Promise<void> {
  currentLang = lang;
  listeners.forEach(listener => listener());
  try {
    await AsyncStorage.setItem(STORAGE_KEY, lang);
  } catch {}
}

export function getLang(): Lang {
  return currentLang;
}

export function t(key: TranslationKeys): string {
  return translations[currentLang][key] ?? translations.en[key] ?? key;
}
