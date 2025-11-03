import React, { useState } from 'react';
import { Brain, Loader2, Download } from 'lucide-react';
import { useMindMapStore } from '../store/mindMapStore';
import { VisualizationType } from '../types';
import { toPng, toJpeg } from 'html-to-image';

export default function TopicInput() {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const generateFromTopic = useMindMapStore((state) => state.generateFromTopic);
  const setVisualizationType = useMindMapStore((state) => state.setVisualizationType);
  const visualizationType = useMindMapStore((state) => state.visualizationType);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      setIsLoading(true);
      try {
        await generateFromTopic(input.trim());
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleExport = async (format: 'png' | 'jpeg') => {
    const element = document.querySelector('.react-flow') as HTMLElement;
    if (!element) return;

    try {
      const dataUrl = format === 'png' 
        ? await toPng(element, { backgroundColor: '#fff' })
        : await toJpeg(element, { backgroundColor: '#fff' });
      
      const link = document.createElement('a');
      link.download = `mindmap.${format}`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex items-center gap-2 text-coffee-800 dark:text-white">
          <Brain className="w-6 h-6" />
          <h2 className="text-xl font-semibold tracking-tight">Generate Visualization</h2>
        </div>
        
        <div className="flex gap-4 items-center">
          <select
            value={visualizationType}
            onChange={(e) => setVisualizationType(e.target.value as VisualizationType)}
            className="px-4 py-2 rounded-lg border border-beige-400 bg-cream-50 text-coffee-800 dark:bg-neutral-800 dark:text-white dark:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-coffee-400 dark:focus:ring-neutral-500"
            disabled={isLoading}
          >
            <option value="mindmap">Mind Map</option>
            <option value="flowchart">Flow Chart</option>
            <option value="piechart">Pie Chart</option>
          </select>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter a topic or paste a paragraph..."
            className="flex-1 px-4 py-2 rounded-lg border border-beige-400 bg-cream-50 placeholder-coffee-400 text-coffee-900 dark:bg-neutral-800 dark:text-white dark:placeholder-neutral-400 dark:border-neutral-700 focus:outline-none focus:ring-2 focus:ring-coffee-400 dark:focus:ring-neutral-500"
            disabled={isLoading}
          />
          
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2 bg-coffee-700 text-cream-50 rounded-lg hover:bg-coffee-800 dark:bg-neutral-800 dark:hover:bg-neutral-700 dark:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-sm"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              'Generate'
            )}
          </button>
        </div>

        <div className="flex gap-2 justify-end">
          <button
            type="button"
            onClick={() => handleExport('png')}
            className="px-4 py-2 text-sm bg-cream-100 text-coffee-800 dark:bg-neutral-800 dark:text-white rounded-lg hover:bg-cream-200 dark:hover:bg-neutral-700 transition-colors flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export PNG
          </button>
          <button
            type="button"
            onClick={() => handleExport('jpeg')}
            className="px-4 py-2 text-sm bg-cream-100 text-coffee-800 dark:bg-neutral-800 dark:text-white rounded-lg hover:bg-cream-200 dark:hover:bg-neutral-700 transition-colors flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export JPEG
          </button>
        </div>
      </form>
    </div>
  );
}