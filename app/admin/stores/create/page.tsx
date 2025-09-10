'use client'

import { useAuth } from '@/components/providers/auth-provider'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/layout/dashboard-layout'
import { Mail, User, MapPin, Loader2, ArrowLeft, Store } from 'lucide-react'
import Link from 'next/link'

interface StoreOwner {
  id: string
  name: string
  email: string
}

export default function AdminCreateStorePage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    ownerEmail: ''
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [generalError, setGeneralError] = useState('')
  const [storeOwners, setStoreOwners] = useState<StoreOwner[]>([])
  const [loadingOwners, setLoadingOwners] = useState(true)

  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/auth/login')
        return
      }
      
      if (user.role !== 'ADMIN') {
        router.push('/')
        return
      }

      fetchStoreOwners()
    }
  }, [user, loading, router])

  const fetchStoreOwners = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/admin/users?role=STORE_OWNER', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        // Filter out store owners who already have stores
        const availableOwners = data.filter((owner: any) => !owner.store)
        setStoreOwners(availableOwners)
      }
    } catch (error) {
      console.error('Failed to fetch store owners:', error)
    } finally {
      setLoadingOwners(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    
    // Clear specific error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
    
    // Clear general error
    if (generalError) {
      setGeneralError('')
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Store name is required'
    } else if (formData.name.length < 20) {
      newErrors.name = 'Store name must be at least 20 characters long'
    } else if (formData.name.length > 60) {
      newErrors.name = 'Store name must not exceed 60 characters'
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Store email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    // Address validation
    if (!formData.address.trim()) {
      newErrors.address = 'Store address is required'
    } else if (formData.address.length > 400) {
      newErrors.address = 'Address must not exceed 400 characters'
    }

    // Owner email validation
    if (!formData.ownerEmail) {
      newErrors.ownerEmail = 'Store owner is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsLoading(true)
    setGeneralError('')

    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/admin/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: 'store',
          ...formData
        })
      })

      const data = await response.json()

      if (response.ok) {
        router.push('/admin/stores')
      } else {
        setGeneralError(data.error || 'Failed to create store')
      }
    } catch (error) {
      setGeneralError('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout title="Create Store" description="Add a new store to the platform">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout title="Create Store" description="Add a new store to the platform">
      <div className="max-w-2xl">
        {/* Back Button */}
        <div className="mb-6">
          <Link 
            href="/admin/stores"
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Stores
          </Link>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          {generalError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-red-800">{generalError}</p>
            </div>
          )}

          {storeOwners.length === 0 && !loadingOwners && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-800">
                No available store owners found. Please create a user with "Store Owner" role first.
              </p>
              <Link 
                href="/admin/users/create"
                className="text-sm text-yellow-700 underline hover:text-yellow-600 mt-2 inline-block"
              >
                Create Store Owner →
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Store Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Store Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Store className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  className={`input-field pl-10 ${errors.name ? 'border-red-300 focus:ring-red-500' : ''}`}
                  placeholder="Enter store name (20-60 characters)"
                />
              </div>
              {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
              <p className="mt-1 text-xs text-gray-500">
                Minimum 20 characters, maximum 60 characters
              </p>
            </div>

            {/* Store Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Store Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`input-field pl-10 ${errors.email ? 'border-red-300 focus:ring-red-500' : ''}`}
                  placeholder="Enter store's email address"
                />
              </div>
              {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
            </div>

            {/* Store Owner */}
            <div>
              <label htmlFor="ownerEmail" className="block text-sm font-medium text-gray-700 mb-1">
                Store Owner <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <select
                  id="ownerEmail"
                  name="ownerEmail"
                  value={formData.ownerEmail}
                  onChange={handleChange}
                  className={`input-field pl-10 ${errors.ownerEmail ? 'border-red-300 focus:ring-red-500' : ''}`}
                  disabled={loadingOwners || storeOwners.length === 0}
                >
                  <option value="">Select a store owner</option>
                  {storeOwners.map((owner) => (
                    <option key={owner.id} value={owner.email}>
                      {owner.name} ({owner.email})
                    </option>
                  ))}
                </select>
              </div>
              {errors.ownerEmail && <p className="mt-1 text-sm text-red-600">{errors.ownerEmail}</p>}
              <p className="mt-1 text-xs text-gray-500">
                Select an available store owner from the list
              </p>
            </div>

            {/* Store Address */}
            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                Store Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute top-3 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-gray-400" />
                </div>
                <textarea
                  id="address"
                  name="address"
                  rows={3}
                  value={formData.address}
                  onChange={handleChange}
                  className={`input-field pl-10 resize-none ${errors.address ? 'border-red-300 focus:ring-red-500' : ''}`}
                  placeholder="Enter store's full address"
                />
              </div>
              {errors.address && <p className="mt-1 text-sm text-red-600">{errors.address}</p>}
              <p className="mt-1 text-xs text-gray-500">
                Maximum 400 characters
              </p>
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-4">
              <Link
                href="/admin/stores"
                className="btn-secondary"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isLoading || storeOwners.length === 0}
                className="btn-primary inline-flex items-center"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Creating...
                  </>
                ) : (
                  'Create Store'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  )
}