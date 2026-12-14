import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('devorbit_theme') || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('devorbit_theme', theme);

    // Sync PWA title bar <meta name="theme-color"> with active theme surface
    const raf = requestAnimationFrame(() => {
      const computedBg = getComputedStyle(document.documentElement)
        .getPropertyValue('--bg-header')
        .trim();
      const metaThemeColor = document.querySelector('meta[name="theme-color"]');
      if (metaThemeColor && computedBg) {
        metaThemeColor.setAttribute('content', computedBg);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, isDark: theme === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
