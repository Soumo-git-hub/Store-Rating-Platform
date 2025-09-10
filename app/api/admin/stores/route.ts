import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { AuthService, adminStoreCreationSchema } from '@/lib/auth'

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

    // Verify token and check admin role
    const payload = AuthService.verifyToken(token)
    if (!payload || !AuthService.isAdmin(payload.role)) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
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
        { email: { contains: search, mode: 'insensitive' as const } },
        { address: { contains: search, mode: 'insensitive' as const } }
      ]
    } : {}

    // Get all stores with their ratings
    const stores = await prisma.store.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        createdAt: true,
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          }
        },
        ratings: {
          select: {
            value: true,
          }
        }
      },
      orderBy: {
        [sortBy]: sortOrder as 'asc' | 'desc'
      }
    })

    // Process stores to include average rating
    const processedStores = stores.map((store: any) => {
      const totalRatings = store.ratings.length
      const averageRating = totalRatings > 0 
        ? Number((store.ratings.reduce((sum: number, rating: any) => sum + rating.value, 0) / totalRatings).toFixed(1))
        : 0

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        createdAt: store.createdAt,
        owner: store.owner,
        averageRating,
        totalRatings
      }
    })

    return NextResponse.json(processedStores)

  } catch (error) {
    console.error('Admin stores fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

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
    if (!payload || !AuthService.isAdmin(payload.role)) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    const body = await request.json()
    
    // Validate request body
    const validationResult = adminStoreCreationSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Invalid input data', details: validationResult.error.errors },
        { status: 400 }
      )
    }

    const { name, email, address, ownerEmail } = validationResult.data

    // Check if store email already exists
    const existingStore = await prisma.store.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (existingStore) {
      return NextResponse.json(
        { error: 'Store with this email already exists' },
        { status: 409 }
      )
    }

    // Find the owner by email
    const owner = await prisma.user.findUnique({
      where: { email: ownerEmail.toLowerCase() },
    })

    if (!owner) {
      return NextResponse.json(
        { error: 'Owner with this email not found' },
        { status: 404 }
      )
    }

    // Check if owner already has a store
    const existingOwnerStore = await prisma.store.findUnique({
      where: { ownerId: owner.id },
    })

    if (existingOwnerStore) {
      return NextResponse.json(
        { error: 'This user already owns a store' },
        { status: 409 }
      )
    }

    // Update user role to STORE_OWNER if not already
    if (owner.role !== 'STORE_OWNER') {
      await prisma.user.update({
        where: { id: owner.id },
        data: { role: 'STORE_OWNER' },
      })
    }

    // Create new store
    const store = await prisma.store.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase(),
        address: address.trim(),
        ownerId: owner.id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        createdAt: true,
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    return NextResponse.json({
      ...store,
      averageRating: 0,
      ratingsCount: 0,
    }, { status: 201 })

  } catch (error) {
    console.error('Store creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}