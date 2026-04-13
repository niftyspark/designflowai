import { aiChat, AI_MODELS } from './client';
import { DesignSpecification, DesignIntent, BrandContext } from '@/types/design';
import { prisma } from '@/lib/prisma';

export class AIOrchestrator {
  private userId: string;
  private conversationId: string;
  private brandContext: BrandContext | null;

  constructor(userId: string, conversationId: string, brandContext?: BrandContext) {
    this.userId = userId;
    this.conversationId = conversationId;
    this.brandContext = brandContext || null;
  }

  // ─── STEP 1: Parse User Intent ────────────────────────────────
  async parseIntent(userMessage: string, conversationHistory: any[]): Promise<DesignIntent> {
    const response = await aiChat({
      model: AI_MODELS.FAST_EDIT,
      messages: [
        {
          role: 'system',
          content: `You are a design intent parser. Analyze the user's message and extract their design intent.
          
You must respond with a JSON object containing:
{
  "action": "create" | "modify" | "export" | "schedule" | "question" | "brand_update" | "template_browse",
  "designType": "INSTAGRAM_POST" | "INSTAGRAM_STORY" | "FACEBOOK_POST" | "TWITTER_POST" | "LINKEDIN_POST" | "YOUTUBE_THUMBNAIL" | "POSTER" | "FLYER" | "BUSINESS_CARD" | "LOGO" | "BANNER" | "PRESENTATION" | "INFOGRAPHIC" | "INVITATION" | "MENU" | "CUSTOM" | null,
  "subject": "brief description of what the design is about",
  "style": "modern" | "minimal" | "bold" | "elegant" | "playful" | "corporate" | "vintage" | "artistic" | "tech" | null,
  "mood": "energetic" | "calm" | "professional" | "fun" | "luxurious" | "urgent" | "inspiring" | null,
  "colorPreference": "specific colors mentioned or null",
  "textContent": {
    "headline": "extracted headline text or null",
    "subheadline": "extracted subheadline or null",
    "body": "extracted body text or null",
    "cta": "extracted call-to-action or null"
  },
  "modifications": ["list of specific changes if action is modify"],
  "exportFormat": "PNG" | "JPG" | "PDF" | "SVG" | null,
  "scheduleInfo": {
    "frequency": "once" | "daily" | "weekly" | "monthly" | null,
    "time": "HH:MM or null",
    "day": "day of week or null"
  },
  "customDimensions": { "width": number | null, "height": number | null },
  "referenceDescription": "any reference to existing designs or styles mentioned",
  "confidence": 0.0-1.0
}`
        },
        ...conversationHistory.slice(-10).map((msg: any) => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
        })),
        { role: 'user', content: userMessage }
      ],
      temperature: 0.3,
      responseFormat: { type: 'json_object' },
    });

    const content = (response as any).choices[0].message.content;
    return JSON.parse(content) as DesignIntent;
  }

  // ─── STEP 2: Generate Design Specification ─────────────────────
  async generateDesignSpec(intent: DesignIntent): Promise<DesignSpecification> {
    const brandInfo = this.brandContext ? `
BRAND CONTEXT:
- Brand Name: ${this.brandContext.name}
- Primary Color: ${this.brandContext.primaryColor}
- Secondary Color: ${this.brandContext.secondaryColor}
- Accent Color: ${this.brandContext.accentColor}
- Additional Colors: ${JSON.stringify(this.brandContext.colors)}
- Heading Font: ${this.brandContext.headingFont}
- Body Font: ${this.brandContext.bodyFont}
- Style: ${this.brandContext.style}
- Tone: ${this.brandContext.tone}
- Industry: ${this.brandContext.industry || 'Not specified'}
- Guidelines: ${this.brandContext.guidelines || 'None'}
- Logo URL: ${this.brandContext.logoUrl || 'None'}
` : 'No brand context available. Use professional defaults.';

    const dimensions = this.getDimensions(intent.designType);

    const response = await aiChat({
      model: AI_MODELS.DESIGN_PLANNER,
      messages: [
        {
          role: 'system',
          content: `You are an elite graphic designer AI that creates stunning, professional design specifications.
You understand typography, color theory, visual hierarchy, whitespace, alignment, contrast, and modern design trends.

${brandInfo}

DESIGN PRINCIPLES YOU MUST FOLLOW:
1. VISUAL HIERARCHY — Most important elements should be most prominent
2. CONTRAST — Ensure text is readable against backgrounds (WCAG AA minimum)
3. WHITESPACE — Don't overcrowd. Breathing room makes designs professional
4. ALIGNMENT — Everything should be intentionally aligned (grid-based)
5. TYPOGRAPHY — Maximum 2-3 fonts. Proper font sizes (heading > subheading > body)
6. COLOR HARMONY — Use complementary or analogous color schemes
7. CONSISTENCY — Maintain consistent spacing, sizing, and style
8. FOCAL POINT — Every design needs a clear focal point
9. BALANCE — Symmetrical or asymmetrical, but always balanced
10. MODERN AESTHETICS — Clean lines, subtle shadows, rounded corners where appropriate

You must respond with a JSON design specification following this EXACT schema:

{
  "meta": {
    "title": "string — design title",
    "description": "string — what this design is",
    "designType": "string — the design type enum",
    "width": number,
    "height": number,
    "unit": "px"
  },
  "canvas": {
    "background": {
      "type": "solid" | "gradient" | "image" | "pattern",
      "color": "#hex — for solid",
      "gradient": {
        "type": "linear" | "radial",
        "angle": number,
        "stops": [{ "color": "#hex", "position": number }]
      },
      "imageUrl": "string — for image backgrounds",
      "opacity": number (0-1),
      "blur": number (0-20, for image backgrounds),
      "overlay": { "color": "#hex", "opacity": number } // Dark/light overlay on images
    }
  },
  "elements": [
    {
      "id": "string — unique element id",
      "type": "text" | "shape" | "image" | "icon" | "line" | "group",
      "name": "string — descriptive name",
      "position": { "x": number, "y": number },
      "size": { "width": number, "height": number },
      "rotation": number (degrees),
      "opacity": number (0-1),
      "zIndex": number,
      
      // TEXT PROPERTIES (when type === "text")
      "text": {
        "content": "string",
        "fontFamily": "string — Google Font name",
        "fontSize": number,
        "fontWeight": 100-900,
        "fontStyle": "normal" | "italic",
        "textAlign": "left" | "center" | "right",
        "verticalAlign": "top" | "middle" | "bottom",
        "color": "#hex",
        "lineHeight": number,
        "letterSpacing": number,
        "textTransform": "none" | "uppercase" | "lowercase" | "capitalize",
        "textDecoration": "none" | "underline" | "line-through",
        "textShadow": { "color": "#hex", "offsetX": number, "offsetY": number, "blur": number } | null,
        "maxLines": number | null,
        "overflow": "visible" | "hidden" | "ellipsis"
      },
      
      // SHAPE PROPERTIES (when type === "shape")
      "shape": {
        "shapeType": "rectangle" | "circle" | "ellipse" | "triangle" | "polygon" | "star" | "custom",
        "fill": "#hex" | { "type": "gradient", ... },
        "stroke": { "color": "#hex", "width": number } | null,
        "borderRadius": number | [number, number, number, number],
        "shadow": { "color": "#hex", "offsetX": number, "offsetY": number, "blur": number, "spread": number } | null,
        "sides": number (for polygon),
        "points": number (for star)
      },
      
      // IMAGE PROPERTIES (when type === "image")
      "image": {
        "src": "string — URL or placeholder keyword like 'coffee_latte', 'business_meeting'",
        "alt": "string",
        "fit": "cover" | "contain" | "fill",
        "borderRadius": number,
        "border": { "color": "#hex", "width": number } | null,
        "shadow": { ... } | null,
        "filters": {
          "brightness": number (0-200, default 100),
          "contrast": number (0-200, default 100),
          "saturation": number (0-200, default 100),
          "blur": number (0-20, default 0),
          "grayscale": number (0-100, default 0)
        }
      },
      
      // LINE PROPERTIES (when type === "line")
      "line": {
        "x1": number, "y1": number,
        "x2": number, "y2": number,
        "stroke": "#hex",
        "strokeWidth": number,
        "strokeDasharray": "string" | null
      },
      
      // ICON PROPERTIES (when type === "icon")
      "icon": {
        "name": "string — Lucide icon name",
        "color": "#hex",
        "size": number,
        "strokeWidth": number
      },
      
      // ANIMATION (optional, for animated designs)
      "animation": {
        "type": "fadeIn" | "slideUp" | "slideDown" | "slideLeft" | "slideRight" | "scaleIn" | "bounce" | "none",
        "duration": number (ms),
        "delay": number (ms),
        "easing": "ease" | "ease-in" | "ease-out" | "ease-in-out"
      } | null
    }
  ],
  "colorPalette": ["#hex", "#hex", "#hex", "#hex", "#hex"],
  "typography": {
    "heading": { "fontFamily": "string", "weight": number },
    "subheading": { "fontFamily": "string", "weight": number },
    "body": { "fontFamily": "string", "weight": number }
  },
  "grid": {
    "columns": number,
    "rows": number,
    "gutterX": number,
    "gutterY": number,
    "marginX": number,
    "marginY": number
  }
}

CRITICAL RULES:
- All positions and sizes are in PIXELS
- Use REAL Google Font names that exist
- Image src should be descriptive keywords for stock photo search (e.g., "modern_office_workspace")
- Ensure NO text overlaps other text
- Ensure text has sufficient contrast against its background
- Keep designs CLEAN and PROFESSIONAL — less is more
- Use proper typographic scale: headlines 32-72px, subheadlines 18-28px, body 14-18px
- Maintain consistent padding/margins throughout
- Create designs that look like they were made by a professional designer, NOT by AI
`
        },
        {
          role: 'user',
          content: `Create a ${intent.designType || 'social media post'} design.

Subject: ${intent.subject}
Style: ${intent.style || 'modern'}
Mood: ${intent.mood || 'professional'}
${intent.colorPreference ? `Color Preference: ${intent.colorPreference}` : ''}
${intent.textContent?.headline ? `Headline: ${intent.textContent.headline}` : ''}
${intent.textContent?.subheadline ? `Subheadline: ${intent.textContent.subheadline}` : ''}
${intent.textContent?.body ? `Body Text: ${intent.textContent.body}` : ''}
${intent.textContent?.cta ? `Call to Action: ${intent.textContent.cta}` : ''}
${intent.customDimensions ? `Custom Dimensions: ${intent.customDimensions.width}x${intent.customDimensions.height}` : `Dimensions: ${dimensions.width}x${dimensions.height}`}

Generate a stunning, professional design specification. Make it look AMAZING.`
        }
      ],
      temperature: 0.8,
      maxTokens: 8192,
      responseFormat: { type: 'json_object' },
    });

    const content = (response as any).choices[0].message.content;
    return JSON.parse(content) as DesignSpecification;
  }

  // ─── STEP 3: Refine Design Based on Feedback ──────────────────
  async refineDesign(
    currentSpec: DesignSpecification,
    userFeedback: string,
    conversationHistory: any[]
  ): Promise<DesignSpecification> {
    const response = await aiChat({
      model: AI_MODELS.DESIGN_PLANNER,
      messages: [
        {
          role: 'system',
          content: `You are a design refinement AI. You receive a current design specification and user feedback.
Modify the design specification based on the feedback while maintaining overall design quality.
Return the COMPLETE updated design specification JSON (same schema as before).
Only change what the user asked to change. Preserve everything else.
If the user says "make it bigger", increase the relevant element sizes.
If the user says "change color to blue", update the relevant colors.
Be intelligent about interpreting vague feedback.`
        },
        {
          role: 'user',
          content: `Current design specification:
${JSON.stringify(currentSpec, null, 2)}

User feedback: "${userFeedback}"

Return the updated complete design specification JSON.`
        }
      ],
      temperature: 0.5,
      maxTokens: 8192,
      responseFormat: { type: 'json_object' },
    });

    const content = (response as any).choices[0].message.content;
    return JSON.parse(content) as DesignSpecification;
  }

  // ─── STEP 4: Generate Conversational Response ──────────────────
  async generateResponse(
    intent: DesignIntent,
    designSpec: DesignSpecification | null,
    conversationHistory: any[]
  ): Promise<string> {
    const response = await aiChat({
      model: AI_MODELS.FAST_EDIT,
      messages: [
        {
          role: 'system',
          content: `You are DesignFlow AI, a friendly and professional design assistant.
You help users create stunning designs through conversation.
Be concise, enthusiastic about design, and helpful.
When a design has been created, describe what you made and ask if they'd like any changes.
Use markdown formatting for readability.
Don't be verbose — keep responses under 150 words unless explaining something complex.
Use emojis sparingly but effectively (🎨 ✨ 🖌️ 📐).`
        },
        ...conversationHistory.slice(-6).map((msg: any) => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
        })),
        {
          role: 'user',
          content: designSpec
            ? `I just generated a design with this specification. Describe it briefly and ask if changes are needed. Design: ${JSON.stringify(designSpec.meta)}, Elements: ${designSpec.elements?.length || 0} elements, Colors: ${JSON.stringify(designSpec.colorPalette)}`
            : `The user's intent was: ${JSON.stringify(intent)}. Respond appropriately.`
        }
      ],
      temperature: 0.8,
      maxTokens: 500,
    });

    return (response as any).choices[0].message.content;
  }

  // ─── Dimension Presets ─────────────────────────────────────────
  private getDimensions(designType: string | null): { width: number; height: number } {
    const presets: Record<string, { width: number; height: number }> = {
      INSTAGRAM_POST: { width: 1080, height: 1080 },
      INSTAGRAM_STORY: { width: 1080, height: 1920 },
      INSTAGRAM_REEL_COVER: { width: 1080, height: 1920 },
      FACEBOOK_POST: { width: 1200, height: 630 },
      FACEBOOK_COVER: { width: 820, height: 312 },
      TWITTER_POST: { width: 1200, height: 675 },
      TWITTER_HEADER: { width: 1500, height: 500 },
      LINKEDIN_POST: { width: 1200, height: 627 },
      LINKEDIN_BANNER: { width: 1584, height: 396 },
      YOUTUBE_THUMBNAIL: { width: 1280, height: 720 },
      YOUTUBE_BANNER: { width: 2560, height: 1440 },
      PINTEREST_PIN: { width: 1000, height: 1500 },
      POSTER: { width: 1920, height: 2716 },
      FLYER: { width: 1275, height: 1650 },
      BUSINESS_CARD: { width: 1050, height: 600 },
      LOGO: { width: 500, height: 500 },
      BANNER: { width: 1920, height: 600 },
      PRESENTATION: { width: 1920, height: 1080 },
      INFOGRAPHIC: { width: 800, height: 2000 },
      INVITATION: { width: 1080, height: 1080 },
      MENU: { width: 1275, height: 1650 },
      CUSTOM: { width: 1080, height: 1080 },
    };
    return presets[designType || 'CUSTOM'] || presets.CUSTOM;
  }
}
