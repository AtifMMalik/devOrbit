import { describe, it } from 'node:test';
import assert from 'node:assert';
import { exportTasksToMarkdown, parseMarkdownToTasks } from '../src/utils/markdownParser.js';

describe('Markdown Task Parser & Exporter', () => {
  it('exports tasks to formatted markdown with categories', () => {
    const tasks = [
      {
        id: 't1',
        title: 'Build search functionality',
        status: 'current',
        priority: 'high',
        tags: ['search', 'ux'],
        description: 'Implement cmd+f shortcut and highlight matching keywords.',
        subtasks: [
          { text: 'Add search modal', completed: true },
          { text: 'Add highlight span', completed: false },
        ],
      },
      {
        id: 't2',
        title: 'Setup automated tests',
        status: 'done',
        priority: 'medium',
        tags: ['testing'],
      },
    ];

    const md = exportTasksToMarkdown(tasks, 'Test Project');
    assert.ok(md.includes('# Tasks — Test Project'));
    assert.ok(md.includes('## Current'));
    assert.ok(md.includes('**Build search functionality**'));
    assert.ok(md.includes('[!HIGH]'));
    assert.ok(md.includes('#search'));
    assert.ok(md.includes('## Done'));
    assert.ok(md.includes('[x] **Setup automated tests**'));
  });

  it('parses markdown back into task objects with subtasks and descriptions', () => {
    const md = `
# Tasks
## Current
- [ ] **Configure Vitest & Tests** [!URGENT] #testing #ci
  > Run test suite on GitHub Actions
  - [x] Create test files
  - [ ] Configure CI workflow
## Later
- [ ] **Docker containerization** #devops
    `;

    const parsed = parseMarkdownToTasks(md, 'proj_alpha');
    assert.strictEqual(parsed.length, 2);

    const task1 = parsed[0];
    assert.strictEqual(task1.title, 'Configure Vitest & Tests');
    assert.strictEqual(task1.status, 'current');
    assert.strictEqual(task1.priority, 'urgent');
    assert.ok(task1.tags.includes('testing'));
    assert.ok(task1.tags.includes('ci'));
    assert.strictEqual(task1.description, 'Run test suite on GitHub Actions');
    assert.strictEqual(task1.subtasks.length, 2);
    assert.strictEqual(task1.subtasks[0].completed, true);
    assert.strictEqual(task1.subtasks[1].completed, false);

    const task2 = parsed[1];
    assert.strictEqual(task2.title, 'Docker containerization');
    assert.strictEqual(task2.status, 'later');
  });

  it('auto-detects plain http, https, and www URLs and converts them to clickable links', () => {
    const rawContent = 'Check out https://github.com/facebook/react and http://localhost:5173 or www.google.com for info, and see https://vite.dev.';
    const autolinkRegex = /(?![^<]*>)\b((?:https?:\/\/|www\.)[^\s<>'"]+)/gi;
    const result = rawContent.replace(autolinkRegex, (match) => {
      let url = match;
      let trailing = '';
      const punctMatch = url.match(/[.,;:!?)\]]+$/);
      if (punctMatch) {
        trailing = punctMatch[0];
        url = url.slice(0, -trailing.length);
      }
      const href = url.toLowerCase().startsWith('www.') ? `https://${url}` : url;
      return `<a href="${href}" target="_blank" rel="noopener noreferrer" class="md-link md-autolink">${url}</a>${trailing}`;
    });

    assert.ok(result.includes('<a href="https://github.com/facebook/react" target="_blank" rel="noopener noreferrer" class="md-link md-autolink">https://github.com/facebook/react</a>'));
    assert.ok(result.includes('<a href="http://localhost:5173" target="_blank" rel="noopener noreferrer" class="md-link md-autolink">http://localhost:5173</a>'));
    assert.ok(result.includes('<a href="https://www.google.com" target="_blank" rel="noopener noreferrer" class="md-link md-autolink">www.google.com</a>'));
    assert.ok(result.includes('<a href="https://vite.dev" target="_blank" rel="noopener noreferrer" class="md-link md-autolink">https://vite.dev</a>.'));
  });

  it('does not re-wrap existing markdown links or image tags in autolink pass', () => {
    const html = '<a href="https://example.com" target="_blank" class="md-link">Custom Label</a> and <img src="https://img.com/cat.png" alt="cat" />';
    const autolinkRegex = /(?![^<]*>)\b((?:https?:\/\/|www\.)[^\s<>'"]+)/gi;
    const result = html.replace(autolinkRegex, () => 'WRONG');
    assert.strictEqual(result, html);
  });
});

