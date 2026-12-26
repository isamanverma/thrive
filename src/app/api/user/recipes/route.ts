import { logger } from "@/lib/logger";
import { NextRequest, NextResponse } from 'next/server';

import { auth } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

interface UserRecipeRequest {
  sourceId: string;
  status: 'liked' | 'saved' | 'cooked';
}

export async function POST(request: NextRequest) {
  try {
    // Test database connection first
    try {
      await prisma.$connect();
    } catch (dbError) {
      logger.error("legacy", 'Database connection error:', dbError);
      return NextResponse.json(
        { error: 'Database connection failed', details: dbError instanceof Error ? dbError.message : 'Unknown database error' },
        { status: 503 }
      );
    }

    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body: UserRecipeRequest = await request.json();
    const { sourceId, status } = body;

    logger.debug("legacy", 'Received request:', { userId, sourceId, status });

    if (!sourceId || !status) {
      return NextResponse.json(
        { error: 'Recipe ID and status are required' },
        { status: 400 }
      );
    }

    if (!['liked', 'saved', 'cooked'].includes(status)) {
      return NextResponse.json(
        { error: 'Status must be one of: liked, saved, cooked' },
        { status: 400 }
      );
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    });

    logger.debug("legacy", 'Found user:', user);

    if (!user) {
      logger.error("legacy", 'User not found in database:', { clerkId: userId });
      return NextResponse.json(
        { 
          error: 'User not found in database. Please complete the onboarding process first.',
          details: 'The user exists in Clerk but not in our database. Complete onboarding to create your profile.'
        }, 
        { status: 404 }
      );
    }

    // Check if user recipe already exists
    const existingUserRecipe = await prisma.userRecipe.findUnique({
      where: {
        userId_sourceId_status: {
          userId: user.id,
          sourceId: sourceId,
          status: status,
        },
      },
    });

    logger.debug("legacy", 'Existing user recipe:', existingUserRecipe);

    if (existingUserRecipe) {
      return NextResponse.json(
        { error: 'Recipe already marked with this status' },
        { status: 409 }
      );
    }

    // Create user recipe entry
    logger.debug("legacy", 'Creating user recipe with data:', {
      userId: user.id,
      sourceId: sourceId,
      status: status,
    });

    const userRecipe = await prisma.userRecipe.create({
      data: {
        userId: user.id,
        sourceId: sourceId,
        status: status,
      },
    });

    logger.debug("legacy", 'Created user recipe:', userRecipe);

    return NextResponse.json({
      id: userRecipe.id,
      sourceId: userRecipe.sourceId,
      status: userRecipe.status,
      dateAdded: userRecipe.dateAdded,
    });

  } catch (error) {
    logger.error("legacy", 'Add user recipe error:', error);
    
    // Log more detailed error information
    if (error instanceof Error) {
      logger.error("legacy", 'Error message:', error.message);
      logger.error("legacy", 'Error stack:', error.stack);
    }
    
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Build where clause
    interface WhereClause {
      userId: string;
      status?: string;
    }
    const whereClause: WhereClause = { userId: user.id };
    if (status && ['liked', 'saved', 'cooked'].includes(status)) {
      whereClause.status = status;
    }

    // Get user recipes
    const userRecipes = await prisma.userRecipe.findMany({
      where: whereClause,
      include: {
        cachedRecipe: {
          select: {
            sourceId: true,
            title: true,
            description: true,
            imageUrl: true,
            totalTime: true,
            servings: true,
            cuisine: true,
            mealType: true,
            tags: true,
            // Include ingredients so the drawer can show real ingredient lists
            ingredients: true,
          },
        },
      },
      orderBy: { dateAdded: 'desc' },
      take: limit,
      skip: offset,
    });

    // Get total count for pagination
    const totalCount = await prisma.userRecipe.count({
      where: whereClause,
    });

    return NextResponse.json({
      recipes: userRecipes,
      pagination: {
        total: totalCount,
        limit,
        offset,
        hasMore: offset + limit < totalCount,
      },
    });

  } catch (error) {
    logger.error("legacy", 'Get user recipes error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const sourceId = searchParams.get('sourceId');
    const status = searchParams.get('status');

    if (!sourceId || !status) {
      return NextResponse.json(
        { error: 'Recipe ID and status are required' },
        { status: 400 }
      );
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Delete user recipe entry
    const deletedRecipe = await prisma.userRecipe.deleteMany({
      where: {
        userId: user.id,
        sourceId: sourceId,
        status: status,
      },
    });

    if (deletedRecipe.count === 0) {
      return NextResponse.json(
        { error: 'Recipe not found or not marked with this status' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    logger.error("legacy", 'Delete user recipe error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
