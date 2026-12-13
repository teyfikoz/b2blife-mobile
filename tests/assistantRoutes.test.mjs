import test from 'node:test';
import assert from 'node:assert/strict';
import { suggestDestination } from '../src/lib/assistantRoutes.ts';

const cases = [
  [
    "Which funding news is available?",
    "/(tabs)/signals"
  ],
  [
    "Sinyalleri aç",
    "/(tabs)/signals"
  ],
  [
    "Find agents",
    "/(tabs)/agents"
  ],
  [
    "İstihbarat ekranı",
    "/(tabs)/intelligence"
  ],
  [
    "Şirket arama",
    "/(tabs)/(discover)"
  ],
  [
    "Theme settings",
    "/(tabs)/more"
  ],
  [
    "hello",
    undefined
  ],
  [
    "",
    undefined
  ],
  [
    "https://example.invalid",
    undefined
  ]
];

for (const [question, expectedRoute] of cases) {
  test(question || 'Empty question', () => {
    assert.equal(suggestDestination(question)?.route, expectedRoute);
  });
}
