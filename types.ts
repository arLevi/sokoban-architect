
export enum SokobanElement {
  Wall = '#',
  Floor = '.',
  Target = 'x',
  Box = 'o',
  BoxOnTarget = 'O',
  Player = 'p',
  Space = ' '
}

export interface GridPos {
  row: number;
  col: number;
}

export type GridData = string[][];

export interface ToolConfig {
  id: SokobanElement;
  label: string;
  icon: string;
  color: string;
  description: string;
}
