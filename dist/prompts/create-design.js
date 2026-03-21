/**
 * Design workflow prompts for Photoshop MCP Pro.
 * Provides guided multi-step workflows for common design tasks.
 */
import { z } from 'zod';
const platforms = [
    'instagram-post',
    'instagram-story',
    'instagram-reel-cover',
    'linkedin-post',
    'linkedin-banner',
    'linkedin-carousel',
    'youtube-thumbnail',
    'twitter-post',
    'facebook-cover',
    'facebook-post',
    'pinterest-pin',
    'tiktok-cover',
];
const moods = [
    'professional',
    'playful',
    'bold',
    'elegant',
    'minimal',
    'energetic',
];
const moodPalettes = {
    professional: {
        colors: ['#1A1A2E', '#16213E', '#0F3460', '#E94560', '#FFFFFF'],
        description: 'Deep navy and dark blue foundation with a sharp red accent. Clean, corporate, authoritative.',
    },
    playful: {
        colors: ['#FF6B6B', '#FFA07A', '#FFD93D', '#6BCB77', '#4D96FF'],
        description: 'Warm coral, sunny yellow, fresh green, and bright blue. Fun, inviting, approachable.',
    },
    bold: {
        colors: ['#000000', '#FF006E', '#FB5607', '#FFBE0B', '#3A86FF'],
        description: 'Black base with saturated neon accents. High contrast, attention-grabbing, fearless.',
    },
    elegant: {
        colors: ['#0D0D0D', '#1A1A2E', '#C9A96E', '#F5F5F5', '#FFFFFF'],
        description: 'Near-black with gold accent on clean white. Luxurious, refined, premium.',
    },
    minimal: {
        colors: ['#FFFFFF', '#F5F5F5', '#333333', '#666666', '#000000'],
        description: 'Grayscale palette with maximum whitespace. Clean, focused, modern.',
    },
    energetic: {
        colors: ['#FF0054', '#FF5400', '#FFBD00', '#00FF87', '#00C2FF'],
        description: 'High-saturation warm-to-cool gradient. Dynamic, exciting, youthful.',
    },
};
export function registerDesignPrompts(server) {
    server.registerPrompt('create-social-post', {
        description: 'Guided workflow for creating a social media post design in Photoshop. Walks through preset selection, color palette, typography, layout, and execution.',
        argsSchema: {
            platform: z.string().describe('Target platform: instagram-post, instagram-story, instagram-reel-cover, linkedin-post, linkedin-banner, linkedin-carousel, youtube-thumbnail, twitter-post, facebook-cover, facebook-post, pinterest-pin, tiktok-cover'),
            topic: z.string().describe('The subject or theme of the post'),
            mood: z.string().optional().describe('Visual mood: professional, playful, bold, elegant, minimal, energetic'),
        },
    }, async ({ platform, topic, mood }) => {
        const selectedMood = mood && mood in moodPalettes ? mood : 'professional';
        const palette = moodPalettes[selectedMood];
        return {
            messages: [
                {
                    role: 'user',
                    content: {
                        type: 'text',
                        text: `I need to create a ${platform} design about: ${topic}

Design this step by step using Photoshop tools:

## Step 1: Document Setup
- Read the social media presets resource (ps://presets/social-media) to get exact dimensions for "${platform}"
- Create a new document with those dimensions
- Set up the background color from the palette

## Step 2: Color Palette (${selectedMood} mood)
Palette: ${palette.colors.join(', ')}
Vibe: ${palette.description}
- Primary background: ${palette.colors[0]}
- Secondary/accent areas: ${palette.colors[1]}, ${palette.colors[2]}
- Highlight/CTA color: ${palette.colors[3]}
- Text color: ${palette.colors[4]}

## Step 3: Typography Hierarchy
Read the typography guide (ps://design/typography) for reference, then:
- Create a headline (largest, boldest element). Keep it short and punchy.
- Add a subheading or supporting text if needed.
- Add body text or key points if the content requires it.
- Use font pairings: sans-serif for headlines, complementary font for body.
- Apply proper anti-aliasing (CRISP for display, SMOOTH for body).

## Step 4: Layout Composition
Read the layout guide (ps://design/layout) for safe zones for ${platform}, then:
- Place the headline in the top third or center (most impactful position).
- Keep all critical content within the safe zone for ${platform}.
- Apply the rule of thirds for element placement.
- Ensure adequate whitespace - don't overcrowd.
- Add visual hierarchy through size, weight, and spacing.

## Step 5: Visual Elements
- Add shapes or graphic elements that reinforce the mood and topic.
- Consider using blend modes (read ps://design/blend-modes) for depth.
- Add subtle textures or gradients if the mood calls for it.
- Apply drop shadows or glows sparingly for depth.

## Step 6: Final Polish
- Review the overall composition for balance.
- Check text readability against backgrounds.
- Ensure brand consistency if applicable.
- Export at the correct dimensions and quality.

Execute each step using the available Photoshop tools. Create the actual design, don't just plan it.`,
                    },
                },
            ],
        };
    });
    server.registerPrompt('create-poster', {
        description: 'Guided workflow for creating a poster design in Photoshop. Handles document setup, layout, typography, and visual elements.',
        argsSchema: {
            size: z.string().describe('Poster size: a4-portrait, a4-landscape, a3-portrait, poster-18x24, poster-24x36, or custom dimensions like "1920x1080"'),
            style: z.string().describe('Design style, e.g., "modern minimalist", "vintage retro", "bold typographic", "photographic", "illustrated"'),
            content: z.string().describe('What the poster is about - event details, message, key information to include'),
        },
    }, async ({ size, style, content }) => {
        return {
            messages: [
                {
                    role: 'user',
                    content: {
                        type: 'text',
                        text: `Create a ${style} poster (${size}) with this content: ${content}

Design this step by step using Photoshop tools:

## Step 1: Document Setup
- Read the print presets resource (ps://presets/print) to check if "${size}" matches a standard preset
- If it's a standard size, use those dimensions. If custom, parse the dimensions provided.
- Create the document at 300 DPI for print quality
- Set color mode to CMYK for print (or RGB if this is a digital poster)

## Step 2: Establish the Style
Style: "${style}"
- Choose a color palette that matches this style:
  - Modern minimalist: limited palette (2-3 colors), lots of white space
  - Vintage retro: muted warm tones, texture overlays, distressed elements
  - Bold typographic: high-contrast colors, type as the hero element
  - Photographic: full-bleed imagery, minimal text overlay
  - Illustrated: custom shapes and graphic elements, vibrant colors
- Set up the background layer with the primary color or gradient

## Step 3: Grid & Layout Structure
Read the layout guide (ps://design/layout), then:
- Establish a grid system appropriate for the content density
- Define margins (minimum 0.5 inches / 150px at 300 DPI for print bleed)
- Plan content zones: headline area, body content, visual area, footer/details
- Apply golden ratio or rule of thirds for proportional divisions

## Step 4: Hero Element
- Identify the single most important visual element (main image, headline, or graphic)
- Place it prominently - it should command at least 40-60% of visual attention
- This anchors the entire design

## Step 5: Typography
Read the typography guide (ps://design/typography), then:
- Main headline: Large, impactful. Should be readable from a distance.
- Subheading/tagline: Supporting context, 50-70% of headline size
- Body details: Date, time, location, description. Clear and legible.
- Fine print: Credits, disclaimers, logos. Small but readable.
- For print: minimum 8pt for fine print, 12pt for body at reading distance

## Step 6: Visual Elements & Decoration
- Add supporting graphics, shapes, or decorative elements
- Apply textures or patterns that match the style
- Use blend modes for depth (read ps://design/blend-modes)
- Add lines, dividers, or borders to organize information
- Ensure visual flow guides the eye from most to least important

## Step 7: Final Production
- Review hierarchy: squint test - can you identify the 3 most important things?
- Check text readability and contrast ratios
- Verify all text is within the safe margin area
- Flatten or organize layers for output
- Export at full resolution for print

Content to include: ${content}

Execute each step using the available Photoshop tools. Create the actual design.`,
                    },
                },
            ],
        };
    });
    server.registerPrompt('apply-brand-kit', {
        description: 'Apply a brand identity kit to the current Photoshop document. Sets up brand colors, fonts, and guidelines.',
        argsSchema: {
            brandName: z.string().describe("Brand name like 'jaipuria', 'rentdraft', or custom"),
        },
    }, async ({ brandName }) => {
        const brandKits = {
            jaipuria: {
                colors: {
                    primary: '#542864',
                    secondary: '#EF7F1A',
                    dark: '#1A0D21',
                    light: '#F5F0F7',
                    white: '#FFFFFF',
                },
                fonts: ['Poppins', 'Kantumruy Pro'],
                description: 'Seth M.R. Jaipuria Schools brand. Formal-inspirational tone. Purple represents wisdom and tradition, orange represents energy and future. Tagline: "I am the Legacy. I am the Future. I am Jaipuria." Motto: Tamso Ma Jyotirgamaya.',
            },
            rentdraft: {
                colors: {
                    primary: '#2563EB',
                    secondary: '#1E40AF',
                    accent: '#F59E0B',
                    dark: '#0F172A',
                    light: '#F8FAFC',
                    white: '#FFFFFF',
                },
                fonts: ['Inter', 'Source Sans Pro'],
                description: 'RentDraft - AI-powered rental agreement platform for India. Modern, trustworthy, accessible. Blue conveys trust, amber accent for CTAs and highlights.',
            },
        };
        const brand = brandKits[brandName.toLowerCase()];
        const brandInfo = brand
            ? `## Known Brand: ${brandName}
Colors: ${JSON.stringify(brand.colors, null, 2)}
Fonts: ${brand.fonts.join(', ')}
Notes: ${brand.description}`
            : `## Custom Brand: ${brandName}
No predefined brand kit found for "${brandName}". Please provide:
- Primary and secondary brand colors (hex codes)
- Brand fonts
- Brand guidelines or style notes

For now, I'll set up a neutral template that you can customize.`;
        return {
            messages: [
                {
                    role: 'user',
                    content: {
                        type: 'text',
                        text: `Apply the "${brandName}" brand kit to the current Photoshop document.

${brandInfo}

## Workflow

### Step 1: Audit Current Document
- Get document info to understand current state
- List all layers to see what we're working with
- Identify text layers, shape layers, and background

### Step 2: Apply Brand Colors
${brand ? `- Set background or primary areas to ${Object.entries(brand.colors).map(([k, v]) => `${k}: ${v}`).join(', ')}
- Update shape layers to use brand colors
- Ensure color consistency across all elements` : '- Wait for brand color input from user'}

### Step 3: Apply Brand Typography
${brand ? `- Update all text layers to use brand fonts: ${brand.fonts.join(', ')}
- Maintain existing size hierarchy but switch to brand fonts
- Apply proper font weights (bold for headlines, regular for body)` : '- Wait for font input from user'}

### Step 4: Brand Consistency Check
- Verify all colors match the brand palette
- Check font consistency across all text layers
- Ensure adequate contrast between text and backgrounds
- Verify brand guidelines are followed

### Step 5: Add Brand Elements (if applicable)
- Add brand color accents or decorative elements if appropriate
- Ensure the design feels cohesive with the brand identity
- Don't overpower the content - brand elements should support, not dominate

Apply these changes using the available Photoshop tools.`,
                    },
                },
            ],
        };
    });
    server.registerPrompt('photo-edit', {
        description: 'Guided photo editing workflow in Photoshop. Provides step-by-step guidance based on your editing intent.',
        argsSchema: {
            intent: z.string().describe("What you want to achieve, e.g., 'make it look vintage', 'enhance colors', 'remove background', 'portrait retouch', 'HDR effect'"),
        },
    }, async ({ intent }) => {
        const intentLower = intent.toLowerCase();
        let workflow;
        if (intentLower.includes('vintage') || intentLower.includes('retro')) {
            workflow = `## Vintage/Retro Photo Edit

### Step 1: Base Adjustment
- Slightly reduce contrast with brightness/contrast adjustment
- Shift color balance: warm up shadows (add yellow/red), cool highlights slightly
- Reduce overall saturation by 15-25%

### Step 2: Color Grading
- Add a solid color layer (#704214, warm sepia) set to Color blend mode at 15-25% opacity
- Alternatively use hue/saturation to shift blues toward teal and reds toward orange
- Fade the blacks: use Levels/Curves to lift the black point (output levels: 20-40 minimum)

### Step 3: Texture & Grain
- Add film grain using noise filter (Gaussian, 3-8%, monochromatic)
- Optionally add a light leak effect: gradient of warm orange/yellow, set to Screen at 20-40%
- Add subtle vignette: dark edges using a feathered elliptical selection

### Step 4: Final Touch
- Add slight Gaussian blur (0.3-0.5px) for that soft film look
- Boost warmth slightly in final color balance
- Reduce sharpness compared to modern look`;
        }
        else if (intentLower.includes('enhance') || intentLower.includes('color') || intentLower.includes('vibrant')) {
            workflow = `## Color Enhancement Edit

### Step 1: Exposure Correction
- Analyze the histogram - adjust levels to use full tonal range
- Set black point and white point using Levels
- Adjust midtones for proper brightness

### Step 2: Contrast & Clarity
- Apply S-curve with Curves for punch (darken shadows, lighten highlights)
- Duplicate layer > High Pass (2-4px) > Overlay at 30-50% for local contrast/clarity
- Be careful not to clip highlights or crush shadows

### Step 3: Color Boost
- Use Hue/Saturation: boost saturation selectively by color range (not globally)
- Blues and greens typically can handle +15-25 saturation
- Skin tones: be conservative, +5-10 max
- Use Vibrance (if available) instead of saturation for more natural results

### Step 4: Selective Enhancement
- Identify the hero subject/area
- Create a subtle vignette to draw attention to center
- Dodge (lighten) highlights on subject, burn (darken) surroundings
- Use Soft Light dodge & burn on a 50% gray layer for non-destructive editing

### Step 5: Final Polish
- Sharpen: High Pass (1-2px) > Overlay for crisp detail
- Final Levels check - ensure no clipping
- Check on different zoom levels`;
        }
        else if (intentLower.includes('background') || intentLower.includes('remove bg') || intentLower.includes('cutout')) {
            workflow = `## Background Removal / Replacement

### Step 1: Selection
- Use Select Subject (AI-based) for a quick initial selection
- Refine with Select and Mask for edge quality
- For hair/fur: use Refine Edge Brush in Select and Mask dialog
- For clean edges (products/objects): Pen Tool for precision

### Step 2: Edge Refinement
- Feather: 0.5-1px for natural edges
- Contract selection by 1px to avoid fringing
- Check edges at 100% zoom for halos or artifacts
- Use Decontaminate Colors option for color fringing

### Step 3: Mask Application
- Apply as layer mask (non-destructive)
- Paint on mask with black/white brush to fine-tune edges
- Use a soft brush at 50% opacity for semi-transparent areas
- Check mask on different colored backgrounds (toggle)

### Step 4: Background Treatment
- For transparent: export as PNG with transparency
- For solid color: add solid color layer below subject
- For new background: place image below subject, match lighting/color temperature
- Add subtle shadow below subject for grounding (drop shadow or painted shadow)

### Step 5: Edge Blending
- If new background: match color temperature between subject and background
- Add subtle light wrap: duplicate background, Gaussian blur, clip to subject, Screen mode at low opacity
- Check edges one final time at multiple zoom levels`;
        }
        else if (intentLower.includes('portrait') || intentLower.includes('retouch') || intentLower.includes('skin')) {
            workflow = `## Portrait Retouching

### Step 1: Blemish Removal
- Duplicate the base layer for non-destructive editing
- Use Clone Stamp or Healing Brush for spots, blemishes, stray hairs
- Work at 100% zoom, small brush, sample nearby clean skin
- Don't over-clean: some texture is natural

### Step 2: Skin Smoothing
- Frequency Separation technique:
  1. Duplicate layer twice (name: Low Freq, High Freq)
  2. Low Freq: Gaussian Blur 6-10px
  3. High Freq: Apply Image (subtract Low Freq, scale 2, offset 128) > Linear Light blend
  4. Paint/blur on Low Freq for tone, leave High Freq for texture detail
- Alternative: Duplicate > Gaussian Blur (3-5px) > mask, paint on skin areas only

### Step 3: Dodge & Burn
- New layer > fill 50% gray > Soft Light blend mode
- Dodge (paint white, 5-10% opacity): under eyes, bridge of nose, forehead center, chin
- Burn (paint black, 5-10% opacity): jawline, nose sides, temples, neck shadow
- Build up gradually with multiple light strokes

### Step 4: Eye Enhancement
- Brighten whites: select whites, Curves to lighten slightly
- Boost iris: select iris, add saturation +10-15, slight contrast boost
- Sharpen eyes: High Pass (1px) > Overlay, masked to eyes only
- Subtle catchlight enhancement if needed

### Step 5: Color & Tone
- Adjust overall color balance for pleasing skin tones
- Warm up slightly if needed (skin looks better warm)
- Final contrast adjustment - gentle S-curve
- Add subtle warmth to highlights, cool tone to shadows`;
        }
        else {
            workflow = `## General Photo Edit: ${intent}

### Step 1: Assess the Image
- Get document info and examine the current state
- Identify what needs to change to achieve: "${intent}"
- Plan the editing approach

### Step 2: Basic Corrections
- Adjust exposure/brightness to optimal levels
- Correct white balance if needed
- Fix any obvious issues (straighten horizon, crop)

### Step 3: Apply Main Effect
- Work toward the goal: "${intent}"
- Use appropriate adjustment layers (Curves, Levels, Hue/Saturation, Color Balance)
- Apply filters or effects as needed
- Reference the blend modes guide (ps://design/blend-modes) for creative effects

### Step 4: Refinement
- Fine-tune the effect intensity
- Mask adjustments to specific areas if needed
- Check for any artifacts or unwanted side effects

### Step 5: Final Output
- Sharpen appropriately for output medium
- Check at 100% zoom for quality
- Export at appropriate format and quality`;
        }
        return {
            messages: [
                {
                    role: 'user',
                    content: {
                        type: 'text',
                        text: `Edit the current photo in Photoshop. Goal: ${intent}

${workflow}

Execute each step using the available Photoshop tools. Apply the edits, don't just describe them.`,
                    },
                },
            ],
        };
    });
}
//# sourceMappingURL=create-design.js.map