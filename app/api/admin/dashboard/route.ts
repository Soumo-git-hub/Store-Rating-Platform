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
    if (!payload || !AuthService.isAdmin(payload.role)) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    // Get dashboard statistics
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      prisma.user.count(),
      prisma.store.count(),
      prisma.rating.count(),
    ])

    // Get user distribution by role
    const usersByRole = await prisma.user.groupBy({
      by: ['role'],
      _count: {
        role: true,
      },
    })

    // Get recent activities (last 10 users and stores)
    const recentUsers = await prisma.user.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    })

    const recentStores = await prisma.store.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        ratings: {
          select: {
            value: true,
          },
        },
      },
    })

    // Calculate average ratings for recent stores
    const recentStoresWithRating = recentStores.map((store: any) => ({
      ...store,
      averageRating: store.ratings.length > 0 
        ? Number((store.ratings.reduce((sum: number, rating: any) => sum + rating.value, 0) / store.ratings.length).toFixed(1))
        : 0,
      ratingsCount: store.ratings.length,
    }))

    return NextResponse.json({
      statistics: {
        totalUsers,
        totalStores,
        totalRatings,
      },
      usersByRole: usersByRole.reduce((acc: Record<string, number>, item: any) => {
        acc[item.role] = item._count.role
        return acc
      }, {} as Record<string, number>),
      recentActivity: {
        users: recentUsers,
        stores: recentStoresWithRating.map(({ ratings, ...store }: any) => store),
      },
    })

  } catch (error) {
    console.error('Dashboard error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}