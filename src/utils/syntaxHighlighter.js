/**
 * Lightweight, zero-dependency VS Code-style syntax colorizer and tokenizer.
 * Tokenizes keywords, strings, comments, numbers, types, functions, constants,
 * and operators while ensuring complete XSS escaping.
 */

export function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const LANG_DISPLAY_MAP = {
  js: 'JavaScript',
  javascript: 'JavaScript',
  jsx: 'React JSX',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  tsx: 'React TSX',
  py: 'Python',
  python: 'Python',
  html: 'HTML',
  xml: 'XML',
  svg: 'SVG',
  css: 'CSS',
  scss: 'SCSS',
  json: 'JSON',
  sh: 'Bash',
  bash: 'Bash',
  zsh: 'Zsh',
  shell: 'Shell',
  sql: 'SQL',
  md: 'Markdown',
  markdown: 'Markdown',
  yml: 'YAML',
  yaml: 'YAML',
  text: 'Text',
};

export function getLanguageDisplayName(lang = '') {
  if (!lang) return 'Code';
  const clean = lang.trim().toLowerCase();
  return LANG_DISPLAY_MAP[clean] || clean.toUpperCase();
}

const CONTROL_KEYWORDS = new Set([
  'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue',
  'return', 'import', 'from', 'export', 'default', 'try', 'catch', 'finally',
  'throw', 'yield', 'await', 'async', 'with', 'pass', 'raise', 'except',
  'select', 'where', 'insert', 'update', 'delete', 'create', 'table', 'alter',
  'drop', 'order', 'group', 'by', 'having', 'join', 'left', 'right', 'inner',
  'limit', 'offset', 'and', 'or', 'not', 'as',
]);

const STORAGE_KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'class', 'interface', 'type', 'enum',
  'extends', 'implements', 'def', 'lambda', 'public', 'private', 'protected',
  'static', 'readonly', 'new', 'typeof', 'instanceof', 'void', 'delete',
  'in', 'of',
]);

const CONSTANTS = new Set([
  'true', 'false', 'null', 'undefined', 'NaN', 'Infinity',
  'True', 'False', 'None', 'self', 'this', 'super',
]);

/**
 * Tokenizes a single line of code based on language syntax rules.
 */
