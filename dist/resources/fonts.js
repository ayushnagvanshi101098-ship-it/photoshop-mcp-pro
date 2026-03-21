/**
 * Font catalog resources for Photoshop MCP Pro.
 * 24 curated font pairings across 12 design moods (2 pairings per mood).
 * All font names are exact Google Fonts names.
 */
export const FONT_CATALOG = {
    professional: {
        pairings: [
            {
                display: { name: 'Inter', weight: 'Bold', source: 'google-fonts' },
                body: { name: 'Source Sans 3', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Clean, modern, highly legible — the corporate standard',
            },
            {
                display: { name: 'Libre Baskerville', weight: 'Bold', source: 'google-fonts' },
                body: { name: 'Lato', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Authoritative serif headline with crisp sans body — boardroom-ready',
            },
        ],
        avoid: ['Papyrus', 'Comic Sans MS', 'Lobster', 'Pacifico', 'Righteous'],
    },
    energetic: {
        pairings: [
            {
                display: { name: 'Bebas Neue', weight: 'Regular', source: 'google-fonts' },
                body: { name: 'Barlow', weight: 'Medium', source: 'google-fonts' },
                vibe: 'Punchy all-caps display with sporty condensed body — built for motion',
            },
            {
                display: { name: 'Black Han Sans', weight: 'Regular', source: 'google-fonts' },
                body: { name: 'Nunito', weight: 'SemiBold', source: 'google-fonts' },
                vibe: 'Heavy weight impact with rounded friendly body — bold energy without aggression',
            },
        ],
        avoid: ['Lora', 'Cormorant Garamond', 'EB Garamond', 'Playfair Display', 'Crimson Text'],
    },
    elegant: {
        pairings: [
            {
                display: { name: 'Cormorant Garamond', weight: 'Light', source: 'google-fonts' },
                body: { name: 'Jost', weight: 'Light', source: 'google-fonts' },
                vibe: 'High-contrast editorial serif with refined geometric body — fashion-forward',
            },
            {
                display: { name: 'Playfair Display', weight: 'Bold', source: 'google-fonts' },
                body: { name: 'Raleway', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Classic editorial elegance — editorial, jewelry, luxury goods',
            },
        ],
        avoid: ['Oswald', 'Bebas Neue', 'Impact', 'Anton', 'Alfa Slab One'],
    },
    minimal: {
        pairings: [
            {
                display: { name: 'DM Sans', weight: 'Medium', source: 'google-fonts' },
                body: { name: 'DM Sans', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Single-family system — ultimate typographic restraint',
            },
            {
                display: { name: 'Space Grotesk', weight: 'SemiBold', source: 'google-fonts' },
                body: { name: 'IBM Plex Sans', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Geometric with quirky details — modern product design aesthetic',
            },
        ],
        avoid: ['Lobster', 'Dancing Script', 'Pacifico', 'Satisfy', 'Great Vibes'],
    },
    cyberpunk: {
        pairings: [
            {
                display: { name: 'Orbitron', weight: 'Bold', source: 'google-fonts' },
                body: { name: 'Exo 2', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Geometric, techy, futuristic — sci-fi interface energy',
            },
            {
                display: { name: 'Share Tech Mono', weight: 'Regular', source: 'google-fonts' },
                body: { name: 'Rajdhani', weight: 'Medium', source: 'google-fonts' },
                vibe: 'Terminal monospace display with angular bold body — hacker aesthetic',
            },
        ],
        avoid: ['Times New Roman', 'Georgia', 'EB Garamond', 'Palatino Linotype', 'Bodoni Moda'],
    },
    vintage: {
        pairings: [
            {
                display: { name: 'Alfa Slab One', weight: 'Regular', source: 'google-fonts' },
                body: { name: 'Lora', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Heavy slab serif headline with warm literary body — 1920s poster nostalgia',
            },
            {
                display: { name: 'Playfair Display SC', weight: 'Bold', source: 'google-fonts' },
                body: { name: 'Crimson Text', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Small caps elegance with classical book typography — timeless editorial',
            },
        ],
        avoid: ['Inter', 'DM Sans', 'Space Grotesk', 'Orbitron', 'Exo 2'],
    },
    bold: {
        pairings: [
            {
                display: { name: 'Anton', weight: 'Regular', source: 'google-fonts' },
                body: { name: 'Barlow Condensed', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Maximum impact condensed display — headlines that demand attention',
            },
            {
                display: { name: 'Oswald', weight: 'Bold', source: 'google-fonts' },
                body: { name: 'Open Sans', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Condensed Gothic display with universally legible body — street-level bold',
            },
        ],
        avoid: ['Cormorant Garamond', 'Tangerine', 'Great Vibes', 'Pinyon Script', 'Dancing Script'],
    },
    natural: {
        pairings: [
            {
                display: { name: 'Josefin Slab', weight: 'SemiBold', source: 'google-fonts' },
                body: { name: 'Merriweather', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Organic slab display with warm readable body — eco brand to farmers market',
            },
            {
                display: { name: 'Zilla Slab', weight: 'Bold', source: 'google-fonts' },
                body: { name: 'Nunito Sans', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Sturdy slab with gentle rounded body — honest and grounded',
            },
        ],
        avoid: ['Orbitron', 'Share Tech Mono', 'Audiowide', 'Teko', 'Chakra Petch'],
    },
    playful: {
        pairings: [
            {
                display: { name: 'Fredoka One', weight: 'Regular', source: 'google-fonts' },
                body: { name: 'Nunito', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Chunky rounded display with friendly rounded body — kids and lifestyle brands',
            },
            {
                display: { name: 'Baloo 2', weight: 'Bold', source: 'google-fonts' },
                body: { name: 'Quicksand', weight: 'Medium', source: 'google-fonts' },
                vibe: 'Bubbly playful weight with soft geometric body — approachable and fun',
            },
        ],
        avoid: ['Anton', 'Oswald', 'Bebas Neue', 'Libre Baskerville', 'EB Garamond'],
    },
    luxury: {
        pairings: [
            {
                display: { name: 'Bodoni Moda', weight: 'Regular', source: 'google-fonts' },
                body: { name: 'Montserrat', weight: 'Light', source: 'google-fonts' },
                vibe: 'High-contrast Didone with premium geometric body — haute couture and jewelry',
            },
            {
                display: { name: 'Cormorant', weight: 'Light', source: 'google-fonts' },
                body: { name: 'EB Garamond', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Whisper-thin classical serif — luxury that whispers rather than shouts',
            },
        ],
        avoid: ['Comic Sans MS', 'Lobster', 'Fredoka One', 'Pacifico', 'Chewy'],
    },
    warm: {
        pairings: [
            {
                display: { name: 'Rokkitt', weight: 'Bold', source: 'google-fonts' },
                body: { name: 'Source Serif 4', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Warm slab headline with cozy literary body — coffee shop and artisan feel',
            },
            {
                display: { name: 'Arvo', weight: 'Bold', source: 'google-fonts' },
                body: { name: 'Lora', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Sturdy geometric slab with flowing serif body — handcrafted warmth',
            },
        ],
        avoid: ['Share Tech Mono', 'Orbitron', 'Rajdhani', 'Audiowide', 'Roboto Mono'],
    },
    cool: {
        pairings: [
            {
                display: { name: 'Outfit', weight: 'SemiBold', source: 'google-fonts' },
                body: { name: 'Work Sans', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Clean contemporary display with calm neutral body — tech startup and fintech',
            },
            {
                display: { name: 'Manrope', weight: 'Bold', source: 'google-fonts' },
                body: { name: 'IBM Plex Mono', weight: 'Regular', source: 'google-fonts' },
                vibe: 'Modern humanist display with monospace body — developer tools and SaaS products',
            },
        ],
        avoid: ['Fredoka One', 'Baloo 2', 'Pacifico', 'Lobster', 'Righteous'],
    },
};
const fontResourceContent = JSON.stringify(FONT_CATALOG, null, 2);
export function registerFontResources(server) {
    server.resource('font-catalog', 'ps://design/fonts', {
        description: '24 curated font pairings across 12 design moods (professional, energetic, elegant, minimal, cyberpunk, vintage, bold, natural, playful, luxury, warm, cool). 2 pairings per mood with display/body specs, vibe description, and fonts to avoid. All names are exact Google Fonts names.',
    }, async (uri) => {
        return {
            contents: [
                {
                    uri: uri.href,
                    mimeType: 'application/json',
                    text: fontResourceContent,
                },
            ],
        };
    });
}
//# sourceMappingURL=fonts.js.map