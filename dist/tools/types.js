/**
 * Shared types for tool registration modules.
 * Re-exports the PhotoshopConnection class type to avoid circular imports.
 */
import { z } from 'zod';
export const colorSchema = z.object({
    r: z.number().min(0).max(255).describe('Red 0-255'),
    g: z.number().min(0).max(255).describe('Green 0-255'),
    b: z.number().min(0).max(255).describe('Blue 0-255'),
});
export const MOODS = [
    'professional', 'elegant', 'cyberpunk', 'vintage', 'bold', 'minimal',
    'playful', 'luxury', 'natural', 'energetic', 'warm', 'cool'
];
//# sourceMappingURL=types.js.map