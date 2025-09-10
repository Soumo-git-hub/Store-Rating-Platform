import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key'

// Validation schemas
export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const registerSchema = z.object({
  name: z.string().min(20, 'Name must be at least 20 characters').max(60, 'Name must be at most 60 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(16, 'Password must be at most 16 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password must contain at least one special character'),
  address: z.string().min(1, 'Address is required').max(400, 'Address must be at most 400 characters'),
})

export const userLoginSchema = loginSchema
export const userRegistrationSchema = registerSchema

export const storeSchema = z.object({
  name: z.string().min(1, 'Store name is required').max(100, 'Store name must be at most 100 characters'),
  email: z.string().email('Please enter a valid email address'),
  address: z.string().min(1, 'Store address is required').max(400, 'Store address must be at most 400 characters'),
})

export const adminStoreCreationSchema = storeSchema.extend({
  ownerEmail: z.string().email('Valid owner email is required'),
})

export const ratingSubmissionSchema = z.object({
  storeId: z.string().min(1, 'Store ID is required'),
  value: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
})

export const passwordUpdateSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(16, 'Password must be at most 16 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password must contain at least one special character'),
})

export const adminUserCreationSchema = userRegistrationSchema.extend({
  role: z.enum(['ADMIN', 'NORMAL_USER', 'STORE_OWNER'])
})

export const adminFilterSchema = z.object({
  name: z.string().optional(),
  email: z.string().optional(),
  address: z.string().optional(),
  role: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
})

export interface JWTPayload {
  userId: string
  email: string
  role: string
  name: string
}

export class AuthService {
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12)
  }

  static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword)
  }

  static generateToken(payload: JWTPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' })
  }

  static verifyToken(token: string): JWTPayload | null {
    try {
      return jwt.verify(token, JWT_SECRET) as JWTPayload
    } catch {
      return null
    }
  }

  static extractTokenFromRequest(request: Request): string | null {
    const authHeader = request.headers.get('authorization')
    return authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null
  }

  static isAdmin(role: string): boolean {
    return role === 'ADMIN'
  }

  static isStoreOwner(role: string): boolean {
    return role === 'STORE_OWNER'
  }

  static isNormalUser(role: string): boolean {
    return role === 'NORMAL_USER'
  }
}

export { bcrypt }