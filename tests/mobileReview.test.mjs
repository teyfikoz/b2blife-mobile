import test from 'node:test';
import assert from 'node:assert/strict';
import { PALETTES } from '../src/lib/theme.ts';
import { api, ApiError } from '../src/lib/api.ts';

function luminance(color) {
  const [r,g,b] = color.slice(1).match(/../g).map(hex => {
    const v = parseInt(hex,16)/255;
    return v <= 0.04045 ? v/12.92 : ((v+0.055)/1.055)**2.4;
  });
  return 0.2126*r + 0.7152*g + 0.0722*b;
}

for (const [name,palette] of Object.entries(PALETTES)) {
  for (const mode of ['light','dark']) {
    test(name+' '+mode+' text contrast', () => {
      const c=palette[mode];
      const check=(fg,bg)=>{
        const [a,b]=[c[fg],c[bg]].map(luminance).sort((x,y)=>x-y);
        assert.ok((b+0.05)/(a+0.05)>=4.5,fg+' on '+bg);
      };
      for (const fg of ['textPrimary','textSecondary','textMuted','accent']) {
        for (const bg of ['surface','bg','bgHeader']) check(fg,bg);
      }
      check('textOnAccent','accent');
      check('tabActive','tabBg');
      check('tabInactive','tabBg');
    });
  }
}

test('session errors are distinguishable and response bodies stay private',async t=>{
  t.mock.method(globalThis,'fetch',async()=>new Response('private diagnostic',{status:401}));
  for (const load of [api.getFounderSignals, api.getWatchlist, api.getDigest]) {
    await assert.rejects(load(),e=>e instanceof ApiError && e.status===401 && !e.message.includes('private'));
  }
});

test('no-content watchlist removal succeeds',async t=>{
  t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:204}));
  assert.equal(await api.removeFromWatchlist(1),undefined);
});

test('a valid empty search is not a network error',async t=>{
  t.mock.method(globalThis,'fetch',async()=>Response.json([]));
  assert.deepEqual(await api.discoverCompanies('example'),[]);
});

test('offline searches reject instead of returning an empty array',async t=>{
  t.mock.method(globalThis,'fetch',async()=>{throw new TypeError('offline')});
  await assert.rejects(api.discoverCompanies('example'),/offline/);
});
