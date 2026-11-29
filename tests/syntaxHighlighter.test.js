import { describe, it } from 'node:test';
import assert from 'node:assert';
import { highlightCode, escapeHtml, getLanguageDisplayName } from '../src/utils/syntaxHighlighter.js';

describe('VS Code Syntax Highlighting & Tokenizer Logic', () => {
  it('correctly maps language aliases to display names', () => {
    assert.strictEqual(getLanguageDisplayName('js'), 'JavaScript');
    assert.strictEqual(getLanguageDisplayName('ts'), 'TypeScript');
    assert.strictEqual(getLanguageDisplayName('py'), 'Python');
    assert.strictEqual(getLanguageDisplayName('html'), 'HTML');
    assert.strictEqual(getLanguageDisplayName('css'), 'CSS');
    assert.strictEqual(getLanguageDisplayName('json'), 'JSON');
    assert.strictEqual(getLanguageDisplayName('bash'), 'Bash');
  });

  it('escapes HTML tags to prevent XSS in code blocks', () => {
    const raw = '<script>alert("xss")</script>';
    const escaped = escapeHtml(raw);
    assert.ok(!escaped.includes('<script>'));
    assert.ok(escaped.includes('&lt;script&gt;'));
  });

  it('tokenizes JavaScript keywords, strings, numbers, and comments', () => {
    const code = 'const count = 42; // initialize counter\nif (count > 0) return true;';
    const html = highlightCode(code, 'javascript');

    assert.ok(html.includes('tok-storage'), 'must identify storage keyword const');
    assert.ok(html.includes('tok-number'), 'must identify number 42');
    assert.ok(html.includes('tok-comment'), 'must identify single-line comment');
    assert.ok(html.includes('tok-keyword'), 'must identify control keyword if / return');
    assert.ok(html.includes('tok-constant'), 'must identify constant true');
  });

  it('generates line numbers in the gutter', () => {
    const code = 'line 1\nline 2\nline 3';
    const html = highlightCode(code, 'text', { showLineNumbers: true });

    assert.ok(html.includes('<span class="code-line-num">1</span>'));
    assert.ok(html.includes('<span class="code-line-num">2</span>'));
    assert.ok(html.includes('<span class="code-line-num">3</span>'));
  });

  it('handles JSON with key attributes and values', () => {
    const json = '{\n  "version": "2.0.0",\n  "enabled": true\n}';
    const html = highlightCode(json, 'json');

    assert.ok(html.includes('tok-variable'), 'keys formatted with variable/property color');
    assert.ok(html.includes('tok-string'), 'string value formatted');
    assert.ok(html.includes('tok-constant'), 'boolean formatted');
  });

  it('handles Python functions, types, and comments', () => {
    const py = 'def calculate_orbit(radius):\n    # compute trajectory\n    return Orbit(radius * 3.14)';
    const html = highlightCode(py, 'python');

    assert.ok(html.includes('tok-storage'), 'def is storage');
    assert.ok(html.includes('tok-function'), 'calculate_orbit is function');
    assert.ok(html.includes('tok-comment'), '# is comment');
    assert.ok(html.includes('tok-type'), 'Orbit is type');
  });
});
