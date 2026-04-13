export interface DesignIntent {
  action: 'create' | 'modify' | 'export' | 'schedule' | 'question' | 'brand_update' | 'template_browse';
  designType: string | null;
  subject: string;
  style: string | null;
  mood: string | null;
  colorPreference: string | null;
  textContent: {
    headline: string | null;
    subheadline: string | null;
    body: string | null;
    cta: string | null;
  };
  modifications: string[];
  exportFormat: string | null;
  scheduleInfo: {
    frequency: string | null;
    time: string | null;
    day: string | null;
  };
  customDimensions: { width: number | null; height: number | null } | null;
  referenceDescription: string | null;
  confidence: number;
}

export interface DesignSpecification {
  meta: {
    title: string;
    description: string;
    designType: string;
    width: number;
    height: number;
    unit: string;
  };
  canvas: {
    background: {
      type: 'solid' | 'gradient' | 'image' | 'pattern';
      color?: string;
      gradient?: {
        type: 'linear' | 'radial';
        angle: number;
        stops: { color: string; position: number }[];
      };
      imageUrl?: string;
      opacity?: number;
      blur?: number;
      overlay?: { color: string; opacity: number };
    };
  };
  elements: DesignElement[];
  colorPalette: string[];
  typography: {
    heading: { fontFamily: string; weight: number };
    subheading: { fontFamily: string; weight: number };
    body: { fontFamily: string; weight: number };
  };
  grid?: {
    columns: number;
    rows: number;
    gutterX: number;
    gutterY: number;
    marginX: number;
    marginY: number;
  };
}

export interface DesignElement {
  id: string;
  type: 'text' | 'shape' | 'image' | 'icon' | 'line' | 'group';
  name: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  rotation: number;
  opacity: number;
  zIndex: number;
  text?: TextProperties;
  shape?: ShapeProperties;
  image?: ImageProperties;
  line?: LineProperties;
  icon?: IconProperties;
  animation?: AnimationProperties | null;
}

export interface TextProperties {
  content: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  fontStyle: 'normal' | 'italic';
  textAlign: 'left' | 'center' | 'right';
  verticalAlign: 'top' | 'middle' | 'bottom';
  color: string;
  lineHeight: number;
  letterSpacing: number;
  textTransform: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  textDecoration: 'none' | 'underline' | 'line-through';
  textShadow?: { color: string; offsetX: number; offsetY: number; blur: number } | null;
  maxLines?: number | null;
  overflow?: 'visible' | 'hidden' | 'ellipsis';
}

export interface ShapeProperties {
  shapeType: 'rectangle' | 'circle' | 'ellipse' | 'triangle' | 'polygon' | 'star' | 'custom';
  fill: string | { type: 'gradient'; angle: number; stops: { color: string; position: number }[] };
  stroke?: { color: string; width: number } | null;
  borderRadius: number | number[];
  shadow?: { color: string; offsetX: number; offsetY: number; blur: number; spread: number } | null;
  sides?: number;
  points?: number;
}

export interface ImageProperties {
  src: string;
  alt: string;
  fit: 'cover' | 'contain' | 'fill';
  borderRadius: number;
  border?: { color: string; width: number } | null;
  shadow?: { color: string; offsetX: number; offsetY: number; blur: number; spread: number } | null;
  filters?: {
    brightness: number;
    contrast: number;
    saturation: number;
    blur: number;
    grayscale: number;
  };
}

export interface LineProperties {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  strokeWidth: number;
  strokeDasharray?: string | null;
}

export interface IconProperties {
  name: string;
  color: string;
  size: number;
  strokeWidth: number;
}

export interface AnimationProperties {
  type: 'fadeIn' | 'slideUp' | 'slideDown' | 'slideLeft' | 'slideRight' | 'scaleIn' | 'bounce' | 'none';
  duration: number;
  delay: number;
  easing: 'ease' | 'ease-in' | 'ease-out' | 'ease-in-out';
}

export interface BrandContext {
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  colors: string[];
  headingFont: string;
  bodyFont: string;
  style: string;
  tone: string;
  industry: string | null;
  guidelines: string | null;
  logoUrl: string | null;
}
