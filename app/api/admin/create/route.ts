import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { AuthService, bcrypt } from '@/lib/auth'
import { userRegistrationSchema, storeSchema, adminUserCreationSchema } from '@/lib/auth'
import { z } from 'zod'

const adminStoreCreationSchema = storeSchema.extend({
  ownerId: z.string().min(1, 'Owner ID is required').optional(),
  ownerEmail: z.string().email('Valid owner email is required').optional()
}).refine(
  data => data.ownerId || data.ownerEmail,
  { message: 'Either owner ID or owner email must be provided' }
)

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

    // Verify token and check admin role
    const payload = AuthService.verifyToken(token)
    if (!payload || !AuthService.isAdmin(payload.role)) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { type, ...data } = body

    if (type === 'user') {
      return await createUser(data)
    } else if (type === 'store') {
      return await createStore(data)
    } else {
      return NextResponse.json(
        { error: 'Invalid creation type. Must be "user" or "store".' },
        { status: 400 }
      )
    }

  } catch (error) {
    console.error('Admin creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function createUser(data: any) {
  try {
    // Validate user data
    const validatedData = adminUserCreationSchema.parse(data)

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 12)

    // Create user
    const user = await prisma.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        password: hashedPassword,
        address: validatedData.address,
        role: validatedData.role
      },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true
      }
    })

    return NextResponse.json({
      message: 'User created successfully',
      user
    }, { status: 201 })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid user data', details: error.errors },
        { status: 400 }
      )
    }
    throw error
  }
}

async function createStore(data: any) {
  try {
    // Validate store data
    const validatedData = adminStoreCreationSchema.parse(data)

    let ownerId = validatedData.ownerId

    // If owner email is provided, find the owner
    if (validatedData.ownerEmail && !ownerId) {
      const owner = await prisma.user.findUnique({
        where: { 
          email: validatedData.ownerEmail,
          role: 'STORE_OWNER'
        }
      })

      if (!owner) {
        return NextResponse.json(
          { error: 'Store owner not found with the provided email' },
          { status: 404 }
        )
      }

      ownerId = owner.id
    }

    // Verify owner exists and has STORE_OWNER role
    const owner = await prisma.user.findUnique({
      where: { id: ownerId }
    })

    if (!owner) {
      return NextResponse.json(
        { error: 'Owner not found' },
        { status: 404 }
      )
    }

    if (owner.role !== 'STORE_OWNER') {
      return NextResponse.json(
        { error: 'User must have STORE_OWNER role to own a store' },
        { status: 400 }
      )
    }

    // Check if owner already has a store
    const existingStore = await prisma.store.findUnique({
      where: { ownerId: owner.id }
    })

    if (existingStore) {
      return NextResponse.json(
        { error: 'This store owner already has a store' },
        { status: 409 }
      )
    }

    // Check if store email already exists
    const existingStoreEmail = await prisma.store.findUnique({
      where: { email: validatedData.email }
    })

    if (existingStoreEmail) {
      return NextResponse.json(
        { error: 'Store with this email already exists' },
        { status: 409 }
      )
    }

    // Create store
    const store = await prisma.store.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        address: validatedData.address,
        ownerId: owner.id
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json({
      message: 'Store created successfully',
      store
    }, { status: 201 })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid store data', details: error.errors },
        { status: 400 }
      )
    }
    throw error
  }
}