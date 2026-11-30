import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Rocket,
  Sparkles,
  Kanban,
  FileCode2,
  Share2,
  ShieldCheck,
  ArrowRight,
  Terminal,
  Layers,
  Compass,
  CheckCircle2,
  FolderPlus,
  Sun,
  Moon,
  Video,
  BookOpen,
} from 'lucide-react';
import { DevOrbitLogo } from '../components/common/DevOrbitLogo';
import { Button } from '../components/common/Button';
import { ScrollReveal } from '../components/common/ScrollReveal';
import { ProjectOrbitHero3D } from '../components/landing/ProjectOrbitHero3D';
import { useWorkspace } from '../context/WorkspaceContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

export const LandingPage = () => {
  const navigate = useNavigate();
  const { createProject, createTask, setActiveProjectId, projects } = useWorkspace();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const { toastSuccess } = useToast();

  const [activeFeatureTab, setActiveFeatureTab] = useState('kanban');

  // Ensure installed themes do not affect the landing page; it stays default
  useEffect(() => {
    const styleEl = document.getElementById('devorbit-active-theme');
    if (styleEl) {
      styleEl.disabled = true;
    }
    return () => {
      const el = document.getElementById('devorbit-active-theme');
      if (el) {
        el.disabled = false;
      }
    };
  }, []);

  const handleLaunchSample = () => {
    // If projects already exist, just navigate to workspace
    if (projects.length > 0) {
      setActiveProjectId(projects[0].id);
      navigate(`/project/${projects[0].id}/tasks`);
      return;
    }

    // Seed a comprehensive sample project
    const sample = createProject({
      name: 'devOrbit Core Platform',
      description: 'Engineering platform architecture, reactive Kanban board, and developer documentation workspace.',
      author: 'devOrbit Engineering',
      liveUrl: 'https://devorbit.app',
      githubUrl: 'https://github.com/atifmalik/devOrbit',
      color: '#0084ff',
      todos: [
        { id: 'todo_landing_1', text: 'Review project architecture contracts and schema models', completed: true },
        { id: 'todo_landing_2', text: 'Explore keyboard shortcuts (⌘F search, ⌘N new task, ⌘T sidebar)', completed: false },
      ],
      testing: [
        { id: 'test_landing_1', text: 'Verify zero CLS task selection on Kanban board', completed: true },
        { id: 'test_landing_2', text: 'Test YouTube & arXiv bookmarking in Project Feed', completed: true },
      ],
    });

    createTask({
      projectId: sample.id,
      title: 'Audit responsive performance & Core Web Vitals',
      description: 'Run lighthouse audit and ensure Largest Contentful Paint (LCP) remains under 1.2s across mobile devices.',
      taskPrompt: 'Analyze bundle size using vite-bundle-visualizer and optimize unused icon imports.',
      status: 'current',
      priority: 'high',
      subtasks: [
        { id: 'sub_l1', text: 'Audit network waterfalls', completed: true },
        { id: 'sub_l2', text: 'Verify code-splitting chunks', completed: false },
      ],
    });

    createTask({
      projectId: sample.id,
      title: 'Critical hotfix for session token invalidation',
      description: 'Ensure token expiration triggers graceful redirect without UI stutter.',
      status: 'current',
      priority: 'urgent',
      isHotfix: true,
      subtasks: [
        { id: 'sub_l3', text: 'Write regression test for refresh flow', completed: false },
      ],
    });

    createTask({
      projectId: sample.id,
      title: 'Optimize client caching and asset delivery strategy',
      description: 'Fine-tune production asset chunks and caching lifecycle for instant page loads.',
      status: 'done',
      priority: 'high',
      completionNote: 'Asset caching fully configured with clean chunking and fast load times.',
      subtasks: [
        { id: 'sub_l4', text: 'Manifest configuration', completed: true },
        { id: 'sub_l5', text: 'Cache invalidation test', completed: true },
      ],
    });

    setActiveProjectId(sample.id);
    toastSuccess('Sample project created! Welcome to devOrbit.');
    navigate(`/project/${sample.id}/tasks`);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-app)',
        color: 'var(--text-primary)',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: 'var(--font-sans)',
        overflowX: 'hidden',
      }}
    >
      {/* Top Navigation Bar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 24px',
          backgroundColor: isDark ? 'rgba(2, 4, 9, 0.85)' : 'rgba(255, 255, 255, 0.88)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(226, 232, 240, 0.85)',
          transition: 'background-color 0.25s ease, border-color 0.25s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <div onClick={() => navigate('/')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <DevOrbitLogo variant="horizontal" height={32} />
          </div>

          <nav style={{ display: 'none', md: 'flex', gap: '20px', alignItems: 'center' }} className="landing-nav-links">
            <a
              href="#features"
              style={{
                fontSize: '13px',
                color: isDark ? 'rgba(226, 232, 240, 0.82)' : '#334155',
                textDecoration: 'none',
                fontWeight: '500',
                transition: 'color 0.15s ease',
              }}
            >
              Features
            </a>
            <a
              href="#growth-stages"
              style={{
                fontSize: '13px',
                color: isDark ? 'rgba(226, 232, 240, 0.82)' : '#334155',
                textDecoration: 'none',
                fontWeight: '500',
                transition: 'color 0.15s ease',
              }}
            >
              Growth Orbits
            </a>
            <a
              href="#feed"
              style={{
                fontSize: '13px',
                color: isDark ? 'rgba(226, 232, 240, 0.82)' : '#334155',
                textDecoration: 'none',
                fontWeight: '500',
                transition: 'color 0.15s ease',
              }}
            >
              Team Feed
            </a>
            <a
              href="#extensibility"
              style={{
                fontSize: '13px',
                color: isDark ? 'rgba(226, 232, 240, 0.82)' : '#334155',
                textDecoration: 'none',
                fontWeight: '500',
                transition: 'color 0.15s ease',
              }}
            >
              Extensions
            </a>
            <a
              href="#tech-specs"
              style={{
                fontSize: '13px',
                color: isDark ? 'rgba(226, 232, 240, 0.82)' : '#334155',
                textDecoration: 'none',
                fontWeight: '500',
                transition: 'color 0.15s ease',
              }}
            >
              Architecture
            </a>
          </nav>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            onClick={toggleTheme}
            className="btn-icon"
            style={{
              width: 36,
              height: 36,
              borderRadius: 'var(--radius-sm)',
              border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(0, 0, 0, 0.08)',
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)',
              color: isDark ? '#f1f5f9' : '#1e293b',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease',
            }}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} theme`}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <Button
            variant="primary"
            size="md"
            icon={ArrowRight}
            onClick={() => navigate('/')}
            style={{
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: '600',
              boxShadow: '0 2px 10px rgba(0, 132, 255, 0.35)',
            }}
          >
            Launch Workspace
          </Button>
        </div>
      </header>

      {/* Hero Section with 100% Full-Width Atmospheric 3D Background */}
      <section
        style={{
          position: 'relative',
          width: '100%',
          minHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '90px 24px 70px',
          overflow: 'hidden',
          backgroundColor: isDark ? '#020409' : '#f8fafc',
          background: isDark
            ? '#020409'
            : 'radial-gradient(ellipse at 50% 28%, #e0f2fe 0%, #eff6ff 45%, #f8fafc 100%)',
          transition: 'background 0.3s ease',
        }}
      >
        {/* 100% Full-Width Realistic Solar System 3D Ambient Visualizer */}
        <ProjectOrbitHero3D isDark={isDark} />

        {/* Foreground Content: Protected by subtle backdrop shield to avoid 3D text collision */}
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            maxWidth: '840px',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '24px',
            background: isDark
              ? 'radial-gradient(ellipse at center, rgba(2, 4, 9, 0.62) 0%, transparent 85%)'
              : 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.72) 0%, transparent 85%)',
            backdropFilter: 'blur(3px)',
            WebkitBackdropFilter: 'blur(3px)',
            borderRadius: '24px',
            padding: '24px 20px',
          }}
        >
          {/* Eyebrow Pill */}
          <ScrollReveal delay={0}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 16px',
                borderRadius: '999px',
                backgroundColor: isDark ? 'rgba(2, 132, 255, 0.15)' : 'rgba(0, 119, 245, 0.08)',
                border: isDark ? '1px solid rgba(56, 189, 248, 0.35)' : '1px solid rgba(0, 119, 245, 0.22)',
                color: isDark ? '#38bdf8' : '#0077f5',
                fontSize: '12.5px',
                fontWeight: '600',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                boxShadow: isDark
                  ? '0 0 16px rgba(56, 189, 248, 0.15)'
                  : '0 2px 10px rgba(0, 119, 245, 0.08)',
              }}
            >
              <Sparkles size={14} />
              <span>devOrbit 2.0 • High-Velocity Engineering Workspace</span>
            </div>
          </ScrollReveal>

          {/* Hero Headline */}
          <ScrollReveal delay={90}>
            <h1
              style={{
                fontSize: 'clamp(2.6rem, 5.5vw, 4.2rem)',
                fontWeight: '800',
                lineHeight: 1.1,
                letterSpacing: '-0.035em',
                margin: 0,
                color: isDark ? '#ffffff' : '#0f172a',
                textShadow: isDark ? '0 2px 24px rgba(0, 0, 0, 0.8)' : 'none',
              }}
            >
              Where Software Rockets From{' '}
              <span
                className="landing-hero-gradient-text"
                style={{
                  display: 'inline-block',
                  backgroundImage: isDark
                    ? 'linear-gradient(135deg, #38bdf8 0%, #0084ff 50%, #34d399 100%)'
                    : 'linear-gradient(135deg, #0077f5 0%, #0284c7 50%, #059669 100%)',
                  WebkitBackgroundClip: 'text',
                  backgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  color: 'transparent',
                  textShadow: 'none',
                }}
              >
                Concept to Orbit.
              </span>
            </h1>
          </ScrollReveal>

          {/* Subtitle */}
          <ScrollReveal delay={180}>
            <p
              style={{
                fontSize: '17px',
                color: isDark ? 'rgba(226, 232, 240, 0.92)' : '#334155',
                lineHeight: 1.6,
                maxWidth: '680px',
                margin: 0,
                textShadow: isDark ? '0 1px 12px rgba(0, 0, 0, 0.8)' : 'none',
              }}
            >
              A high-velocity engineering command center designed for autonomous developers and systems teams.
              Reactive Kanban, collaborative resource feeds, rich Markdown specifications, and modular extensions — built for uninterrupted developer flow and speed.
            </p>
          </ScrollReveal>

          {/* Hero CTAs */}
          <ScrollReveal delay={270}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '14px', flexWrap: 'wrap', marginTop: '6px' }}>
              <Button
                variant="primary"
                size="lg"
                icon={Rocket}
                onClick={() => navigate('/')}
                style={{
                  padding: '13px 28px',
                  fontSize: '14px',
                  fontWeight: '600',
                  boxShadow: isDark
                    ? '0 4px 24px rgba(0, 132, 255, 0.55), 0 0 40px rgba(56, 189, 248, 0.3)'
                    : '0 4px 20px rgba(0, 119, 245, 0.35)',
                }}
              >
                Enter Workspace
              </Button>

              <Button
                variant="secondary"
                size="lg"
                icon={FolderPlus}
                onClick={handleLaunchSample}
                style={{
                  padding: '13px 22px',
                  fontSize: '14px',
                  fontWeight: '500',
                  backgroundColor: isDark ? 'rgba(15, 23, 42, 0.75)' : 'rgba(255, 255, 255, 0.9)',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.18)' : '1px solid var(--border-default)',
                  color: isDark ? '#f8fafc' : 'var(--text-primary)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  boxShadow: isDark ? 'none' : '0 2px 8px rgba(0, 0, 0, 0.05)',
                }}
              >
                Explore Sample Project
              </Button>
            </div>
          </ScrollReveal>

          {/* Quick Metrics Bar */}
          <ScrollReveal delay={350} style={{ width: '100%', maxWidth: '680px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: '24px',
                paddingTop: '28px',
                borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid var(--border-default)',
                marginTop: '16px',
                width: '100%',
              }}
            >
              <div>
                <div style={{ fontSize: '22px', fontWeight: '700', color: isDark ? '#38bdf8' : '#0077f5' }}>0ms</div>
                <div style={{ fontSize: '11.5px', color: isDark ? 'rgba(203, 213, 225, 0.8)' : 'var(--text-secondary)' }}>Fluid Reactive UI</div>
              </div>
              <div>
                <div style={{ fontSize: '22px', fontWeight: '700', color: isDark ? '#34d399' : '#059669' }}>100%</div>
                <div style={{ fontSize: '11.5px', color: isDark ? 'rgba(203, 213, 225, 0.8)' : 'var(--text-secondary)' }}>Flow & Focus</div>
              </div>
              <div>
                <div style={{ fontSize: '22px', fontWeight: '700', color: isDark ? '#fbbf24' : '#d97706' }}>30 Days</div>
                <div style={{ fontSize: '11.5px', color: isDark ? 'rgba(203, 213, 225, 0.8)' : 'var(--text-secondary)' }}>Recycle Bin Recovery</div>
              </div>
              <div>
                <div style={{ fontSize: '22px', fontWeight: '700', color: isDark ? '#c084fc' : '#7c3aed' }}>⌘ Power</div>
                <div style={{ fontSize: '11.5px', color: isDark ? 'rgba(203, 213, 225, 0.8)' : 'var(--text-secondary)' }}>Keyboard Fastpaths</div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Growth Orbits / Launch Trajectory Section */}
      <section
        id="growth-stages"
        style={{
          padding: '80px 24px',
          maxWidth: '1200px',
          margin: '0 auto',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: '40px',
        }}
      >
        <ScrollReveal delay={0}>
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Lifecycle & Growth
            </span>
            <h2 style={{ fontSize: '2rem', fontWeight: '700', marginTop: '8px', marginBottom: '12px' }}>
              Ascend Through Project Orbits
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
              Every great piece of software travels through gravitational milestones. devOrbit gives you the velocity to break through each one.
            </p>
          </div>
        </ScrollReveal>

        {/* 4 Orbit Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px',
          }}
        >
          {/* Stage 1 */}
          <ScrollReveal delay={0}>
            <div
              className="card"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)',
                position: 'relative',
                overflow: 'hidden',
                height: '100%',
              }}
            >
              <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Compass size={18} />
              </div>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#38bdf8', textTransform: 'uppercase' }}>
                Orbit 01 • Ideation
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>
                Architecture & Idea Canvas
              </h3>
              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                Draft system boundaries, target features, and engineering notes with synchronized spellcheck and split Markdown view.
              </p>
            </div>
          </ScrollReveal>

          {/* Stage 2 */}
          <ScrollReveal delay={100}>
            <div
              className="card"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)',
                height: '100%',
              }}
            >
              <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(0, 132, 255, 0.1)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Kanban size={18} />
              </div>
              <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--color-primary)', textTransform: 'uppercase' }}>
                Orbit 02 • Sprint Velocity
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>
                Reactive Kanban Boards
              </h3>
              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                Multi-select task batching, ⌘C/⌘V fastpaths, Hot Fix triage badges, and a collapsible Done drawer with zero layout shift.
              </p>
            </div>
          </ScrollReveal>

          {/* Stage 3 */}
          <ScrollReveal delay={200}>
            <div
              className="card"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)',
                height: '100%',
              }}
            >
              <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--status-done-solid)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Share2 size={18} />
              </div>
              <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--status-done-solid)', textTransform: 'uppercase' }}>
                Orbit 03 • Knowledge & Feed
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>
                Resource Feed & Bookmarking
              </h3>
              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                Save YouTube tutorials, arXiv research papers, engineering blogs, and documents with team threads and collaborator @mentions.
              </p>
            </div>
          </ScrollReveal>

          {/* Stage 4 */}
          <ScrollReveal delay={300}>
            <div
              className="card"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)',
                height: '100%',
              }}
            >
              <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Rocket size={18} />
              </div>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#f59e0b', textTransform: 'uppercase' }}>
                Orbit 04 • Escape Velocity
              </div>
              <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>
                Launch, Export & Scale
              </h3>
              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                One-click Markdown and JSON issue exports, Git-ready issue workflows, and 30-day soft-delete protection.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Feature Deep Dive Interactive Tabs */}
      <section
        id="features"
        style={{
          padding: '80px 24px',
          backgroundColor: 'var(--bg-surface)',
          borderTop: '1px solid var(--border-default)',
          borderBottom: '1px solid var(--border-default)',
        }}
      >
        <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <ScrollReveal delay={0}>
            <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Core Capabilities
              </span>
              <h2 style={{ fontSize: '2rem', fontWeight: '700', marginTop: '8px', marginBottom: '12px' }}>
                Engineered Without Compromise
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                Everything in devOrbit is built to keep you in the zone. Minimalist UI, instantaneous response, zero distraction.
              </p>
            </div>
          </ScrollReveal>

          {/* Feature Tabs */}
          <ScrollReveal delay={80}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              {[
                { id: 'kanban', label: 'Reactive Kanban', icon: Kanban },
                { id: 'feed', label: 'Resource & Team Feed', icon: Share2 },
                { id: 'markdown', label: 'Synchronized Markdown', icon: FileCode2 },
                { id: 'safety', label: 'Safety & 30-Day Recovery', icon: ShieldCheck },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeFeatureTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFeatureTab(tab.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 18px',
                      borderRadius: 'var(--radius-sm)',
                      border: `1px solid ${isActive ? 'var(--color-primary)' : 'var(--border-default)'}`,
                      backgroundColor: isActive ? 'rgba(0, 132, 255, 0.1)' : 'var(--bg-app)',
                      color: isActive ? 'var(--color-primary)' : 'var(--text-secondary)',
                      fontWeight: isActive ? '600' : 'normal',
                      fontSize: '13px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <Icon size={15} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Tab Content Display */}
          <ScrollReveal delay={140}>
            <div
              style={{
                padding: '36px',
                backgroundColor: 'var(--bg-app)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-default)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '32px',
                alignItems: 'center',
              }}
            >
              {activeFeatureTab === 'kanban' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'inline-flex', padding: '4px 10px', borderRadius: '4px', backgroundColor: 'rgba(0, 132, 255, 0.1)', color: 'var(--color-primary)', fontSize: '11px', fontWeight: 'bold', width: 'fit-content' }}>
                      Agile Velocity
                    </div>
                    <h3 style={{ fontSize: '22px', fontWeight: '700', margin: 0 }}>
                      Fluid Kanban with Multi-Selection & Zero CLS
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                      Organize ongoing work with Current and Later columns. Multi-select tasks using ⌘+Click, perform batch cut (⌘X), copy (⌘C), and paste (⌘V), and collapse finished tasks into a clean drawer.
                    </p>
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: 0, listStyle: 'none', margin: 0, fontSize: '13px', color: 'var(--text-primary)' }}>
                      <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 size={16} color="var(--status-done-solid)" />
                        <span>Zero Cumulative Layout Shift (CLS) on task selection</span>
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 size={16} color="var(--status-done-solid)" />
                        <span>Route-isolated Undo / Redo (⌘Z / ⌘⇧Z)</span>
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 size={16} color="var(--status-done-solid)" />
                        <span>High-visibility Hot Fix badges and quick filters</span>
                      </li>
                    </ul>
                  </div>

                  <div
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-md)',
                      padding: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                        Ongoing Tasks (2)
                      </span>
                      <span style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: '600' }}>
                        2 Active
                      </span>
                    </div>

                    <div style={{ padding: '12px', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                        <span style={{ fontSize: '10px', padding: '1px 6px', borderRadius: '3px', backgroundColor: 'rgba(244, 63, 94, 0.15)', color: '#f43f5e', fontWeight: 'bold' }}>
                          HOT FIX
                        </span>
                        <span style={{ fontSize: '13px', fontWeight: '600' }}>Token refresh race condition</span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Priority: Urgent • 1 Subtask remaining</div>
                    </div>

                    <div style={{ padding: '12px', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-default)' }}>
                      <div style={{ fontSize: '13px', fontWeight: '600', marginBottom: 4 }}>
                        Migrate state sync to background worker
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Priority: High • 2/3 Subtasks done</div>
                    </div>
                  </div>
                </>
              )}

              {activeFeatureTab === 'feed' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'inline-flex', padding: '4px 10px', borderRadius: '4px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--status-done-solid)', fontSize: '11px', fontWeight: 'bold', width: 'fit-content' }}>
                      Knowledge Hub
                    </div>
                    <h3 style={{ fontSize: '22px', fontWeight: '700', margin: 0 }}>
                      Collaborative Feed & Project Bookmarks
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                      Never lose the research paper, architecture video, or RFC doc that inspired your implementation. Post links, automatically classify them, and discuss in threaded collaborator conversations.
                    </p>
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: 0, listStyle: 'none', margin: 0, fontSize: '13px', color: 'var(--text-primary)' }}>
                      <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 size={16} color="var(--status-done-solid)" />
                        <span>Instant YouTube video embeds & arXiv paper preview</span>
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 size={16} color="var(--status-done-solid)" />
                        <span>Collaborator threads with 1-click @mention insertion</span>
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 size={16} color="var(--status-done-solid)" />
                        <span>Filter easily by Video, Blog, Paper, or Document</span>
                      </li>
                    </ul>
                  </div>

                  <div
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-md)',
                      padding: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-sm)' }}>
                      <Video size={18} color="#ef4444" />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '12px', fontWeight: '600' }}>Modern Microservices & Reactive State Architecture</div>
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Shared by @sarah • YouTube</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-sm)' }}>
                      <BookOpen size={18} color="#38bdf8" />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '12px', fontWeight: '600' }}>Conflict-Free Replicated Data Types in Practice</div>
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>arXiv:2104.09245 • Research Paper</div>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeFeatureTab === 'markdown' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'inline-flex', padding: '4px 10px', borderRadius: '4px', backgroundColor: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8', fontSize: '11px', fontWeight: 'bold', width: 'fit-content' }}>
                      Specification Engine
                    </div>
                    <h3 style={{ fontSize: '22px', fontWeight: '700', margin: 0 }}>
                      Markdown with Underlay Spellcheck & Syntax Blocks
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                      Write tasks, notes, and specifications with native code blocks, tables, and lists. Live keyword search highlights directly behind your active cursor without switching away from edit mode.
                    </p>
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: 0, listStyle: 'none', margin: 0, fontSize: '13px', color: 'var(--text-primary)' }}>
                      <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 size={16} color="var(--status-done-solid)" />
                        <span>True syntax-highlighted code blocks with 1-click copy</span>
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 size={16} color="var(--status-done-solid)" />
                        <span>Synchronized spellchecking underlay with red squiggles</span>
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 size={16} color="var(--status-done-solid)" />
                        <span>Export issues cleanly to GitHub Markdown or JSON format</span>
                      </li>
                    </ul>
                  </div>

                  <div
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-md)',
                      padding: '16px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '12px',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.6,
                    }}
                  >
                    <span style={{ color: 'var(--color-primary)' }}>```typescript</span><br />
                    <span style={{ color: '#f43f5e' }}>interface</span> <span style={{ color: '#38bdf8' }}>ProjectSpec</span> &#123;<br />
                    &nbsp;&nbsp;id: <span style={{ color: '#10b981' }}>string</span>;<br />
                    &nbsp;&nbsp;orbitTier: <span style={{ color: '#f59e0b' }}>'alpha' | 'beta' | 'orbit'</span>;<br />
                    &nbsp;&nbsp;velocity: <span style={{ color: '#10b981' }}>number</span>;<br />
                    &#125;<br />
                    <span style={{ color: 'var(--color-primary)' }}>```</span>
                  </div>
                </>
              )}

              {activeFeatureTab === 'safety' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'inline-flex', padding: '4px 10px', borderRadius: '4px', backgroundColor: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b', fontSize: '11px', fontWeight: 'bold', width: 'fit-content' }}>
                      Human-Error Protection
                    </div>
                    <h3 style={{ fontSize: '22px', fontWeight: '700', margin: 0 }}>
                      Accident-Proof Workflows & 30-Day Recovery
                    </h3>
                    <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
                      Never lose tasks, specs, or project hierarchies to accidental clicks or mistaken keystrokes. devOrbit keeps deleted items protected in a 30-day soft-delete safety net with single-click instant restore.
                    </p>
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: 0, listStyle: 'none', margin: 0, fontSize: '13px', color: 'var(--text-primary)' }}>
                      <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 size={16} color="var(--status-done-solid)" />
                        <span>Instant single-click task and project restoration from Recycle Bin</span>
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 size={16} color="var(--status-done-solid)" />
                        <span>Route-isolated Undo (⌘Z) and Redo (⌘Y) protects every board change</span>
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <CheckCircle2 size={16} color="var(--status-done-solid)" />
                        <span>Automatic draft recovery preserves unfinished task specifications</span>
                      </li>
                    </ul>
                  </div>

                  <div
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-md)',
                      padding: '24px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textAlign: 'center',
                      gap: '12px',
                    }}
                  >
                    <ShieldCheck size={48} color="var(--status-done-solid)" />
                    <div style={{ fontSize: '15px', fontWeight: '700' }}>Safety Net & Recovery Engine</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', maxWidth: '280px' }}>
                      Every deletion is safely retained for 30 days before permanent cleanup. Your engineering momentum is protected.
                    </div>
                  </div>
                </>
              )}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Extensible Ecosystem Section */}
      <section
        id="extensibility"
        style={{
          padding: '80px 24px',
          maxWidth: '1200px',
          margin: '0 auto',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: '32px',
        }}
      >
        <ScrollReveal delay={0}>
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--color-primary)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Modular Architecture
            </span>
            <h2 style={{ fontSize: '2rem', fontWeight: '700', marginTop: '8px', marginBottom: '12px' }}>
              Zero Bloat. Install What You Need.
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
              Instead of cluttering your core interface with unused buttons, devOrbit packages specialized workflows into modular extensions.
            </p>
          </div>
        </ScrollReveal>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
          }}
        >
          {/* Extension 1 */}
          <ScrollReveal delay={0}>
            <div
              className="card"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)',
                height: '100%',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ width: 34, height: 34, borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(0, 132, 255, 0.1)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Terminal size={18} />
                </div>
                <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '999px', backgroundColor: 'var(--bg-app)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                  Extension
                </span>
              </div>
              <h3 style={{ fontSize: '15px', fontWeight: '600', margin: 0 }}>
                Task Prompt Specifications
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                Attach copyable AI coding prompts directly to task cards. One-click copy specifications directly to clipboard for AI agent workflows.
              </p>
            </div>
          </ScrollReveal>

          {/* Extension 2 */}
          <ScrollReveal delay={120}>
            <div
              className="card"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)',
                height: '100%',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ width: 34, height: 34, borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(168, 85, 247, 0.1)', color: '#a855f7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Layers size={18} />
                </div>
                <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '999px', backgroundColor: 'var(--bg-app)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                  Extension
                </span>
              </div>
              <h3 style={{ fontSize: '15px', fontWeight: '600', margin: 0 }}>
                Custom Theme Packs
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                Switch dynamically between Obsidian, Cyberpunk Neon, GitHub Dark, Nord, and Minimalist Light themes with Hue & View tokens.
              </p>
            </div>
          </ScrollReveal>

          {/* Extension 3 */}
          <ScrollReveal delay={240}>
            <div
              className="card"
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-default)',
                height: '100%',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ width: 34, height: 34, borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--status-done-solid)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CheckCircle2 size={18} />
                </div>
                <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '999px', backgroundColor: 'var(--bg-app)', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)' }}>
                  Extension
                </span>
              </div>
              <h3 style={{ fontSize: '15px', fontWeight: '600', margin: 0 }}>
                Built-In Technical Spellchecker
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                Over 350,000 words indexed with developer vocabulary. Live red-underlay squiggles that match your cursor with zero input stutter.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Tech Specs & Architecture Section */}
      <section
        id="tech-specs"
        style={{
          padding: '60px 24px',
          backgroundColor: 'var(--bg-surface)',
          borderTop: '1px solid var(--border-default)',
        }}
      >
        <div style={{ maxWidth: '1000px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <ScrollReveal delay={0}>
            <div style={{ textAlign: 'center' }}>
              <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Engineering Architecture
              </span>
              <h3 style={{ fontSize: '20px', fontWeight: '700', marginTop: '6px' }}>
                Built With Modern Web Standards
              </h3>
            </div>
          </ScrollReveal>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
            }}
          >
            <ScrollReveal delay={0}>
              <div style={{ padding: '16px', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', height: '100%' }}>
                <div style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: 'bold' }}>UI FRAMEWORK</div>
                <div style={{ fontSize: '14px', fontWeight: '600', marginTop: 4 }}>React 19 & Vite 8</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: 2 }}>Zero bundle bloat, fast builds</div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={80}>
              <div style={{ padding: '16px', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', height: '100%' }}>
                <div style={{ fontSize: '11px', color: '#38bdf8', fontWeight: 'bold' }}>3D VISUALIZATION</div>
                <div style={{ fontSize: '14px', fontWeight: '600', marginTop: 4 }}>React Three Fiber</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: 2 }}>Ambient WebGL orbit simulation</div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={160}>
              <div style={{ padding: '16px', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', height: '100%' }}>
                <div style={{ fontSize: '11px', color: 'var(--status-done-solid)', fontWeight: 'bold' }}>STATE ENGINE</div>
                <div style={{ fontSize: '14px', fontWeight: '600', marginTop: 4 }}>Reactive State Engine</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: 2 }}>Persistent workspace state with undo stack</div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={240}>
              <div style={{ padding: '16px', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', height: '100%' }}>
                <div style={{ fontSize: '11px', color: '#f59e0b', fontWeight: 'bold' }}>APP EXPERIENCE</div>
                <div style={{ fontSize: '14px', fontWeight: '600', marginTop: 4 }}>Progressive Web App</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: 2 }}>Installable desktop & mobile shell</div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Big Action CTA Banner */}
      <section
        style={{
          padding: '80px 24px',
          maxWidth: '1000px',
          margin: '0 auto',
          width: '100%',
        }}
      >
        <ScrollReveal delay={0}>
          <div
            style={{
              position: 'relative',
              padding: '48px 32px',
              borderRadius: 'var(--radius-xl)',
              background: 'linear-gradient(135deg, rgba(0, 132, 255, 0.15) 0%, rgba(16, 185, 129, 0.1) 100%)',
              border: '1px solid rgba(0, 132, 255, 0.3)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: '20px',
              boxShadow: '0 12px 40px rgba(0, 132, 255, 0.1)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 24px rgba(0, 132, 255, 0.6)',
              }}
            >
              <Rocket size={26} />
            </div>

            <h2 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)', fontWeight: '800', margin: 0, letterSpacing: '-0.02em' }}>
              Ready to Launch Your Engineering Momentum?
            </h2>

            <p style={{ fontSize: '15px', color: 'var(--text-secondary)', maxWidth: '580px', margin: 0, lineHeight: 1.6 }}>
              Start immediately. Streamline your project momentum, organize your sprints, and keep your engineering team in flow.
            </p>

            <Button
              variant="primary"
              size="lg"
              icon={ArrowRight}
              onClick={() => navigate('/')}
              style={{
                padding: '14px 28px',
                fontSize: '15px',
                fontWeight: '700',
                boxShadow: '0 4px 20px rgba(0, 132, 255, 0.5)',
                marginTop: '8px',
              }}
            >
              Launch devOrbit Workspace
            </Button>
          </div>
        </ScrollReveal>
      </section>

      {/* Minimal Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--border-default)',
          padding: '32px 24px',
          backgroundColor: 'var(--bg-surface)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        <ScrollReveal delay={0}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <DevOrbitLogo variant="horizontal" height={26} />
            <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>•</span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              High-Velocity Engineering Workspace
            </span>
            <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>•</span>
            <button
              type="button"
              onClick={() => navigate('/')}
              style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontSize: '12px', cursor: 'pointer', fontWeight: '500' }}
            >
              Open Dashboard
            </button>
          </div>
        </ScrollReveal>

        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
          © {new Date().getFullYear()} devOrbit. Built for speed and focus. All rights reserved.
        </div>
      </footer>
    </div>
  );
};
