import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import './docs.css';

export const DOC_CHAPTERS = [
  {
    slug: '',
    path: '/documentation',
    code: '00',
    title: 'Manual Overview',
    subtitle: 'Introduction to devOrbit',
  },
  {
    slug: 'starterGuide',
    path: '/documentation/starterGuide',
    code: '01',
    title: 'Starter Guide',
    subtitle: 'Projects, Kanban & Checklists',
  },
  {
    slug: 'bestPractices',
    path: '/documentation/bestPractices',
    code: '02',
    title: 'Best Practices',
    subtitle: 'Workflow, Sync & Feed Hygiene',
  },
  {
    slug: 'architecture',
    path: '/documentation/architecture',
    code: '03',
    title: 'Architecture',
    subtitle: 'Local-First, Themes & PWA',
  },
  {
    slug: 'shortcuts',
    path: '/documentation/shortcuts',
    code: '04',
    title: 'Shortcuts & CLI',
    subtitle: 'Keyboard Matrix & Export',
  },
];

export const DocsLayout = ({ currentPath, children }) => {
  const { isDark, toggleTheme } = useTheme();
  const currentIndex = DOC_CHAPTERS.findIndex((c) => c.path === currentPath);
  const prevChapter = currentIndex > 0 ? DOC_CHAPTERS[currentIndex - 1] : null;
  const nextChapter =
    currentIndex >= 0 && currentIndex < DOC_CHAPTERS.length - 1
      ? DOC_CHAPTERS[currentIndex + 1]
      : null;

  return (
    <div className="docs-manual-root" data-doc-theme={isDark ? 'dark' : 'light'}>
      {/* External Standalone Masthead */}
      <header className="docs-masthead">
        <div className="docs-masthead-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link
              to="/documentation"
              className="docs-mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                textDecoration: 'none',
                color: 'var(--doc-blue)',
                fontWeight: 700,
                fontSize: '14px',
                letterSpacing: '0.02em',
              }}
            >
              <BookOpen size={16} />
              <span>DEVORBIT // TECHNICAL MANUAL</span>
            </Link>
            <span
              className="docs-mono"
              style={{
                fontSize: '11px',
                padding: '2px 7px',
                border: '1px solid var(--doc-blue-border)',
                color: 'var(--doc-blue)',
                backgroundColor: 'var(--doc-blue-soft)',
              }}
            >
              REV 1.0
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              onClick={toggleTheme}
              className="docs-mono"
              aria-label={isDark ? 'Switch documentation to light mode' : 'Switch documentation to dark mode'}
              title={isDark ? 'Light Mode' : 'Dark Mode'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '12px',
                cursor: 'pointer',
                color: 'var(--doc-blue)',
                border: '1px solid var(--doc-blue-border)',
                padding: '5px 10px',
                backgroundColor: 'var(--doc-paper-elevated)',
              }}
            >
              {isDark ? <Sun size={13} /> : <Moon size={13} />}
              <span>{isDark ? 'LIGHT' : 'DARK'}</span>
            </button>

            <Link
              to="/"
              className="docs-mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '12px',
                textDecoration: 'none',
                color: 'var(--doc-blue)',
                border: '1px solid var(--doc-blue)',
                padding: '5px 12px',
                backgroundColor: 'var(--doc-paper-elevated)',
              }}
            >
              <ArrowLeft size={13} />
              <span>Open Workspace</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Two-Column Blueprint Shell */}
      <div className="docs-shell">
        <aside className="docs-rail" aria-label="Documentation chapters">
          <div
            className="docs-mono"
            style={{
              fontSize: '10.5px',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--doc-blue)',
              marginBottom: '12px',
              paddingLeft: '10px',
            }}
          >
            INDEX / CHAPTERS
          </div>
          <nav>
            {DOC_CHAPTERS.map((chapter) => (
              <NavLink
                key={chapter.path}
                to={chapter.path}
                end={chapter.path === '/documentation'}
                className={({ isActive }) => `docs-rail-link ${isActive ? 'active' : ''}`}
              >
                <span style={{ opacity: 0.7 }}>{chapter.code}</span>
                <span>{chapter.title}</span>
              </NavLink>
            ))}
          </nav>

          <div
            style={{
              marginTop: '32px',
              padding: '14px',
              border: '1px dashed var(--doc-blue-border)',
              backgroundColor: 'var(--doc-paper)',
            }}
          >
            <div
              className="docs-mono"
              style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--doc-blue)', marginBottom: 4 }}
            >
              FIELD NOTE
            </div>
            <p style={{ margin: 0, fontSize: '12.5px', lineHeight: 1.5, color: 'var(--doc-ink-muted)' }}>
              devOrbit stores all workspace data locally in your browser. Export JSON backups periodically from the top bar.
            </p>
          </div>
        </aside>

        <main className="docs-content-area">
          <article className="docs-article">
            {children}

            {/* Chapter Pagination */}
            <nav
              aria-label="Chapter pagination"
              style={{
                marginTop: '56px',
                paddingTop: '24px',
                borderTop: '1.5px solid var(--doc-blue)',
                display: 'flex',
                justifyContent: 'space-between',
                gap: '16px',
                flexWrap: 'wrap',
              }}
            >
              {prevChapter ? (
                <Link
                  to={prevChapter.path}
                  className="docs-mono"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    textDecoration: 'none',
                    color: 'var(--doc-blue)',
                    fontSize: '12.5px',
                    padding: '8px 14px',
                    border: '1px solid var(--doc-blue-border)',
                    backgroundColor: 'var(--doc-paper-elevated)',
                  }}
                >
                  <ArrowLeft size={14} />
                  <span>
                    {prevChapter.code} · {prevChapter.title}
                  </span>
                </Link>
              ) : (
                <span />
              )}

              {nextChapter && (
                <Link
                  to={nextChapter.path}
                  className="docs-mono"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    textDecoration: 'none',
                    color: 'var(--doc-blue)',
                    fontSize: '12.5px',
                    padding: '8px 14px',
                    border: '1px solid var(--doc-blue)',
                    backgroundColor: 'var(--doc-blue-soft)',
                  }}
                >
                  <span>
                    {nextChapter.code} · {nextChapter.title}
                  </span>
                  <ArrowRight size={14} />
                </Link>
              )}
            </nav>
          </article>
        </main>
      </div>
    </div>
  );
};
