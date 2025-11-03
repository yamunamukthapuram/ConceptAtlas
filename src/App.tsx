import React from 'react';
import TopicInput from './components/TopicInput';
import MindMapEditor from './components/MindMapEditor';
import { Brain, Moon, Sun } from 'lucide-react';

function App() {
  const [isDark, setIsDark] = React.useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  const toggleTheme = React.useCallback(() => {
    const html = document.documentElement;
    const next = !html.classList.contains('dark');
    html.classList.toggle('dark', next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {}
    setIsDark(next);
  }, []);

  return (
    <div className="min-h-screen bg-cream-50 text-coffee-900 dark:bg-black dark:text-white">
      <header className="bg-coffee-700 text-cream-50 dark:bg-black shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="w-8 h-8 text-cream-200 dark:text-cream-100" />
              <h1 className="text-2xl font-semibold tracking-tight">Concept Atlas</h1>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="inline-flex items-center gap-2 rounded-md border border-beige-400/40 dark:border-neutral-700 bg-cream-100 text-coffee-800 dark:bg-neutral-800 dark:text-white px-3 py-2 text-sm font-medium hover:bg-cream-200 dark:hover:bg-neutral-700 transition-colors"
            >
              {isDark ? (
                <>
                  <Sun className="h-4 w-4" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" />
                  <span>Dark</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <TopicInput />
        <div className="mt-8 bg-beige-50 dark:bg-neutral-900 rounded-lg shadow-lg p-4">
          <MindMapEditor />
        </div>
      </main>
    </div>
  );
}

export default App;