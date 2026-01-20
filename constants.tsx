
import { SokobanElement, ToolConfig } from './types';

export const TOOLS: ToolConfig[] = [
  {
    id: SokobanElement.Wall,
    label: 'Wall',
    icon: '🧱',
    color: 'bg-slate-700',
    description: 'Impassable barrier'
  },
  {
    id: SokobanElement.Floor,
    label: 'Floor',
    icon: '⬛',
    color: 'bg-slate-300',
    description: 'Walkable surface'
  },
  {
    id: SokobanElement.Target,
    label: 'Target',
    icon: '🎯',
    color: 'bg-red-400',
    description: 'Goal for boxes'
  },
  {
    id: SokobanElement.Box,
    label: 'Box',
    icon: '📦',
    color: 'bg-amber-600',
    description: 'Pushable crate'
  },
  {
    id: SokobanElement.BoxOnTarget,
    label: 'Box on Target',
    icon: '✅',
    color: 'bg-green-600',
    description: 'Crate correctly placed'
  },
  {
    id: SokobanElement.Player,
    label: 'Player',
    icon: '👷',
    color: 'bg-blue-500',
    description: 'Character start'
  },
  {
    id: SokobanElement.Space,
    label: 'Space',
    icon: '🚫',
    color: 'bg-slate-900',
    description: 'Void space'
  }
];

export const DEFAULT_GRID_SIZE = 12;
