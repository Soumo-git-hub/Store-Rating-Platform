'use client'

import { useAuth } from '@/components/providers/auth-provider'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/layout/dashboard-layout'
import StarRating from '@/components/ui/star-rating'
import { Search, MapPin, Star, Loader2, RefreshCw } from 'lucide-react'

interface Store {
  id: string
  name: string
  email: string
  address: string
  averageRating: number
  totalRatings: number
  userRating: number | null
}

export default function UserStoresPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [stores, setStores] = useState<Store[]>([])
  const [filteredStores, setFilteredStores] = useState<Store[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('name')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')
  const [submittingRating, setSubmittingRating] = useState<string | null>(null)

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/auth/login')
        return
      }
      
      if (user.role !== 'NORMAL_USER') {
        router.push('/')
        return
      }

      fetchStores()
    }
  }, [user, loading, router])

  const fetchStores = async () => {
    try {
      setIsLoading(true)
      const token = localStorage.getItem('token')
      const params = new URLSearchParams({
        search: searchQuery,
        sortBy,
        sortOrder
      })

      const response = await fetch(`/api/user/stores?${params}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setStores(data)
        setFilteredStores(data)
        setError('')
      } else {
        setError('Failed to fetch stores')
      }
    } catch (error) {
      setError('Network error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    if (!query.trim()) {
      setFilteredStores(stores)
      return
    }

    const filtered = stores.filter(store =>
      store.name.toLowerCase().includes(query.toLowerCase()) ||
      store.address.toLowerCase().includes(query.toLowerCase())
    )
    setFilteredStores(filtered)
  }

  const handleSort = (field: string) => {
    const newSortOrder = sortBy === field && sortOrder === 'asc' ? 'desc' : 'asc'
    setSortBy(field)
    setSortOrder(newSortOrder)
    
    const sorted = [...filteredStores].sort((a, b) => {
      const aValue = a[field as keyof Store]
      const bValue = b[field as keyof Store]
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return newSortOrder === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue)
      }
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return newSortOrder === 'asc' ? aValue - bValue : bValue - aValue
      }
      
      return 0
    })
    
    setFilteredStores(sorted)
  }

  const handleRatingSubmit = async (storeId: string, rating: number) => {
    try {
      setSubmittingRating(storeId)
      const token = localStorage.getItem('token')
      
      const store = stores.find(s => s.id === storeId)
      const isUpdate = store?.userRating !== null

      const response = await fetch('/api/user/ratings', {
        method: isUpdate ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          storeId,
          value: rating
        })
      })

      if (response.ok) {
        // Refresh stores to get updated ratings
        await fetchStores()
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to submit rating')
      }
    } catch (error) {
      setError('Network error occurred')
    } finally {
      setSubmittingRating(null)
    }
  }

  if (loading || isLoading) {
    return (
      <DashboardLayout title="Store Listings" description="Browse and rate stores on the platform">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        </div>
      </DashboardLayout>
    )
  }

  if (error) {
    return (
      <DashboardLayout title="Store Listings" description="Browse and rate stores on the platform">
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchStores}
            className="btn-primary inline-flex items-center"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </button>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout 
      title="Store Listings" 
      description={`Browse and rate ${stores.length} stores on the platform`}
    >
      <div className="space-y-6">
        {/* Search and Sort Controls */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search stores by name or address..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
            </div>

            {/* Sort Controls */}
            <div className="flex gap-2">
              <button
                onClick={() => handleSort('name')}
                className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                  sortBy === 'name'
                    ? 'bg-primary-50 border-primary-300 text-primary-700'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
              </button>
              <button
                onClick={() => handleSort('averageRating')}
                className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                  sortBy === 'averageRating'
                    ? 'bg-primary-50 border-primary-300 text-primary-700'
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                Rating {sortBy === 'averageRating' && (sortOrder === 'asc' ? '↑' : '↓')}
              </button>
            </div>
          </div>
        </div>

        {/* Stores Grid */}
        {filteredStores.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No stores found</h3>
            <p className="text-gray-600">
              {searchQuery ? 'Try adjusting your search criteria' : 'No stores are available yet'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStores.map((store) => (
              <div key={store.id} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow">
                <div className="space-y-4">
                  {/* Store Header */}
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-1">{store.name}</h3>
                    <p className="text-sm text-gray-600">{store.email}</p>
                  </div>

                  {/* Address */}
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-700">{store.address}</p>
                  </div>

                  {/* Overall Rating */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Overall Rating</span>
                      <span className="text-sm text-gray-600">({store.totalRatings} ratings)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <StarRating rating={store.averageRating} readonly />
                      <span className="text-sm font-medium text-gray-900">
                        {store.averageRating > 0 ? store.averageRating.toFixed(1) : 'No ratings'}
                      </span>
                    </div>
                  </div>

                  {/* User's Rating */}
                  <div className="space-y-2 pt-4 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Your Rating</span>
                      {submittingRating === store.id && (
                        <Loader2 className="w-4 h-4 animate-spin text-primary-600" />
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <StarRating
                        rating={store.userRating || 0}
                        onRatingChange={(rating) => handleRatingSubmit(store.id, rating)}
                        disabled={submittingRating === store.id}
                      />
                      {store.userRating && (
                        <span className="text-sm text-gray-600">
                          ({store.userRating}/5)
                        </span>
                      )}
                    </div>
                    
                    {!store.userRating && (
                      <p className="text-xs text-gray-500">Click stars to rate this store</p>
                    )}
                    
                    {store.userRating && (
                      <p className="text-xs text-gray-500">Click stars to update your rating</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Summary Statistics */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Your Rating Activity</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary-600">
                {stores.filter(s => s.userRating !== null).length}
              </p>
              <p className="text-sm text-gray-600">Stores Rated</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{stores.length}</p>
              <p className="text-sm text-gray-600">Total Stores</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {stores.length > 0 
                  ? `${Math.round((stores.filter(s => s.userRating !== null).length / stores.length) * 100)}%`
                  : '0%'
                }
              </p>
              <p className="text-sm text-gray-600">Completion Rate</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}