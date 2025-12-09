import React, { useState } from 'react';
import { Scene } from './components/Scene';
import { WorldBuilder } from './components/WorldBuilder';
import { WorldConfig, INITIAL_WORLD_CONFIG } from './types';

const App: React.FC = () => {
  const [worldConfig, setWorldConfig] = useState<WorldConfig>(INITIAL_WORLD_CONFIG);

  return (
    <div className="w-full h-screen bg-black overflow-hidden relative font-sans">
      <Scene config={worldConfig} />
      <WorldBuilder 
        onWorldGenerated={setWorldConfig} 
        currentTheme={worldConfig.themeName} 
      />
      
      {/* Attribution / Footer */}
      <div className="absolute bottom-4 right-4 text-xs text-gray-500 pointer-events-none select-none z-10">
        <p>Powered by Google Gemini 2.5 Flash</p>
      </div>
    </div>
  );
};

export default App;
