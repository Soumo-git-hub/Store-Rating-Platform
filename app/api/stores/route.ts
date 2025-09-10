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
        { error: 'Invalid or expired token' },
        { status: 401 }
      )
    }

    // Parse query parameters for searching and sorting
    const { searchParams } = new URL(request.url)
    const name = searchParams.get('name')
    const address = searchParams.get('address')
    const sortBy = searchParams.get('sortBy') || 'name'
    const sortOrder = searchParams.get('sortOrder') || 'asc'

    // Build where clause for searching
    const where: any = {}
    if (name) {
      where.name = { contains: name, mode: 'insensitive' }
    }
    if (address) {
      where.address = { contains: address, mode: 'insensitive' }
    }

    // Fetch stores with search and sorting
    const stores = await prisma.store.findMany({
      where,
      select: {
        id: true,
        name: true,
        address: true,
        ratings: {
          select: {
            value: true,
            userId: true,
          },
        },
      },
      orderBy: {
        [sortBy]: sortOrder,
      },
    })

    // Calculate average rating and user's rating for each store
    const storesWithRating = stores.map((store: any) => {
      const averageRating = store.ratings.length > 0 
        ? Number((store.ratings.reduce((sum: number, rating: any) => sum + rating.value, 0) / store.ratings.length).toFixed(1))
        : 0

      const userRating = store.ratings.find((rating: any) => rating.userId === payload.userId)

      return {
        id: store.id,
        name: store.name,
        address: store.address,
        averageRating,
        ratingsCount: store.ratings.length,
        userRating: userRating ? userRating.value : null,
      }
    })

    return NextResponse.json(storesWithRating)

  } catch (error) {
    console.error('Stores fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}