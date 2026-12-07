import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PROJECTS,
  createProjectItem,
  filterProjects,
  formatDisplayUrl,
  formatIndexNumber,
  generateStandaloneHtml,
  normalizeAndValidateUrl,
  validateProjectInput,
} from './projects';

test('default projects include all three requested platforms', () => {
  assert.equal(DEFAULT_PROJECTS.length, 3);
  const purposes = DEFAULT_PROJECTS.map((p) => p.purpose.toLowerCase());
  assert.ok(purposes.some((p) => p.includes('innovation through public contribution')));
  assert.ok(purposes.some((p) => p.includes('identifying people for different purposes')));
  assert.ok(purposes.some((p) => p.includes('platform for learning')));
});

test('normalizeAndValidateUrl handles valid domains and blocks unsafe schemes', () => {
  const withDomain = normalizeAndValidateUrl('example.org/learn');
  assert.equal(withDomain.valid, true);
  assert.equal(withDomain.normalized, 'https://example.org/learn');

  const withHttps = normalizeAndValidateUrl('https://civic.org');
  assert.equal(withHttps.valid, true);
  assert.equal(withHttps.normalized, 'https://civic.org/');

  const jsScheme = normalizeAndValidateUrl('javascript:alert(1)');
  assert.equal(jsScheme.valid, false);
  assert.ok(jsScheme.error);

  const empty = normalizeAndValidateUrl('   ');
  assert.equal(empty.valid, false);
});

test('validateProjectInput rejects empty required fields without silent bypass', () => {
  const result = validateProjectInput({
    title: '  ',
    purpose: '',
    category: 'Innovation',
    description: '',
    url: '',
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.title);
  assert.ok(result.errors.purpose);
  assert.ok(result.errors.url);
  assert.ok(result.errors.description);
});

test('filterProjects filters by category and case-insensitive search query', () => {
  const learningOnly = filterProjects(DEFAULT_PROJECTS, 'Learning', '');
  assert.equal(learningOnly.length, 1);
  assert.equal(learningOnly[0].id, 'learning-platform');

  const byPurpose = filterProjects(DEFAULT_PROJECTS, 'All', 'PUBLIC CONTRIBUTION');
  assert.equal(byPurpose.length, 1);
  assert.equal(byPurpose[0].id, 'public-innovation');

  const noMatch = filterProjects(DEFAULT_PROJECTS, 'All', 'nonexistent-keyword');
  assert.equal(noMatch.length, 0);
});

test('formatIndexNumber and formatDisplayUrl produce clean display values', () => {
  assert.equal(formatIndexNumber(0), '01');
  assert.equal(formatIndexNumber(9), '10');
  assert.equal(formatDisplayUrl('https://people.example.org/directory/'), 'people.example.org/directory/');
  assert.equal(formatDisplayUrl('https://people.example.org/'), 'people.example.org');
});

test('generateStandaloneHtml escapes special characters and includes all projects', () => {
  const custom = createProjectItem(
    {
      title: 'Civic <Lab> & Hub',
      purpose: 'Testing "quotes"',
      category: 'Other',
      description: 'Safe output check',
      url: 'https://lab.example.org',
    },
    'https://lab.example.org/'
  );
  const html = generateStandaloneHtml([...DEFAULT_PROJECTS, custom]);
  assert.ok(html.includes('<!doctype html>'));
  assert.ok(html.includes('Open Commons'));
  assert.ok(html.includes('People Atlas'));
  assert.ok(html.includes('Meridian Learn'));
  assert.ok(html.includes('Civic &lt;Lab&gt; &amp; Hub'));
  assert.ok(!html.includes('Civic <Lab>'));
});
