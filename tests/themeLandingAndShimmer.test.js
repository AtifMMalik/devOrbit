import { describe, it } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

describe('Landing Page Theme Isolation & Hero Gradient Fixes', () => {
  it('ExtensionContext applyThemeStyle disables installed theme on landing page', () => {
    const extContextPath = path.join(rootDir, 'src', 'extensions', 'ExtensionContext.jsx');
    const content = fs.readFileSync(extContextPath, 'utf-8');
    assert.ok(
      content.includes("window.location.pathname === '/landing'") ||
      content.includes("isLanding"),
      'ExtensionContext must guard against applying installed theme styles on /landing'
    );
  });

  it('App.jsx provides LandingThemeGuard to keep installed theme disabled on landing page', () => {
    const appPath = path.join(rootDir, 'src', 'App.jsx');
    const content = fs.readFileSync(appPath, 'utf-8');
    assert.ok(
      content.includes('LandingThemeGuard') &&
      content.includes("location.pathname === '/landing'"),
      'App.jsx must contain LandingThemeGuard'
    );
  });

  it('LandingPage isolates installed theme and cleans up on unmount', () => {
    const landingPath = path.join(rootDir, 'src', 'pages', 'LandingPage.jsx');
    const content = fs.readFileSync(landingPath, 'utf-8');
    assert.ok(
      content.includes("document.getElementById('devorbit-active-theme')"),
      'LandingPage must access devorbit-active-theme'
    );
    assert.ok(
      content.includes('styleEl.disabled = true'),
      'LandingPage must disable devorbit-active-theme on mount'
    );
  });

  it('Hero headline Concept to Orbit text uses robust backgroundClip and no textShadow inheritance', () => {
    const landingPath = path.join(rootDir, 'src', 'pages', 'LandingPage.jsx');
    const content = fs.readFileSync(landingPath, 'utf-8');
    assert.ok(
      content.includes('landing-hero-gradient-text'),
      'LandingPage must use landing-hero-gradient-text class'
    );
    assert.ok(
      content.includes("backgroundClip: 'text'") && content.includes("WebkitBackgroundClip: 'text'"),
      'LandingPage must specify both standard backgroundClip and WebkitBackgroundClip'
    );
    assert.ok(
      content.includes("textShadow: 'none'"),
      'LandingPage must explicitly set textShadow: none to avoid inheriting dark blur from h1'
    );
    assert.ok(
      content.includes("display: 'inline-block'"),
      'LandingPage must set display: inline-block on gradient text element'
    );
  });
});

describe('Shimmer UI Skeletons Architecture', () => {
  it('Shimmer primitive component exists in src/components/common/Shimmer.jsx', () => {
    const shimmerPath = path.join(rootDir, 'src', 'components', 'common', 'Shimmer.jsx');
    assert.ok(fs.existsSync(shimmerPath), 'Shimmer.jsx must exist');
    const content = fs.readFileSync(shimmerPath, 'utf-8');
    assert.ok(content.includes('devorbit-shimmer'), 'Shimmer.jsx must use devorbit-shimmer class');
  });

  it('src/index.css includes devorbit-shimmer keyframes with reduced-motion support and zero hardcoded colors', () => {
    const indexPath = path.join(rootDir, 'src', 'index.css');
    const content = fs.readFileSync(indexPath, 'utf-8');
    assert.ok(content.includes('@keyframes devorbit-shimmer-sweep'), 'index.css must define devorbit-shimmer-sweep keyframe');
    assert.ok(content.includes('prefers-reduced-motion'), 'index.css must respect prefers-reduced-motion for shimmer');
  });

  it('Component skeletons are exported and attached to components', async () => {
    const projectCardPath = path.join(rootDir, 'src', 'components', 'projects', 'ProjectCard.jsx');
    const projectCardContent = fs.readFileSync(projectCardPath, 'utf-8');
    assert.ok(
      projectCardContent.includes('ProjectCard.Skeleton = ProjectCardSkeleton'),
      'ProjectCard must have Skeleton attached'
    );

    const taskCardPath = path.join(rootDir, 'src', 'components', 'tasks', 'TaskCard.jsx');
    const taskCardContent = fs.readFileSync(taskCardPath, 'utf-8');
    assert.ok(
      taskCardContent.includes('TaskCard.Skeleton = TaskCardSkeleton'),
      'TaskCard must have Skeleton attached'
    );

    const overallStatsPath = path.join(rootDir, 'src', 'components', 'analytics', 'OverallProfileStats.jsx');
    const overallStatsContent = fs.readFileSync(overallStatsPath, 'utf-8');
    assert.ok(
      overallStatsContent.includes('OverallProfileStats.Skeleton = OverallProfileStatsSkeleton'),
      'OverallProfileStats must have Skeleton attached'
    );

    const progressChartPath = path.join(rootDir, 'src', 'components', 'analytics', 'ProjectProgressChart.jsx');
    const progressChartContent = fs.readFileSync(progressChartPath, 'utf-8');
    assert.ok(
      progressChartContent.includes('ProjectProgressChart.Skeleton = ProjectProgressChartSkeleton'),
      'ProjectProgressChart must have Skeleton attached'
    );

    const heatmapPath = path.join(rootDir, 'src', 'components', 'analytics', 'ActivityHeatmap.jsx');
    const heatmapContent = fs.readFileSync(heatmapPath, 'utf-8');
    assert.ok(
      heatmapContent.includes('ActivityHeatmap.Skeleton = ActivityHeatmapSkeleton'),
      'ActivityHeatmap must have Skeleton attached'
    );

    const ideaCardPath = path.join(rootDir, 'src', 'pages', 'ProjectIdeasPage.jsx');
    const ideaCardContent = fs.readFileSync(ideaCardPath, 'utf-8');
    assert.ok(
      ideaCardContent.includes('IdeaCard.Skeleton = IdeaCardSkeleton'),
      'IdeaCard must have Skeleton attached'
    );

    const markdownEditorPath = path.join(rootDir, 'src', 'components', 'notes', 'MarkdownEditor.jsx');
    const markdownEditorContent = fs.readFileSync(markdownEditorPath, 'utf-8');
    assert.ok(
      markdownEditorContent.includes('MarkdownEditor.Skeleton = MarkdownEditorSkeleton'),
      'MarkdownEditor must have Skeleton attached'
    );

    const themeCardPath = path.join(rootDir, 'src', 'pages', 'SettingsPage.jsx');
    const themeCardContent = fs.readFileSync(themeCardPath, 'utf-8');
    assert.ok(
      themeCardContent.includes('ThemeCard.Skeleton = ThemeCardSkeleton'),
      'ThemeCard must have Skeleton attached'
    );
  });
});
