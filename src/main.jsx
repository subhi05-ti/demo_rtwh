import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ThemeProvider } from 'next-themes'
import { useEffect } from 'react'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Default to light theme and don't follow system preference so the UI stays light until user toggles */}
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <App />
    </ThemeProvider>
  </StrictMode>,
)

// Small client-side helper: if the page loads with a hash or the hash changes,
// scroll to the target element with an offset equal to the header height variable.
if (typeof window !== 'undefined') {
  const scrollToHashWithOffset = () => {
    const { hash } = window.location;
    if (!hash) return;
    const id = hash.replace('#', '');
    const el = document.getElementById(id);
    if (!el) return;
    const headerHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 104;
    const top = el.getBoundingClientRect().top + window.scrollY - headerHeight - 8;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  window.addEventListener('hashchange', scrollToHashWithOffset, { passive: true });
  // Run once on load (defer slightly to allow browser to jump first)
  window.setTimeout(scrollToHashWithOffset, 120);
}
