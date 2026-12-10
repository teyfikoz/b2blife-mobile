import { useState, useEffect, useCallback } from 'react';
import { loadLang, setLang as saveLang, getLang, t, type Lang } from '../lib/i18n';

export function useLang() {
  const [lang, setLangState] = useState<Lang>(getLang());

  useEffect(() => {
    loadLang().then(setLangState);
  }, []);

  const changeLang = useCallback(async (next: Lang) => {
    await saveLang(next);
    setLangState(next);
  }, []);

  return { lang, changeLang, t };
}
