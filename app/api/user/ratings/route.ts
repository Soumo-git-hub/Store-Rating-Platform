import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { AuthService } from '@/lib/auth'
import { z } from 'zod'

const ratingSchema = z.object({
  storeId: z.string().min(1, 'Store ID is required'),
  value: z.number().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5')
})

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

    // Parse and validate request body
    const body = await request.json()
    const validatedData = ratingSchema.parse(body)

    // Check if store exists
    const store = await prisma.store.findUnique({
      where: { id: validatedData.storeId }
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
          storeId: validatedData.storeId
        }
      }
    })

    if (existingRating) {
      return NextResponse.json(
        { error: 'You have already rated this store. Use PUT to update your rating.' },
        { status: 409 }
      )
    }

    // Create new rating
    const rating = await prisma.rating.create({
      data: {
        value: validatedData.value,
        userId: payload.userId,
        storeId: validatedData.storeId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        store: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Rating submitted successfully',
      rating
    }, { status: 201 })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Rating submission error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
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

    // Parse and validate request body
    const body = await request.json()
    const validatedData = ratingSchema.parse(body)

    // Check if rating exists
    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: {
          userId: payload.userId,
          storeId: validatedData.storeId
        }
      }
    })

    if (!existingRating) {
      return NextResponse.json(
        { error: 'Rating not found. Use POST to create a new rating.' },
        { status: 404 }
      )
    }

    // Update rating
    const updatedRating = await prisma.rating.update({
      where: {
        userId_storeId: {
          userId: payload.userId,
          storeId: validatedData.storeId
        }
      },
      data: {
        value: validatedData.value
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        store: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Rating updated successfully',
      rating: updatedRating
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Rating update error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}