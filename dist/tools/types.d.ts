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
export declare const colorSchema: z.ZodObject<{
    r: z.ZodNumber;
    g: z.ZodNumber;
    b: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    r: number;
    g: number;
    b: number;
}, {
    r: number;
    g: number;
    b: number;
}>;
export interface RgbColor {
    r: number;
    g: number;
    b: number;
}
export interface HslColor {
    h: number;
    s: number;
    l: number;
}
export interface Palette {
    primary: {
        hex: string;
    } & RgbColor;
    secondary: {
        hex: string;
    } & RgbColor;
    accent: {
        hex: string;
    } & RgbColor;
    background: {
        hex: string;
    } & RgbColor;
    text: {
        hex: string;
    } & RgbColor;
    muted: {
        hex: string;
    } & RgbColor;
}
export declare const MOODS: readonly ["professional", "elegant", "cyberpunk", "vintage", "bold", "minimal", "playful", "luxury", "natural", "energetic", "warm", "cool"];
export type Mood = typeof MOODS[number];
//# sourceMappingURL=types.d.ts.map