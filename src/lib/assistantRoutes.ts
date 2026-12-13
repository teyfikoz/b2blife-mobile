const destinations = [
  { label: 'Signals', route: '/(tabs)/signals', pattern: /\b(signals?|sinyal[a-z]*|funding news|hiring news)\b/ },
  { label: 'Agents', route: '/(tabs)/agents', pattern: /\b(agents?|ajan[a-z]*|websitegap|trustscore|foundersignal)\b/ },
  { label: 'Intelligence', route: '/(tabs)/intelligence', pattern: /\b(intelligence|istihbarat[a-z]*)\b/ },
  { label: 'Discover', route: '/(tabs)/(discover)', pattern: /\b(discover|company search|sirket ara[a-z]*)\b/ },
  { label: 'More', route: '/(tabs)/more', pattern: /\b(settings|preferences|ayarlar[a-z]*|tema|theme)\b/ },
] as const;

export function suggestDestination(question: string) {
  const text = question.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ı/g, 'i');
  return destinations.find(destination => destination.pattern.test(text));
}
