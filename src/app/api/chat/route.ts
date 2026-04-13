import { NextRequest } from 'next/server';
import { AIOrchestrator } from '@/lib/ai/orchestrator';
import { successResponse, errorResponse } from '@/lib/api-response';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const { message, conversationId, userId = 'default-user' } = await req.json();

    if (!message) {
      return errorResponse('Message is required');
    }

    // 1. Get or create conversation
    let conversation;
    if (conversationId) {
      conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
        include: { messages: { orderBy: { createdAt: 'asc' }, take: 20 } },
      });
    }

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          userId,
          title: message.substring(0, 50),
        },
        include: { messages: true },
      });
    }

    // 2. Get brand context if available
    const brand = await prisma.brand.findUnique({
      where: { userId },
    });

    const orchestrator = new AIOrchestrator(userId, conversation.id, brand as any);

    // 3. Parse Intent
    const intent = await orchestrator.parseIntent(message, conversation.messages);

    let designSpec = null;
    let responseText = '';

    // 4. Execute Action
    if (intent.action === 'create') {
      designSpec = await orchestrator.generateDesignSpec(intent);
      
      // Save design to DB
      const design = await prisma.design.create({
        data: {
          userId,
          conversationId: conversation.id,
          title: designSpec.meta.title,
          designType: designSpec.meta.designType as any,
          width: designSpec.meta.width,
          height: designSpec.meta.height,
          specification: designSpec as any,
          status: 'READY',
        },
      });
      
      responseText = await orchestrator.generateResponse(intent, designSpec, conversation.messages);
    } else if (intent.action === 'modify') {
      // Get latest design
      const latestDesign = await prisma.design.findFirst({
        where: { conversationId: conversation.id },
        orderBy: { createdAt: 'desc' },
      });

      if (latestDesign) {
        designSpec = await orchestrator.refineDesign(
          latestDesign.specification as any,
          message,
          conversation.messages
        );
        
        // Update design
        await prisma.design.update({
          where: { id: latestDesign.id },
          data: {
            specification: designSpec as any,
            version: { increment: 1 },
          },
        });
        
        responseText = await orchestrator.generateResponse(intent, designSpec, conversation.messages);
      } else {
        responseText = "I couldn't find a design to modify. Would you like me to create a new one?";
      }
    } else {
      responseText = await orchestrator.generateResponse(intent, null, conversation.messages);
    }

    // 5. Save messages
    await prisma.message.createMany({
      data: [
        { conversationId: conversation.id, role: 'USER', content: message },
        { 
          conversationId: conversation.id, 
          role: 'ASSISTANT', 
          content: responseText,
          designId: designSpec ? (await prisma.design.findFirst({ where: { conversationId: conversation.id }, orderBy: { createdAt: 'desc' } }))?.id : null
        },
      ],
    });

    return successResponse({
      conversationId: conversation.id,
      responseText,
      designSpec,
    });

  } catch (error: any) {
    console.error('Chat API Error:', error);
    return errorResponse(error.message || 'Internal Server Error', 500);
  }
}
