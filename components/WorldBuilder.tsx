import React, { useState } from 'react';
import { Wand2, Loader2, Info } from 'lucide-react';
import { generateWorld } from '../services/geminiService';
import { WorldConfig } from '../types';

interface WorldBuilderProps {
  onWorldGenerated: (config: WorldConfig) => void;
  currentTheme: string;
}

export const WorldBuilder: React.FC<WorldBuilderProps> = ({ onWorldGenerated, currentTheme }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      const newConfig = await generateWorld(prompt);
      onWorldGenerated(newConfig);
      setPrompt('');
    } catch (err) {
      setError("Failed to create world. Please try a different description.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="absolute top-4 left-4 z-10 w-full max-w-sm pointer-events-none">
      <div className="bg-black/60 backdrop-blur-md rounded-xl p-4 text-white border border-white/10 shadow-xl pointer-events-auto transition-all hover:bg-black/70">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            DreamWalker 3D
          </h1>
          <span className="text-xs text-gray-400 px-2 py-1 bg-white/5 rounded-full border border-white/5">
            {currentTheme}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="prompt" className="block text-xs font-medium text-gray-400 mb-1 ml-1">
              Build your level
            </label>
            <div className="relative">
              <input
                id="prompt"
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., 'A creepy stone dungeon' or 'A bright neon maze'"
                className="w-full bg-white/10 border border-white/20 rounded-lg py-2 pl-3 pr-10 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-white"
                disabled={isLoading}
              />
              <Wand2 className={`absolute right-3 top-2.5 w-4 h-4 text-purple-400 ${isLoading ? 'opacity-50' : 'animate-pulse'}`} />
            </div>
          </div>

          {error && (
            <div className="text-red-400 text-xs bg-red-500/10 p-2 rounded border border-red-500/20">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || !prompt.trim()}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:from-gray-700 disabled:to-gray-800 disabled:text-gray-500 text-white font-medium py-2 rounded-lg text-sm transition-all shadow-lg flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Constructing...
              </>
            ) : (
              <>
                Generate Layout
              </>
            )}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="flex items-start gap-3 text-xs text-gray-400">
            <div className="p-1.5 bg-white/5 rounded-md text-white">
              <Info className="w-3 h-3" />
            </div>
            <div>
              <p className="font-semibold text-gray-300 mb-1">Controls</p>
              <div className="flex gap-2">
                <span className="px-1.5 py-0.5 bg-white/10 rounded border border-white/10">WASD</span>
                <span>to move</span>
              </div>
              <p className="mt-1 text-gray-500">You cannot walk through walls.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
