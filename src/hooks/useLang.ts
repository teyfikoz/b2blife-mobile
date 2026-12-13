import { useSyncExternalStore } from 'react';
import { getLang, setLang, subscribeLanguage, t } from '../lib/i18n';

export function useLang() {
  const lang = useSyncExternalStore(subscribeLanguage, getLang, getLang);
  return { lang, changeLang: setLang, t };
}
