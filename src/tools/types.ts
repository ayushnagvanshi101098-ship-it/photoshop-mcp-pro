/**
 * Shared types for tool registration modules.
 * Re-exports the PhotoshopConnection class type to avoid circular imports.
 */

import type { ExecuteResult } from '../platform/types.js';

export interface PhotoshopConnection {
  executeScript(script: string, timeout?: number): Promise<ExecuteResult>;
  isConnected(): boolean;
}

import { z } from 'zod';

export const colorSchema = z.object({
  r: z.number().min(0).max(255).describe('Red 0-255'),
  g: z.number().min(0).max(255).describe('Green 0-255'),
  b: z.number().min(0).max(255).describe('Blue 0-255'),
});

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

export interface Palette {
  primary: { hex: string } & RgbColor;
  secondary: { hex: string } & RgbColor;
  accent: { hex: string } & RgbColor;
  background: { hex: string } & RgbColor;
  text: { hex: string } & RgbColor;
  muted: { hex: string } & RgbColor;
}

export const MOODS = [
  'professional', 'elegant', 'cyberpunk', 'vintage', 'bold', 'minimal',
  'playful', 'luxury', 'natural', 'energetic', 'warm', 'cool'
] as const;

export type Mood = typeof MOODS[number];
