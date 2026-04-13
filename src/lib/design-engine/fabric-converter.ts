import { DesignSpecification, DesignElement } from '@/types/design';

/**
 * Converts DesignSpecification to Fabric.js JSON format
 * for interactive editing on the frontend canvas.
 */
export function specToFabricJSON(spec: DesignSpecification): object {
  const objects: any[] = [];

  // Background
  const bg = spec.canvas.background;
  let backgroundColor = '#FFFFFF';
  if (bg.type === 'solid') {
    backgroundColor = bg.color || '#FFFFFF';
  }

  // If gradient background, add a rect
  if (bg.type === 'gradient' && bg.gradient) {
    objects.push({
      type: 'rect',
      left: 0,
      top: 0,
      width: spec.meta.width,
      height: spec.meta.height,
      fill: fabricGradient(bg.gradient, spec.meta.width, spec.meta.height),
      selectable: false,
      evented: false,
      name: 'background-gradient',
    });
  }

  // If image background, add an image object
  if (bg.type === 'image' && bg.imageUrl) {
    objects.push({
      type: 'image',
      src: bg.imageUrl,
      left: 0,
      top: 0,
      width: spec.meta.width,
      height: spec.meta.height,
      selectable: false,
      evented: false,
      opacity: bg.opacity || 1,
      name: 'background-image',
    });
    // Overlay
    if (bg.overlay) {
      objects.push({
        type: 'rect',
        left: 0,
        top: 0,
        width: spec.meta.width,
        height: spec.meta.height,
        fill: bg.overlay.color,
        opacity: bg.overlay.opacity,
        selectable: false,
        evented: false,
        name: 'background-overlay',
      });
    }
  }

  // Elements
  const sorted = [...spec.elements].sort((a, b) => a.zIndex - b.zIndex);
  for (const el of sorted) {
    const fabricObj = elementToFabric(el);
    if (fabricObj) objects.push(fabricObj);
  }

  return {
    version: '6.0.0',
    objects,
    background: backgroundColor,
    width: spec.meta.width,
    height: spec.meta.height,
  };
}

function elementToFabric(el: DesignElement): any {
  const base = {
    left: el.position.x,
    top: el.position.y,
    width: el.size.width,
    height: el.size.height,
    angle: el.rotation || 0,
    opacity: el.opacity,
    name: el.name,
    id: el.id,
  };

  switch (el.type) {
    case 'text': {
      if (!el.text) return null;
      const t = el.text;
      return {
        ...base,
        type: 'textbox',
        text: t.content,
        fontFamily: t.fontFamily,
        fontSize: t.fontSize,
        fontWeight: String(t.fontWeight),
        fontStyle: t.fontStyle,
        textAlign: t.textAlign,
        fill: t.color,
        lineHeight: t.lineHeight || 1.4,
        charSpacing: (t.letterSpacing || 0) * 10,
        textTransform: t.textTransform,
        underline: t.textDecoration === 'underline',
        linethrough: t.textDecoration === 'line-through',
        shadow: t.textShadow ? `${t.textShadow.color} ${t.textShadow.offsetX}px ${t.textShadow.offsetY}px ${t.textShadow.blur}px` : undefined,
      };
    }

    case 'shape': {
      if (!el.shape) return null;
      const s = el.shape;
      const fill = typeof s.fill === 'string' ? s.fill : fabricGradient(s.fill, el.size.width, el.size.height);
      const stroke = s.stroke?.color;
      const strokeWidth = s.stroke?.width || 0;
      const shadow = s.shadow ? {
        color: s.shadow.color,
        offsetX: s.shadow.offsetX,
        offsetY: s.shadow.offsetY,
        blur: s.shadow.blur,
      } : undefined;

      switch (s.shapeType) {
        case 'rectangle':
          return {
            ...base,
            type: 'rect',
            fill,
            stroke,
            strokeWidth,
            rx: Array.isArray(s.borderRadius) ? s.borderRadius[0] : s.borderRadius,
            ry: Array.isArray(s.borderRadius) ? s.borderRadius[0] : s.borderRadius,
            shadow,
          };
        case 'circle':
          return {
            ...base,
            type: 'circle',
            radius: Math.min(el.size.width, el.size.height) / 2,
            fill,
            stroke,
            strokeWidth,
            shadow,
          };
        case 'ellipse':
          return {
            ...base,
            type: 'ellipse',
            rx: el.size.width / 2,
            ry: el.size.height / 2,
            fill,
            stroke,
            strokeWidth,
            shadow,
          };
        case 'triangle':
          return {
            ...base,
            type: 'triangle',
            fill,
            stroke,
            strokeWidth,
            shadow,
          };
        default:
          return {
            ...base,
            type: 'rect',
            fill,
            stroke,
            strokeWidth,
            shadow,
          };
      }
    }

    case 'image': {
      if (!el.image) return null;
      return {
        ...base,
        type: 'image',
        src: el.image.src,
        crossOrigin: 'anonymous',
        shadow: el.image.shadow ? {
          color: el.image.shadow.color,
          offsetX: el.image.shadow.offsetX,
          offsetY: el.image.shadow.offsetY,
          blur: el.image.shadow.blur,
        } : undefined,
      };
    }

    case 'line': {
      if (!el.line) return null;
      return {
        type: 'line',
        x1: el.line.x1 + el.position.x,
        y1: el.line.y1 + el.position.y,
        x2: el.line.x2 + el.position.x,
        y2: el.line.y2 + el.position.y,
        stroke: el.line.stroke,
        strokeWidth: el.line.strokeWidth,
        strokeDashArray: el.line.strokeDasharray?.split(',').map(Number) || undefined,
        opacity: el.opacity,
        name: el.name,
        id: el.id,
      };
    }

    default:
      return null;
  }
}

function fabricGradient(gradient: any, width: number, height: number) {
  // Simplified gradient conversion for Fabric.js
  return {
    type: gradient.type,
    coords: {
      x1: 0,
      y1: 0,
      x2: gradient.type === 'linear' ? width : 0,
      y2: gradient.type === 'linear' ? 0 : height,
    },
    colorStops: gradient.stops.map((s: any) => ({
      offset: s.position,
      color: s.color,
    })),
  };
}
