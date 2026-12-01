import fs from 'fs';
import path from 'path';


const dashboardSource = fs.readFileSync(
  path.join(__dirname, '..', 'components', 'AdminDashboard.jsx'),
  'utf8'
);


test('quick actions use the current operational labels', () => {
  [
    'Run Hybrid Import',
    'Send Daily Brief',
    'Post to Twitter',
    'Remove Duplicates',
    'Archive Legacy Content',
    'Remove Product Articles',
    'Run RSS Sync',
  ].forEach(label => expect(dashboardSource).toContain(`<span>${label}</span>`));

  [
    '<span>Generate</span>',
    '<span>Daily Brief</span>',
    '<span>Cleanup</span>',
    '<span>No Products</span>',
    '<span>Sync RSS</span>',
  ].forEach(label => expect(dashboardSource).not.toContain(label));
});


test('management areas use clear labels and a wrapping mobile-safe grid', () => {
  ['Overview', 'Editorial', 'Newsletter', 'Commercial', 'Analytics', 'Advanced Tools'].forEach(
    label => expect(dashboardSource).toContain(`label: '${label}'`)
  );

  ['Subs', 'FB', 'Digest', 'Stats', 'Affil'].forEach(
    label => expect(dashboardSource).not.toContain(`<span>${label}</span>`)
  );

  expect(dashboardSource).toContain(
    'grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2'
  );
  expect(dashboardSource).toContain('min-h-12 h-auto justify-start');
  expect(dashboardSource).toContain('text-left whitespace-normal');
});


test('import panel describes filtering and outcomes without quota promises', () => {
  [
    'Run News Import',
    'Check current RSS and research sources for suitable Cheshire Today stories.',
    'Prioritises Cheshire local reporting',
    'Includes business, finance and AI &amp; Tech coverage',
    'Applies duplicate, image, locality and quality checks',
    'Strong articles may publish; others are sent to Manual Review',
    'Results depend on current source availability',
  ].forEach(copy => expect(dashboardSource).toContain(copy));

  expect(dashboardSource).not.toMatch(/~8 Cheshire|~12 UK|Sports is capped|≤3/);
});


test('maintenance and editorial sections use accurate reader-facing copy', () => {
  expect(dashboardSource).toContain('Archive All &amp; Run Fresh Import');
  expect(dashboardSource).toContain(
    'This is a broad maintenance action. Existing articles remain available in the archive.'
  );
  expect(dashboardSource).toContain('Recalculate Article Locations');
  expect(dashboardSource).toContain('Recalculate Locations');
  expect(dashboardSource).toContain(
    'articles withheld from public publication pending editorial review'
  );
  expect(dashboardSource).toContain('Create OpenAI Draft');
  expect(dashboardSource).toContain('<CardTitle>Article Archive</CardTitle>');
});


test('quick action layout wraps labels without reducing touch height', () => {
  expect(dashboardSource).toContain(
    "const QUICK_ACTION_BUTTON_LAYOUT = 'min-h-12 h-auto px-2 py-2"
  );
  expect(dashboardSource).toContain('leading-tight whitespace-normal');
  expect(
    dashboardSource.split('${QUICK_ACTION_BUTTON_LAYOUT}').length - 1
  ).toBe(8);
});


test('reviewed handlers and endpoint paths remain unchanged', () => {
  [
    'onClick={handleGenerateArticles}',
    'onClick={handleSendDigest}',
    'onClick={handlePostToTwitter}',
    'onClick={handleCleanupDuplicates}',
    'onClick={handleFixMismatchedContent}',
    'onClick={handleRemoveProductArticles}',
    'onClick={handleSyncRSS}',
    'onClick={handleImportNews}',
    'onClick={handleClearAndRefresh}',
    'onClick={handleBackfillLocations}',
  ].forEach(handler => expect(dashboardSource).toContain(handler));

  [
    '/api/generate-articles',
    '/api/send-digest',
    '/api/twitter/trigger-scheduled',
    '/api/admin/remove-duplicates',
    '/api/fix-mismatched-content',
    '/api/remove-product-articles',
    '/api/sync-rss-now',
    '/api/import-hybrid-news',
    '/api/admin/clear-and-refresh',
    '/api/admin/backfill-locations',
  ].forEach(endpoint => expect(dashboardSource).toContain(endpoint));
});


test('legacy Facebook publishing controls are contained behind the Articles workflow', () => {
  expect(dashboardSource).toContain('editorial-social-publishing-guidance');
  expect(dashboardSource).toContain('Use Social Publishing on an article');
  expect(dashboardSource).not.toContain("activeTab === 'facebook'");
  expect(dashboardSource).not.toContain('data-testid="tab-facebook"');
  expect(dashboardSource).not.toContain('/api/facebook/post-single');
  expect(dashboardSource).not.toContain('/api/facebook/trigger-scheduled');
  expect(dashboardSource).not.toContain('AI-prioritized');
});


test('source descriptions omit stale policy claims', () => {
  expect(dashboardSource).not.toContain('Manchester Evening News');
  expect(dashboardSource).not.toContain('Email Strategy (January 2026)');
  expect(dashboardSource).toContain('Filtered Cheshire town and council searches');
  expect(dashboardSource).toContain('Guardian money and finance coverage');
});
