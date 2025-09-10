import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { AuthService } from '@/lib/auth'
import { adminUserCreationSchema, adminFilterSchema } from '@/lib/auth'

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

    // Parse query parameters for filtering and sorting
    const { searchParams } = new URL(request.url)
    const name = searchParams.get('name')
    const email = searchParams.get('email')
    const address = searchParams.get('address')
    const role = searchParams.get('role')
    const sortBy = searchParams.get('sortBy') || 'name'
    const sortOrder = searchParams.get('sortOrder') || 'asc'

    // Build where clause for filtering
    const where: any = {}
    if (name) {
      where.name = { contains: name, mode: 'insensitive' }
    }
    if (email) {
      where.email = { contains: email, mode: 'insensitive' }
    }
    if (address) {
      where.address = { contains: address, mode: 'insensitive' }
    }
    if (role && ['ADMIN', 'NORMAL_USER', 'STORE_OWNER'].includes(role)) {
      where.role = role
    }

    // Fetch users with filtering and sorting
    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        store: {
          select: {
            id: true,
            name: true,
            ratings: {
              select: {
                value: true,
              },
            },
          },
        },
      },
      orderBy: {
        [sortBy]: sortOrder,
      },
    })

    // Calculate average rating for store owners
    const usersWithRating = users.map((user: any) => {
      let storeRating = null
      if (user.store && user.store.ratings.length > 0) {
        const sum = user.store.ratings.reduce((acc: number, rating: any) => acc + rating.value, 0)
        storeRating = Number((sum / user.store.ratings.length).toFixed(1))
      }

      return {
        ...user,
        storeRating,
        store: user.store ? {
          id: user.store.id,
          name: user.store.name,
        } : null,
      }
    })

    return NextResponse.json(usersWithRating)

  } catch (error) {
    console.error('Users fetch error:', error)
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
    const validationResult = adminUserCreationSchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Invalid input data', details: validationResult.error.errors },
        { status: 400 }
      )
    }

    const { name, email, password, address, role } = validationResult.data

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await AuthService.hashPassword(password)

    // Create new user
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase(),
        password: hashedPassword,
        address: address.trim(),
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
      },
    })

    return NextResponse.json(user, { status: 201 })

  } catch (error) {
    console.error('User creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}