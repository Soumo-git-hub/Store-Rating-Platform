import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { AuthService } from '@/lib/auth'
import { ratingSubmissionSchema } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    // Extract token from Authorization header
    const token = AuthService.extractTokenFromRequest(request)
    if (!token) {
      return NextResponse.json(
        { error: 'Authorization token required' },
        { status: 401 }
      )
    }

    // Verify token
    const payload = AuthService.verifyToken(token)
    if (!payload || !AuthService.isNormalUser(payload.role)) {
      return NextResponse.json(
        { error: 'Normal user access required' },
        { status: 403 }
      )
    }

    const body = await request.json()
    
    // Validate request body
    const validationResult = ratingSubmissionSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Invalid input data', details: validationResult.error.errors },
        { status: 400 }
      )
    }

    const { storeId, value } = validationResult.data

    // Check if store exists
    const store = await prisma.store.findUnique({
      where: { id: storeId },
    })

    if (!store) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
      )
    }

    // Check if user already rated this store
    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: {
          userId: payload.userId,
          storeId,
        },
      },
    })

    let rating
    if (existingRating) {
      // Update existing rating
      rating = await prisma.rating.update({
        where: {
          userId_storeId: {
            userId: payload.userId,
            storeId,
          },
        },
        data: { value },
        select: {
          id: true,
          value: true,
          createdAt: true,
          updatedAt: true,
          store: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      })
    } else {
      // Create new rating
      rating = await prisma.rating.create({
        data: {
          value,
          userId: payload.userId,
          storeId,
        },
        select: {
          id: true,
          value: true,
          createdAt: true,
          updatedAt: true,
          store: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      })
    }

    return NextResponse.json({
      ...rating,
      message: existingRating ? 'Rating updated successfully' : 'Rating submitted successfully',
    }, { status: existingRating ? 200 : 201 })

  } catch (error) {
    console.error('Rating submission error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // Extract token from Authorization header
    const token = AuthService.extractTokenFromRequest(request)
    if (!token) {
      return NextResponse.json(
        { error: 'Authorization token required' },
        { status: 401 }
      )
    }

    // Verify token
    const payload = AuthService.verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      )
    }

    // Fetch user's ratings
    const ratings = await prisma.rating.findMany({
      where: { userId: payload.userId },
      select: {
        id: true,
        value: true,
        createdAt: true,
        updatedAt: true,
        store: {
          select: {
            id: true,
            name: true,
            address: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    })

    return NextResponse.json(ratings)

  } catch (error) {
    console.error('Ratings fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}