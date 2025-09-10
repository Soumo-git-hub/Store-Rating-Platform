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
    if (!payload) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const sortBy = searchParams.get('sortBy') || 'name'
    const sortOrder = searchParams.get('sortOrder') || 'asc'

    // Build where clause for search
    const where = search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' as const } },
        { address: { contains: search, mode: 'insensitive' as const } }
      ]
    } : {}

    // Get all stores with ratings and user's specific rating
    const stores = await prisma.store.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        ratings: {
          select: {
            value: true,
            userId: true,
          }
        }
      },
      orderBy: {
        [sortBy]: sortOrder as 'asc' | 'desc'
      }
    })

    // Process stores to include average rating and user's rating
    const processedStores = stores.map((store: any) => {
      // Calculate average rating
      const totalRatings = store.ratings.length
      const averageRating = totalRatings > 0 
        ? Number((store.ratings.reduce((sum: number, rating: any) => sum + rating.value, 0) / totalRatings).toFixed(1))
        : 0

      // Find user's rating for this store
      const userRating = store.ratings.find((rating: any) => rating.userId === payload.userId)

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating,
        totalRatings,
        userRating: userRating ? userRating.value : null
      }
    })

    return NextResponse.json(processedStores)

  } catch (error) {
    console.error('User stores fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}