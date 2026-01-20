
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { SokobanElement, GridData } from './types';
import { TOOLS, DEFAULT_GRID_SIZE } from './constants';
import { generateSokobanLevel } from './geminiService';

// --- Interfaces ---

interface SavedLevel {
  id: string;
  name: string;
  rows: number;
  cols: number;
  grid: GridData;
  timestamp: number;
}

// --- Sub-components ---

const SidebarItem: React.FC<{
  tool: typeof TOOLS[0];
  isSelected: boolean;
  onClick: () => void;
}> = ({ tool, isSelected, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all duration-200 border-2 ${
      isSelected 
        ? 'bg-blue-600/20 border-blue-500 text-blue-100 shadow-[0_0_15px_rgba(59,130,246,0.2)]' 
        : 'bg-slate-800 border-transparent hover:bg-slate-700 text-slate-400'
    }`}
  >
    <span className="text-2xl">{tool.icon}</span>
    <div className="flex flex-col items-start overflow-hidden">
      <span className={`text-sm font-bold truncate ${isSelected ? 'text-white' : ''}`}>{tool.label}</span>
      <span className="text-[10px] opacity-60 truncate">{tool.id}</span>
    </div>
  </button>
);

const SaveModal: React.FC<{
  onSave: (name: string) => void;
  onClose: () => void;
}> = ({ onSave, onClose }) => {
  const [name, setName] = useState('');
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
          <h3 className="text-lg font-semibold text-white">Save Level</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Level Name</label>
            <input 
              autoFocus
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. My Awesome Puzzle"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              onKeyDown={(e) => e.key === 'Enter' && name.trim() && onSave(name)}
            />
          </div>
        </div>
        <div className="p-4 border-t border-slate-700 bg-slate-800/50 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors">
            Cancel
          </button>
          <button
            disabled={!name.trim()}
            onClick={() => onSave(name)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg font-medium transition-colors"
          >
            Save to Storage
          </button>
        </div>
      </div>
    </div>
  );
};

const SavedLevelsModal: React.FC<{
  levels: SavedLevel[];
  onSelect: (level: SavedLevel) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}> = ({ levels, onSelect, onDelete, onClose }) => (
  <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
      <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
        <h3 className="text-lg font-semibold text-white">Load from Storage</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="p-4 overflow-y-auto space-y-2">
        {levels.length === 0 ? (
          <div className="py-12 text-center text-slate-500 italic">No saved levels found.</div>
        ) : (
          levels.map(level => (
            <div 
              key={level.id}
              onClick={() => onSelect(level)}
              className="group flex items-center justify-between p-4 bg-slate-800/30 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-500 rounded-xl cursor-pointer transition-all"
            >
              <div className="flex flex-col gap-1">
                <span className="text-sm font-bold text-white">{level.name}</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-wider">{level.rows}x{level.cols} • {new Date(level.timestamp).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(level.id);
                  }}
                  className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  title="Delete save"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
                <div className="p-2 text-blue-400 bg-blue-400/10 rounded-lg">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="p-4 border-t border-slate-700 bg-slate-800/50 flex justify-end">
        <button onClick={onClose} className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors">
          Close
        </button>
      </div>
    </div>
  </div>
);

const LoadModal: React.FC<{
  onLoad: (pastedData: string) => void;
  onClose: () => void;
}> = ({ onLoad, onClose }) => {
  const [text, setText] = useState('');
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
          <h3 className="text-lg font-semibold text-white">Load Map</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-xs text-slate-400">Paste your Sokoban level data here (e.g., from the "Show code" output).</p>
          <textarea 
            autoFocus
            rows={8}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={"  ####\n###  ####\n#  o x  #\n#   p   #\n#########"}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white font-mono text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
          />
        </div>
        <div className="p-4 border-t border-slate-700 bg-slate-800/50 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors">
            Cancel
          </button>
          <button
            disabled={!text.trim()}
            onClick={() => onLoad(text)}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg font-medium transition-colors shadow-lg shadow-blue-500/20"
          >
            Load Map
          </button>
        </div>
      </div>
    </div>
  );
};

const CodeModal: React.FC<{
  code: string;
  onClose: () => void;
}> = ({ code, onClose }) => (
  <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
    <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
      <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
        <h3 className="text-lg font-semibold text-white">Generated Level Code</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="p-6 overflow-auto">
        <pre className="code-font text-blue-300 bg-slate-950 p-6 rounded-lg border border-slate-800 whitespace-pre leading-relaxed text-sm">
          {code}
        </pre>
      </div>
      <div className="p-4 border-t border-slate-700 bg-slate-800/50 flex justify-end gap-3">
        <button
          onClick={() => {
            navigator.clipboard.writeText(code);
            alert("Copied to clipboard!");
          }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
          </svg>
          Copy Code
        </button>
        <button onClick={onClose} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors">
          Close
        </button>
      </div>
    </div>
  </div>
);

// --- Main App Component ---

export default function App() {
  const [rows, setRows] = useState(DEFAULT_GRID_SIZE);
  const [cols, setCols] = useState(DEFAULT_GRID_SIZE);
  const [grid, setGrid] = useState<GridData>(() => 
    Array.from({ length: DEFAULT_GRID_SIZE }, () => Array(DEFAULT_GRID_SIZE).fill(SokobanElement.Space))
  );
  const [selectedTool, setSelectedTool] = useState<SokobanElement>(SokobanElement.Wall);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [showSavedLevelsModal, setShowSavedLevelsModal] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [savedLevels, setSavedLevels] = useState<SavedLevel[]>([]);

  const hasApiKey = !!process.env.API_KEY;
  
  // Load saved levels on mount
  useEffect(() => {
    const stored = localStorage.getItem('sokoban_architect_saves');
    if (stored) {
      try {
        setSavedLevels(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to load saves from storage", e);
      }
    }
  }, []);

  const updateGridSize = useCallback((newRows: number, newCols: number) => {
    setRows(newRows);
    setCols(newCols);
    setGrid(prev => {
      const newGrid = Array.from({ length: newRows }, () => Array(newCols).fill(SokobanElement.Space));
      for (let r = 0; r < Math.min(prev.length, newRows); r++) {
        for (let c = 0; c < Math.min(prev[0].length, newCols); c++) {
          newGrid[r][c] = prev[r][c];
        }
      }
      return newGrid;
    });
  }, []);

  const handleCellAction = useCallback((r: number, c: number) => {
    setGrid(prev => {
      const newGrid = [...prev.map(row => [...row])];
      newGrid[r][c] = selectedTool;
      return newGrid;
    });
  }, [selectedTool]);

  const handleClearCell = useCallback((r: number, c: number) => {
    setGrid(prev => {
      const newGrid = [...prev.map(row => [...row])];
      newGrid[r][c] = SokobanElement.Space;
      return newGrid;
    });
  }, []);

  const handleAiGenerate = async () => {
    if (!hasApiKey || isAiLoading) return;
    setIsAiLoading(true);
    try {
      const aiGrid = await generateSokobanLevel(aiPrompt || "A standard symmetrical challenge", rows, cols);
      if (aiGrid) {
        setGrid(aiGrid);
      }
    } catch (err) {
      console.error(err);
      alert("AI failed to generate level. Check console.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const getExportCode = () => {
    const gridStrings = grid.map(row => `'${row.join('')}'`).join(',\n  ');
    return `const sokobanLevel = [\n  ${gridStrings}\n];\n\n// Usage Example:\n// levelData.forEach((row, y) => {\n//   row.split('').forEach((char, x) => {\n//     renderElement(char, x, y);\n//   });\n// });`;
  };

  const handleConfirmSave = (name: string) => {
    const newLevel: SavedLevel = {
      id: crypto.randomUUID(),
      name,
      rows,
      cols,
      grid,
      timestamp: Date.now()
    };
    const updated = [newLevel, ...savedLevels];
    setSavedLevels(updated);
    localStorage.setItem('sokoban_architect_saves', JSON.stringify(updated));
    setShowSaveModal(false);
  };

  const handleLoadSaved = (level: SavedLevel) => {
    setRows(level.rows);
    setCols(level.cols);
    setGrid(level.grid);
    setShowSavedLevelsModal(false);
  };

  const handleDeleteSaved = (id: string) => {
    const updated = savedLevels.filter(l => l.id !== id);
    setSavedLevels(updated);
    localStorage.setItem('sokoban_architect_saves', JSON.stringify(updated));
  };

  const handlePastedLoad = (pastedData: string) => {
    const rawLines = pastedData.split('\n').filter(line => line.trim().length > 0);
    const cleanedLines = rawLines.map(line => {
      let temp = line.replace(/,/g, '');
      const match = temp.match(/['"](.*?)['"]/);
      if (match) return match[1];
      if (temp.trim().match(/^(const|let|var|\[|\]|\);)/)) return null;
      return temp.trimEnd();
    }).filter((l): l is string => l !== null);

    if (cleanedLines.length === 0) {
      alert("No valid map data found in pasted text.");
      return;
    }

    const newRows = cleanedLines.length;
    const newCols = Math.max(...cleanedLines.map(line => line.length));
    const newGrid = cleanedLines.map(line => {
      const chars = line.split('');
      const rowElements = chars.map(char => {
        const found = Object.values(SokobanElement).includes(char as SokobanElement);
        return found ? (char as SokobanElement) : SokobanElement.Space;
      });
      while (rowElements.length < newCols) rowElements.push(SokobanElement.Space);
      return rowElements;
    });

    setRows(newRows);
    setCols(newCols);
    setGrid(newGrid);
    setShowLoadModal(false);
  };

  const clearGrid = () => {
    setGrid(Array.from({ length: rows }, () => Array(cols).fill(SokobanElement.Space)));
  };

  const fillWalls = () => {
    setGrid(prev => prev.map((row, r) => 
      row.map((cell, c) => 
        (r === 0 || r === rows - 1 || c === 0 || c === cols - 1) ? SokobanElement.Wall : cell
      )
    ));
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row-reverse overflow-hidden bg-slate-950 text-slate-100">
      
      {/* Main Content (Canvas Area) */}
      <main className="flex-1 overflow-auto bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 to-slate-950 p-6 md:p-12 flex items-center justify-center min-h-[50vh] md:min-h-0">
        <div 
          className="relative inline-block bg-slate-900 p-4 rounded-2xl shadow-2xl border border-slate-800"
          onMouseDown={() => setIsDrawing(true)}
          onMouseUp={() => setIsDrawing(false)}
          onMouseLeave={() => setIsDrawing(false)}
        >
          <div 
            className="grid gap-px bg-slate-800/50 border border-slate-700/50 rounded-md overflow-hidden"
            style={{ 
              gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`
            }}
          >
            {grid.map((row, r) => (
              row.map((cell, c) => {
                const toolConfig = TOOLS.find(t => t.id === cell) || TOOLS[1];
                return (
                  <div
                    key={`${r}-${c}`}
                    onMouseDown={(e) => {
                      if (e.button === 2) {
                        handleClearCell(r, c);
                      } else {
                        handleCellAction(r, c);
                      }
                    }}
                    onMouseEnter={() => isDrawing && handleCellAction(r, c)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      handleClearCell(r, c);
                    }}
                    className={`w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 cursor-crosshair flex items-center justify-center text-xl transition-all duration-75 select-none ${toolConfig.color} hover:brightness-125 border border-white/5`}
                    title={`${toolConfig.label} (${r}, ${c})`}
                  >
                    {cell !== SokobanElement.Floor && cell !== SokobanElement.Space && toolConfig.icon}
                  </div>
                );
              })
            ))}
          </div>

          <div className="absolute -left-8 top-1/2 -translate-y-1/2 flex flex-col items-center gap-0 pointer-events-none opacity-30 text-[10px]">
            {Array.from({length: rows}).map((_, i) => <div key={i} className="h-12 flex items-center">{i}</div>)}
          </div>
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex items-center gap-0 pointer-events-none opacity-30 text-[10px]">
            {Array.from({length: cols}).map((_, i) => <div key={i} className="w-12 flex justify-center">{i}</div>)}
          </div>
        </div>
      </main>

      {/* Sidebar */}
      <aside className="w-full md:w-80 bg-slate-900 border-t md:border-t-0 md:border-r border-slate-800 flex flex-col shadow-2xl z-10 max-h-[50vh] md:max-h-screen">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-xl shadow-lg shadow-blue-500/20">
              📦
            </div>
            <h1 className="text-xl font-bold tracking-tight">Sokoban Architect</h1>
          </div>
          <p className="text-slate-500 text-xs">Professional Level Designer</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-2">Palette</h3>
            <div className="grid grid-cols-1 gap-2">
              {TOOLS.map((tool) => (
                <SidebarItem
                  key={tool.id}
                  tool={tool}
                  isSelected={selectedTool === tool.id}
                  onClick={() => setSelectedTool(tool.id)}
                />
              ))}
            </div>
          </section>

          {savedLevels.length > 0 && (
            <section className="md:block hidden">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-2">Quick History</h3>
              <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                {savedLevels.slice(0, 3).map(level => (
                  <div 
                    key={level.id}
                    onClick={() => handleLoadSaved(level)}
                    className="group flex items-center justify-between p-2 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600 rounded-lg cursor-pointer transition-all"
                  >
                    <div className="flex flex-col overflow-hidden">
                      <span className="text-[11px] font-medium text-slate-200 truncate">{level.name}</span>
                    </div>
                    <div className="text-[9px] text-slate-500">{level.cols}x{level.rows}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-2">Grid Settings</h3>
            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-sm text-slate-400">Rows</label>
                <input 
                  type="number" 
                  value={rows} 
                  onChange={(e) => updateGridSize(Number(e.target.value), cols)}
                  className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm text-center focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm text-slate-400">Cols</label>
                <input 
                  type="number" 
                  value={cols} 
                  onChange={(e) => updateGridSize(rows, Number(e.target.value))}
                  className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm text-center focus:ring-1 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-2">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={fillWalls} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-medium transition-colors border border-slate-700">Border Walls</button>
              <button onClick={clearGrid} className="p-2 bg-red-900/40 hover:bg-red-900/60 text-red-100 rounded-lg text-xs font-bold transition-colors border border-red-800/50">Clear All</button>
            </div>
          </section>

          {hasApiKey && (
            <section className="pb-4">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-2">AI Generate</h3>
              <div className="space-y-2">
                <textarea 
                  placeholder="e.g. A tiny puzzle with 2 boxes..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm focus:ring-1 focus:ring-blue-500 outline-none min-h-[80px] resize-none"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                />
                <button 
                  onClick={handleAiGenerate}
                  disabled={isAiLoading}
                  className="w-full py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-lg font-semibold transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  {isAiLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Thinking...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 2a1 1 0 011 1v1.323l.395.21c1.23.655 2.105 1.83 2.105 3.167 0 1.2-.563 2.272-1.443 2.946l-.557.426.046.697.07 1.055a1 1 0 01-1 1.066H9.384a1 1 0 01-1-1.066l.07-1.055.046-.697-.557-.426C7.063 9.7 6.5 8.628 6.5 7.43c0-1.337.875-2.512 2.105-3.167l.395-.21V3a1 1 0 011-1z" />
                      </svg>
                      AI Magic
                    </>
                  )}
                </button>
              </div>
            </section>
          )}
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-900/50 space-y-2">
          <div className="grid grid-cols-3 gap-2">
            <button 
              onClick={() => setShowSaveModal(true)}
              className="py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold transition-all border border-slate-700 flex flex-col items-center justify-center gap-1 text-[10px]"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
              </svg>
              Save
            </button>
            <button 
              onClick={() => setShowSavedLevelsModal(true)}
              className="py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold transition-all border border-slate-700 flex flex-col items-center justify-center gap-1 text-[10px]"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
              Load
            </button>
            <button 
              onClick={() => setShowLoadModal(true)}
              className="py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold transition-all border border-slate-700 flex flex-col items-center justify-center gap-1 text-[10px]"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
              </svg>
              Load map
            </button>
          </div>
          <button 
            onClick={() => setShowCode(true)}
            className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold transition-all border border-slate-700 shadow-xl active:scale-95 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            Show code
          </button>
        </div>
      </aside>

      {/* Modals */}
      {showCode && <CodeModal code={getExportCode()} onClose={() => setShowCode(false)} />}
      {showSaveModal && <SaveModal onSave={handleConfirmSave} onClose={() => setShowSaveModal(false)} />}
      {showLoadModal && <LoadModal onLoad={handlePastedLoad} onClose={() => setShowLoadModal(false)} />}
      {showSavedLevelsModal && (
        <SavedLevelsModal 
          levels={savedLevels} 
          onSelect={handleLoadSaved} 
          onDelete={handleDeleteSaved} 
          onClose={() => setShowSavedLevelsModal(false)} 
        />
      )}

      <footer className="md:hidden bg-slate-900 p-4 border-t border-slate-800 text-center text-[10px] text-slate-500">
        Left-click to paint • Right-click to Space • Long press palette items for info
      </footer>
    </div>
  );
}
