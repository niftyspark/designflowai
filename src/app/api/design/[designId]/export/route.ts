import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { SVGRenderer } from '@/lib/design-engine/svg-renderer';
import { errorResponse } from '@/lib/api-response';

export async function GET(
  req: NextRequest,
  { params }: { params: { designId: string } }
) {
  try {
    const { designId } = params;
    const format = req.nextUrl.searchParams.get('format') || 'svg';

    const design = await prisma.design.findUnique({
      where: { id: designId },
    });

    if (!design) {
      return errorResponse('Design not found', 404);
    }

    const spec = design.specification as any;
    const renderer = new SVGRenderer(spec);
    const svg = renderer.render();

    if (format === 'svg') {
      return new Response(svg, {
        headers: {
          'Content-Type': 'image/svg+xml',
          'Content-Disposition': `attachment; filename="${design.title}.svg"`,
        },
      });
    }

    // For other formats like PNG, we would typically use a library or service
    // For now, we only support SVG export in this simple implementation
    return errorResponse('Format not supported yet. Only SVG is available.', 400);

  } catch (error: any) {
    console.error('Export API Error:', error);
    return errorResponse(error.message || 'Internal Server Error', 500);
  }
}
