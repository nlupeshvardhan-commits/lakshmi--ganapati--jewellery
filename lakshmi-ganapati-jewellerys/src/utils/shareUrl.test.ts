import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildShareStoreWhatsAppUrl,
  DEFAULT_PUBLIC_SHARE_URL,
  resolvePublicStoreUrl,
} from './shareUrl';

test('resolvePublicStoreUrl maps localhost and empty origins to public shared URL', () => {
  assert.equal(resolvePublicStoreUrl(''), DEFAULT_PUBLIC_SHARE_URL);
  assert.equal(resolvePublicStoreUrl('http://localhost:3000'), DEFAULT_PUBLIC_SHARE_URL);
  assert.equal(resolvePublicStoreUrl('http://127.0.0.1:3000'), DEFAULT_PUBLIC_SHARE_URL);
});

test('resolvePublicStoreUrl maps ais-dev URL to ais-pre public share URL and preserves custom origins', () => {
  assert.equal(
    resolvePublicStoreUrl('https://ais-dev-h6okvbhspfcogjx477xjmq-468672249733.asia-east1.run.app'),
    DEFAULT_PUBLIC_SHARE_URL,
  );
  assert.equal(
    resolvePublicStoreUrl('https://lakshmiganapatijewellery.in/'),
    'https://lakshmiganapatijewellery.in',
  );
});

test('buildShareStoreWhatsAppUrl encodes store URL cleanly for sharing', () => {
  const url = buildShareStoreWhatsAppUrl(DEFAULT_PUBLIC_SHARE_URL);
  assert.ok(url.startsWith('https://wa.me/?text='));
  assert.ok(decodeURIComponent(url).includes(DEFAULT_PUBLIC_SHARE_URL));
  assert.ok(decodeURIComponent(url).includes('Lakshmi Ganapati Jewellery'));
});
