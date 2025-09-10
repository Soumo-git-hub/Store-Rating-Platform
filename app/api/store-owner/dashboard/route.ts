import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { AuthService } from '@/lib/auth'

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
    if (!payload || !AuthService.isStoreOwner(payload.role)) {
      return NextResponse.json(
        { error: 'Store owner access required' },
        { status: 403 }
      )
    }

    // Find the store owned by this user
    const store = await prisma.store.findUnique({
      where: { ownerId: payload.userId },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        ratings: {
          select: {
            id: true,
            value: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!store) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
      )
    }

    // Calculate average rating
    const averageRating = store.ratings.length > 0 
      ? Number((store.ratings.reduce((sum: number, rating: any) => sum + rating.value, 0) / store.ratings.length).toFixed(1))
      : 0

    return NextResponse.json({
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating,
        ratingsCount: store.ratings.length,
      },
      ratings: store.ratings,
    })

  } catch (error) {
    console.error('Store owner dashboard error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}