import { DesignSpecification, DesignElement } from '@/types/design';

/**
 * Converts a DesignSpecification to SVG markup.
 * This is the core rendering engine that produces high-quality vector graphics.
 */
export class SVGRenderer {
  private spec: DesignSpecification;
  private svgParts: string[] = [];

  constructor(spec: DesignSpecification) {
    this.spec = spec;
  }

  render(): string {
    const { width, height } = this.spec.meta;
    
    this.svgParts = [];
    this.svgParts.push(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`);
    
    // Defs for gradients, filters, clip paths
    this.renderDefs();
    
    // Background
    this.renderBackground();
    
    // Elements sorted by zIndex
    const sortedElements = [...this.spec.elements].sort((a, b) => a.zIndex - b.zIndex);
    for (const element of sortedElements) {
      this.renderElement(element);
    }
    
    this.svgParts.push('</svg>');
    return this.svgParts.join('\n');
  }

  private renderDefs() {
    this.svgParts.push('<defs>');
    
    // Background gradient
    const bg = this.spec.canvas.background;
    if (bg.type === 'gradient' && bg.gradient) {
      const gradId = 'bg-gradient';
      if (bg.gradient.type === 'linear') {
        const angle = bg.gradient.angle || 0;
        const rad = (angle * Math.PI) / 180;
        const x1 = 50 - Math.sin(rad) * 50;
        const y1 = 50 + Math.cos(rad) * 50;
        const x2 = 50 + Math.sin(rad) * 50;
        const y2 = 50 - Math.cos(rad) * 50;
        this.svgParts.push(`<linearGradient id="${gradId}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">`);
      } else {
        this.svgParts.push(`<radialGradient id="${gradId}" cx="50%" cy="50%" r="50%">`);
      }
      for (const stop of bg.gradient.stops) {
        this.svgParts.push(`<stop offset="${stop.position * 100}%" stop-color="${stop.color}" />`);
      }
      this.svgParts.push(bg.gradient.type === 'linear' ? '</linearGradient>' : '</radialGradient>');
    }

    // Element gradients
    for (const el of this.spec.elements) {
      if (el.shape?.fill && typeof el.shape.fill === 'object') {
        const gradId = `grad-${el.id}`;
        const grad = el.shape.fill;
        const angle = grad.angle || 0;
        const rad = (angle * Math.PI) / 180;
        this.svgParts.push(`<linearGradient id="${gradId}" x1="${50 - Math.sin(rad) * 50}%" y1="${50 + Math.cos(rad) * 50}%" x2="${50 + Math.sin(rad) * 50}%" y2="${50 - Math.cos(rad) * 50}%">`);
        for (const stop of grad.stops) {
          this.svgParts.push(`<stop offset="${stop.position * 100}%" stop-color="${stop.color}" />`);
        }
        this.svgParts.push('</linearGradient>');
      }
    }

    // Shadow filters
    for (const el of this.spec.elements) {
      const shadow = el.shape?.shadow || el.image?.shadow;
      if (shadow) {
        this.svgParts.push(`
          <filter id="shadow-${el.id}" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="${shadow.offsetX}" dy="${shadow.offsetY}" stdDeviation="${shadow.blur}" flood-color="${shadow.color}" />
          </filter>
        `);
      }
      if (el.text?.textShadow) {
        const ts = el.text.textShadow;
        this.svgParts.push(`
          <filter id="text-shadow-${el.id}">
            <feDropShadow dx="${ts.offsetX}" dy="${ts.offsetY}" stdDeviation="${ts.blur}" flood-color="${ts.color}" />
          </filter>
        `);
      }
    }

    // Clip paths for rounded images
    for (const el of this.spec.elements) {
      if (el.type === 'image' && el.image?.borderRadius) {
        this.svgParts.push(`
          <clipPath id="clip-${el.id}">
            <rect x="${el.position.x}" y="${el.position.y}" width="${el.size.width}" height="${el.size.height}" rx="${el.image.borderRadius}" />
          </clipPath>
        `);
      }
    }

    this.svgParts.push('</defs>');
  }

  private renderBackground() {
    const { width, height } = this.spec.meta;
    const bg = this.spec.canvas.background;

    if (bg.type === 'solid') {
      this.svgParts.push(`<rect width="${width}" height="${height}" fill="${bg.color || '#FFFFFF'}" />`);
    } else if (bg.type === 'gradient') {
      this.svgParts.push(`<rect width="${width}" height="${height}" fill="url(#bg-gradient)" />`);
    } else if (bg.type === 'image') {
      this.svgParts.push(`<image href="${bg.imageUrl}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice" opacity="${bg.opacity || 1}" />`);
      if (bg.overlay) {
        this.svgParts.push(`<rect width="${width}" height="${height}" fill="${bg.overlay.color}" opacity="${bg.overlay.opacity}" />`);
      }
    }
  }

  private renderElement(el: DesignElement) {
    const transform = el.rotation ? `transform="rotate(${el.rotation} ${el.position.x + el.size.width / 2} ${el.position.y + el.size.height / 2})"` : '';
    const opacity = el.opacity < 1 ? `opacity="${el.opacity}"` : '';

    switch (el.type) {
      case 'text':
        this.renderText(el, transform, opacity);
        break;
      case 'shape':
        this.renderShape(el, transform, opacity);
        break;
      case 'image':
        this.renderImage(el, transform, opacity);
        break;
      case 'line':
        this.renderLine(el, opacity);
        break;
      case 'icon':
        this.renderIcon(el, transform, opacity);
        break;
    }
  }

  private renderText(el: DesignElement, transform: string, opacity: string) {
    if (!el.text) return;
    const t = el.text;
    
    const x = t.textAlign === 'center' ? el.position.x + el.size.width / 2 :
              t.textAlign === 'right' ? el.position.x + el.size.width : el.position.x;
    const anchor = t.textAlign === 'center' ? 'middle' : t.textAlign === 'right' ? 'end' : 'start';
    
    const filter = t.textShadow ? `filter="url(#text-shadow-${el.id})"` : '';
    const textTransform = t.textTransform !== 'none' ? t.textTransform : '';
    const content = textTransform === 'uppercase' ? t.content.toUpperCase() :
                    textTransform === 'lowercase' ? t.content.toLowerCase() :
                    textTransform === 'capitalize' ? t.content.replace(/\b\w/g, l => l.toUpperCase()) :
                    t.content;

    // Handle multi-line text
    const lines = this.wrapText(content, el.size.width, t.fontSize, t.fontFamily);
    const lineHeight = t.fontSize * (t.lineHeight || 1.4);
    
    // Vertical alignment
    const totalTextHeight = lines.length * lineHeight;
    let startY = el.position.y;
    if (t.verticalAlign === 'middle') {
      startY = el.position.y + (el.size.height - totalTextHeight) / 2 + t.fontSize;
    } else if (t.verticalAlign === 'bottom') {
      startY = el.position.y + el.size.height - totalTextHeight + t.fontSize;
    } else {
      startY = el.position.y + t.fontSize;
    }

    this.svgParts.push(`<text ${transform} ${opacity} ${filter} font-family="${t.fontFamily}, sans-serif" font-size="${t.fontSize}" font-weight="${t.fontWeight}" font-style="${t.fontStyle}" fill="${t.color}" letter-spacing="${t.letterSpacing || 0}" text-anchor="${anchor}" dominant-baseline="auto">`);
    
    for (let i = 0; i < lines.length; i++) {
      const maxLines = t.maxLines || Infinity;
      if (i >= maxLines) break;
      const lineContent = i === maxLines - 1 && lines.length > maxLines ? lines[i] + '...' : lines[i];
      this.svgParts.push(`<tspan x="${x}" y="${startY + i * lineHeight}">${this.escapeXml(lineContent)}</tspan>`);
    }
    
    this.svgParts.push('</text>');
  }

  private renderShape(el: DesignElement, transform: string, opacity: string) {
    if (!el.shape) return;
    const s = el.shape;
    const fill = typeof s.fill === 'string' ? s.fill : `url(#grad-${el.id})`;
    const stroke = s.stroke ? `stroke="${s.stroke.color}" stroke-width="${s.stroke.width}"` : '';
    const filter = s.shadow ? `filter="url(#shadow-${el.id})"` : '';

    switch (s.shapeType) {
      case 'rectangle': {
        const rx = Array.isArray(s.borderRadius) ? s.borderRadius[0] : s.borderRadius;
        this.svgParts.push(`<rect x="${el.position.x}" y="${el.position.y}" width="${el.size.width}" height="${el.size.height}" rx="${rx}" fill="${fill}" ${stroke} ${transform} ${opacity} ${filter} />`);
        break;
      }
      case 'circle': {
        const r = Math.min(el.size.width, el.size.height) / 2;
        this.svgParts.push(`<circle cx="${el.position.x + el.size.width / 2}" cy="${el.position.y + el.size.height / 2}" r="${r}" fill="${fill}" ${stroke} ${transform} ${opacity} ${filter} />`);
        break;
      }
      case 'ellipse': {
        this.svgParts.push(`<ellipse cx="${el.position.x + el.size.width / 2}" cy="${el.position.y + el.size.height / 2}" rx="${el.size.width / 2}" ry="${el.size.height / 2}" fill="${fill}" ${stroke} ${transform} ${opacity} ${filter} />`);
        break;
      }
      case 'triangle': {
        const x = el.position.x;
        const y = el.position.y;
        const w = el.size.width;
        const h = el.size.height;
        const points = `${x + w / 2},${y} ${x + w},${y + h} ${x},${y + h}`;
        this.svgParts.push(`<polygon points="${points}" fill="${fill}" ${stroke} ${transform} ${opacity} ${filter} />`);
        break;
      }
      case 'polygon': {
        const sides = s.sides || 6;
        const cx = el.position.x + el.size.width / 2;
        const cy = el.position.y + el.size.height / 2;
        const r = Math.min(el.size.width, el.size.height) / 2;
        const points = Array.from({ length: sides }, (_, i) => {
          const angle = (2 * Math.PI * i) / sides - Math.PI / 2;
          return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
        }).join(' ');
        this.svgParts.push(`<polygon points="${points}" fill="${fill}" ${stroke} ${transform} ${opacity} ${filter} />`);
        break;
      }
      case 'star': {
        const pts = s.points || 5;
        const cx = el.position.x + el.size.width / 2;
        const cy = el.position.y + el.size.height / 2;
        const outerR = Math.min(el.size.width, el.size.height) / 2;
        const innerR = outerR * 0.4;
        const starPoints = Array.from({ length: pts * 2 }, (_, i) => {
          const angle = (Math.PI * i) / pts - Math.PI / 2;
          const r = i % 2 === 0 ? outerR : innerR;
          return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
        }).join(' ');
        this.svgParts.push(`<polygon points="${starPoints}" fill="${fill}" ${stroke} ${transform} ${opacity} ${filter} />`);
        break;
      }
    }
  }

  private renderImage(el: DesignElement, transform: string, opacity: string) {
    if (!el.image) return;
    const clipPath = el.image.borderRadius ? `clip-path="url(#clip-${el.id})"` : '';
    const filter = el.image.shadow ? `filter="url(#shadow-${el.id})"` : '';
    
    // Image filters as CSS filter
    let cssFilter = '';
    if (el.image.filters) {
      const f = el.image.filters;
      const parts = [];
      if (f.brightness !== 100) parts.push(`brightness(${f.brightness}%)`);
      if (f.contrast !== 100) parts.push(`contrast(${f.contrast}%)`);
      if (f.saturation !== 100) parts.push(`saturate(${f.saturation}%)`);
      if (f.blur > 0) parts.push(`blur(${f.blur}px)`);
      if (f.grayscale > 0) parts.push(`grayscale(${f.grayscale}%)`);
      if (parts.length) cssFilter = `style="filter: ${parts.join(' ')}"`;
    }

    this.svgParts.push(`<image href="${el.image.src}" x="${el.position.x}" y="${el.position.y}" width="${el.size.width}" height="${el.size.height}" preserveAspectRatio="xMidYMid slice" ${clipPath} ${transform} ${opacity} ${filter} ${cssFilter} />`);
    
    // Border
    if (el.image.border) {
      const rx = el.image.borderRadius || 0;
      this.svgParts.push(`<rect x="${el.position.x}" y="${el.position.y}" width="${el.size.width}" height="${el.size.height}" rx="${rx}" fill="none" stroke="${el.image.border.color}" stroke-width="${el.image.border.width}" ${transform} />`);
    }
  }

  private renderLine(el: DesignElement, opacity: string) {
    if (!el.line) return;
    const l = el.line;
    const dash = l.strokeDasharray ? `stroke-dasharray="${l.strokeDasharray}"` : '';
    this.svgParts.push(`<line x1="${el.position.x + l.x1}" y1="${el.position.y + l.y1}" x2="${el.position.x + l.x2}" y2="${el.position.y + l.y2}" stroke="${l.stroke}" stroke-width="${l.strokeWidth}" ${dash} ${opacity} stroke-linecap="round" />`);
  }

  private renderIcon(el: DesignElement, transform: string, opacity: string) {
    // Icons are rendered as placeholder circles with the icon name
    // In the frontend, Fabric.js will render actual Lucide icons
    if (!el.icon) return;
    const cx = el.position.x + el.size.width / 2;
    const cy = el.position.y + el.size.height / 2;
    this.svgParts.push(`<g ${transform} ${opacity} data-icon="${el.icon.name}" data-color="${el.icon.color}" data-size="${el.icon.size}">
      <circle cx="${cx}" cy="${cy}" r="${el.icon.size / 2}" fill="none" stroke="${el.icon.color}" stroke-width="${el.icon.strokeWidth}" />
      <text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central" font-size="10" fill="${el.icon.color}">${el.icon.name}</text>
    </g>`);
  }

  // ─── UTILITIES ──────────────────────────────────────────────────

  private wrapText(text: string, maxWidth: number, fontSize: number, fontFamily: string): string[] {
    // Approximate character width (0.6 * fontSize for most fonts)
    const charWidth = fontSize * 0.55;
    const maxCharsPerLine = Math.floor(maxWidth / charWidth);
    
    if (text.length <= maxCharsPerLine) return [text];
    
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      if ((currentLine + ' ' + word).trim().length <= maxCharsPerLine) {
        currentLine = (currentLine + ' ' + word).trim();
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);

    return lines;
  }

  private escapeXml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }
}