function tokenizeLine(line, lang = 'text') {
  const l = (lang || '').toLowerCase();

  // JSON tokenization
  if (l === 'json') {
    return line.replace(
      /("(?:\\.|[^"\\])*")(\s*:)?|(\b-?\d+(?:\.\d+)?\b)|(\b(?:true|false|null)\b)/g,
      (match, str, colon, num, bool) => {
        if (str) {
          if (colon) {
            return `<span class="tok-variable">${escapeHtml(str)}</span>${escapeHtml(colon)}`;
          }
          return `<span class="tok-string">${escapeHtml(str)}</span>`;
        }
        if (num) return `<span class="tok-number">${escapeHtml(num)}</span>`;
        if (bool) return `<span class="tok-constant">${escapeHtml(bool)}</span>`;
        return escapeHtml(match);
      }
    );
  }

  // HTML / XML tokenization
  if (l === 'html' || l === 'xml' || l === 'svg') {
    return line.replace(
      /(<!--[\s\S]*?-->)|(<\/?[a-zA-Z0-9:-]+)|([a-zA-Z:-]+)(?=\s*=)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g,
      (match, comment, tag, attr, str) => {
        if (comment) return `<span class="tok-comment">${escapeHtml(comment)}</span>`;
        if (tag) return `<span class="tok-tag">${escapeHtml(tag)}</span>`;
        if (attr) return `<span class="tok-attr">${escapeHtml(attr)}</span>`;
        if (str) return `<span class="tok-string">${escapeHtml(str)}</span>`;
        return escapeHtml(match);
      }
    );
  }

  // CSS / SCSS tokenization
  if (l === 'css' || l === 'scss') {
    return line.replace(
      /(\/\*[\s\S]*?\*\/|\/\/.*$)|([a-zA-Z-]+)(?=\s*:)|(:\s*[^;{}]+)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|s|ms)?\b)|([.#][a-zA-Z0-9_-]+)/g,
      (match, comment, prop, val, str, num, selector) => {
        if (comment) return `<span class="tok-comment">${escapeHtml(comment)}</span>`;
        if (prop) return `<span class="tok-keyword">${escapeHtml(prop)}</span>`;
        if (str) return `<span class="tok-string">${escapeHtml(str)}</span>`;
        if (num) return `<span class="tok-number">${escapeHtml(num)}</span>`;
        if (selector) return `<span class="tok-type">${escapeHtml(selector)}</span>`;
        return escapeHtml(match);
      }
    );
  }

  // General programming languages (JS, TS, Python, Bash, SQL, etc.)
  // Token matchers:
  // 1: Comments (//, /* */, #, --)
  // 2: Strings ("...", '...', `...`)
  // 3: Numbers (\d+)
  // 4: Function calls (func(...) )
  // 5: Types / Classes (PascalCase)
  // 6: Identifiers / Keywords
  const tokenRegex = /(\/\/.*$|\/\*[\s\S]*?\*\/|#.*$|--.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|(\b[a-zA-Z_$][a-zA-Z0-9_$]*(?=\s*\())|(\b[A-Z][a-zA-Z0-9_$]*\b)|(\b[a-zA-Z_$][a-zA-Z0-9_$]*\b)/g;

  let result = '';
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(line)) !== null) {
    // Escape plain text preceding this token
    if (match.index > lastIndex) {
      result += escapeHtml(line.slice(lastIndex, match.index));
    }

    const [fullMatch, comment, string, number, funcCall, typeIdentifier, word] = match;

    if (comment) {
      result += `<span class="tok-comment">${escapeHtml(comment)}</span>`;
    } else if (string) {
      result += `<span class="tok-string">${escapeHtml(string)}</span>`;
    } else if (number) {
      result += `<span class="tok-number">${escapeHtml(number)}</span>`;
    } else if (funcCall) {
      const lower = funcCall.toLowerCase();
      if (CONTROL_KEYWORDS.has(lower)) {
        result += `<span class="tok-keyword">${escapeHtml(funcCall)}</span>`;
      } else if (STORAGE_KEYWORDS.has(lower)) {
        result += `<span class="tok-storage">${escapeHtml(funcCall)}</span>`;
      } else if (/^[A-Z]/.test(funcCall)) {
        result += `<span class="tok-type">${escapeHtml(funcCall)}</span>`;
      } else {
        result += `<span class="tok-function">${escapeHtml(funcCall)}</span>`;
      }
    } else if (typeIdentifier) {
      const lower = typeIdentifier.toLowerCase();
      if (CONSTANTS.has(typeIdentifier) || CONSTANTS.has(lower)) {
        result += `<span class="tok-constant">${escapeHtml(typeIdentifier)}</span>`;
      } else if (CONTROL_KEYWORDS.has(lower)) {
        result += `<span class="tok-keyword">${escapeHtml(typeIdentifier)}</span>`;
      } else {
        result += `<span class="tok-type">${escapeHtml(typeIdentifier)}</span>`;
      }
    } else if (word) {
      const lower = word.toLowerCase();
      if (CONTROL_KEYWORDS.has(lower)) {
        result += `<span class="tok-keyword">${escapeHtml(word)}</span>`;
      } else if (STORAGE_KEYWORDS.has(lower)) {
        result += `<span class="tok-storage">${escapeHtml(word)}</span>`;
      } else if (CONSTANTS.has(word) || CONSTANTS.has(lower)) {
        result += `<span class="tok-constant">${escapeHtml(word)}</span>`;
      } else {
        result += `<span class="tok-variable">${escapeHtml(word)}</span>`;
      }
    } else {
      result += escapeHtml(fullMatch);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < line.length) {
    result += escapeHtml(line.slice(lastIndex));
  }

  return result;
}

/**
 * Highlights a block of code, generating line numbers and color-coded spans.
 */
export function highlightCode(code = '', lang = 'text', options = {}) {
  const { showLineNumbers = true } = options;
  if (!code && code !== '') return '';

  const lines = code.split(/\r?\n/);

  return lines
    .map((line, idx) => {
      const lineNum = idx + 1;
      const highlighted = tokenizeLine(line, lang);
      if (showLineNumbers) {
        return `<div class="code-line"><span class="code-line-num">${lineNum}</span><span class="code-line-content">${highlighted || '&nbsp;'}</span></div>`;
      }
      return `<div class="code-line"><span class="code-line-content">${highlighted || '&nbsp;'}</span></div>`;
    })
    .join('');
}
