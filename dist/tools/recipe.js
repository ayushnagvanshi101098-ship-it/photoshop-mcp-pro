/**
 * Recipe tool — apply pre-built effect recipes to the active layer.
 */
import { z } from 'zod';
import { MOOD_RECIPES } from '../resources/recipes.js';
import { getContextInfoScript } from '../scripts/context.js';
import { neonGlowScript, metallicTextScript, glassTextScript, embossedScript, goldFoilScript, longShadowScript, duotoneScript, vintagePhotoScript, cinematicScript, frostedGlassScript, popArtScript, watercolorScript, } from '../scripts/recipes.js';
const RECIPE_MAP = {
    'neon-glow': neonGlowScript,
    'metallic-text': metallicTextScript,
    'glass-text': glassTextScript,
    'embossed': embossedScript,
    'gold-foil': goldFoilScript,
    'long-shadow': longShadowScript,
    'duotone': duotoneScript,
    'vintage-photo': vintagePhotoScript,
    'cinematic': cinematicScript,
    'frosted-glass': frostedGlassScript,
    'pop-art': popArtScript,
    'watercolor': watercolorScript,
};
export function registerRecipeTools(server, connection) {
    server.registerTool('ps_apply_recipe', {
        title: 'Apply Effect Recipe',
        description: 'Apply a pre-built visual effect recipe to the active layer. Choose a specific recipe by name, or provide a mood to get the best matching recipe automatically. Recipes combine multiple layer styles and adjustments for polished results in one call.',
        inputSchema: {
            recipe: z
                .enum([
                'neon-glow',
                'metallic-text',
                'glass-text',
                'embossed',
                'long-shadow',
                'duotone',
                'vintage-photo',
                'cinematic',
                'frosted-glass',
                'pop-art',
                'watercolor',
                'gold-foil',
            ])
                .optional()
                .describe('Specific recipe name'),
            mood: z
                .string()
                .optional()
                .describe('Get recommended recipe for this mood (e.g. cyberpunk, elegant, vintage, bold)'),
            intensity: z
                .number()
                .min(0.5)
                .max(1.5)
                .optional()
                .describe('Scale intensity. Default 1.0'),
            color: z
                .string()
                .optional()
                .describe('Override primary color (hex like #FF006E, or "gold" for metallic-text)'),
            angle: z.number().optional().describe('Override angle in degrees'),
        },
        annotations: {
            readOnlyHint: false,
            destructiveHint: false,
        },
    }, async (args) => {
        try {
            // Validate: at least one of recipe or mood required
            if (!args.recipe && !args.mood) {
                return {
                    isError: true,
                    content: [
                        {
                            type: 'text',
                            text: 'Error: Provide either "recipe" (specific recipe name) or "mood" (to get a recommendation). At least one is required.',
                        },
                    ],
                };
            }
            let recipeName;
            let moodInfo = '';
            if (args.mood && !args.recipe) {
                // Look up mood in MOOD_RECIPES
                const moodKey = args.mood.toLowerCase();
                const recommendations = MOOD_RECIPES[moodKey];
                if (!recommendations || recommendations.length === 0) {
                    const validMoods = Object.keys(MOOD_RECIPES).join(', ');
                    return {
                        isError: true,
                        content: [
                            {
                                type: 'text',
                                text: `Unknown mood "${args.mood}". Valid moods: ${validMoods}`,
                            },
                        ],
                    };
                }
                recipeName = recommendations[0];
                moodInfo = `Mood "${moodKey}" recommendations: ${recommendations.join(', ')}. Using first: "${recipeName}".`;
            }
            else {
                recipeName = args.recipe;
            }
            const generator = RECIPE_MAP[recipeName];
            if (!generator) {
                return {
                    isError: true,
                    content: [
                        {
                            type: 'text',
                            text: `Unknown recipe: "${recipeName}". Valid recipes: ${Object.keys(RECIPE_MAP).join(', ')}`,
                        },
                    ],
                };
            }
            // Generate and execute the recipe script
            const recipeScript = generator(args.intensity, args.color, args.angle);
            const contextScript = getContextInfoScript();
            const combinedScript = `
(function() {
  ${recipeScript}
  var ctx = ${contextScript}
  return JSON.stringify({ recipe: "${recipeName}", context: JSON.parse(ctx) });
})();
`;
            const execResult = await connection.executeScript(combinedScript);
            if (!execResult.success) {
                return {
                    isError: true,
                    content: [{ type: 'text', text: `Recipe "${recipeName}" failed: ${execResult.result}` }],
                };
            }
            const resultText = moodInfo
                ? `${moodInfo}\n\n${execResult.result}`
                : execResult.result;
            return {
                content: [{ type: 'text', text: resultText }],
            };
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return {
                isError: true,
                content: [{ type: 'text', text: `Failed to apply recipe: ${msg}` }],
            };
        }
    });
}
//# sourceMappingURL=recipe.js.map