'use client'

import { useAuth } from '@/components/providers/auth-provider'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/layout/dashboard-layout'
import StarRating from '@/components/ui/star-rating'
import { Plus, Edit, Eye, Loader2, Search, ChevronUp, ChevronDown, Store, User } from 'lucide-react'
import Link from 'next/link'

interface StoreData {
  id: string
  name: string
  email: string
  address: string
  createdAt: string
  averageRating: number
  totalRatings: number
  owner: {
    id: string
    name: string
    email: string
  }
}

export default function AdminStoresPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [stores, setStores] = useState<StoreData[]>([])
  const [filteredStores, setFilteredStores] = useState<StoreData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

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

      fetchStores()
    }
  }, [user, loading, router])

  const fetchStores = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/admin/stores', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setStores(data)
        setFilteredStores(data)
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
      store.email.toLowerCase().includes(query.toLowerCase()) ||
      store.address.toLowerCase().includes(query.toLowerCase()) ||
      store.owner.name.toLowerCase().includes(query.toLowerCase()) ||
      store.owner.email.toLowerCase().includes(query.toLowerCase())
    )
    setFilteredStores(filtered)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (loading || isLoading) {
    return (
      <DashboardLayout title="Stores Management" description="Manage platform stores and their details">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </DashboardLayout>
    )
  }

  if (error) {
    return (
      <DashboardLayout title="Stores Management" description="Manage platform stores and their details">
        <div className="text-center py-12">
          <p className="text-red-600">{error}</p>
          <button onClick={fetchStores} className="mt-4 btn-primary">
            Try Again
          </button>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout 
      title="Stores Management" 
      description={`Manage ${stores.length} platform stores and their details`}
    >
      <div className="space-y-6">
        {/* Action Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <Link href="/admin/stores/create" className="btn-primary inline-flex items-center">
            <Plus className="w-4 h-4 mr-2" />
            Add Store
          </Link>
          <div className="text-sm text-gray-600">
            Showing {filteredStores.length} of {stores.length} stores
          </div>
        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-lg border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by store name, email, address, or owner..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Stores Table */}
        <div className="bg-white rounded-lg border overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Store Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Address
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Store Owner
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rating
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredStores.map((store) => (
                <tr key={store.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                        <Store className="w-4 h-4 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{store.name}</p>
                        <p className="text-sm text-gray-500">{store.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <p className="text-sm text-gray-900 max-w-xs truncate" title={store.address}>
                      {store.address}
                    </p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{store.owner.name}</p>
                        <p className="text-sm text-gray-500">{store.owner.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {store.averageRating === 0 ? (
                      <span className="text-gray-500">No ratings</span>
                    ) : (
                      <div className="flex items-center">
                        <StarRating rating={store.averageRating} readonly size="sm" />
                        <div className="ml-2 text-sm">
                          <span className="font-medium text-gray-900">{store.averageRating.toFixed(1)}</span>
                          <span className="text-gray-600"> ({store.totalRatings})</span>
                        </div>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-600">{formatDate(store.createdAt)}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => router.push(`/admin/stores/${store.id}`)}
                        className="text-blue-600 hover:text-blue-500"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => router.push(`/admin/stores/${store.id}/edit`)}
                        className="text-gray-600 hover:text-gray-500"
                        title="Edit Store"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredStores.length === 0 && (
            <div className="p-8 text-center text-gray-500">
              No stores found matching your criteria
            </div>
          )}
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border">
            <p className="text-sm text-gray-600">Total Stores</p>
            <p className="text-2xl font-bold text-gray-900">{stores.length}</p>
          </div>
          <div className="bg-white p-4 rounded-lg border">
            <p className="text-sm text-gray-600">Rated Stores</p>
            <p className="text-2xl font-bold text-green-600">
              {stores.filter(s => s.totalRatings > 0).length}
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg border">
            <p className="text-sm text-gray-600">Average Rating</p>
            <p className="text-2xl font-bold text-yellow-600">
              {stores.length > 0 
                ? (stores.reduce((sum, s) => sum + s.averageRating, 0) / stores.filter(s => s.averageRating > 0).length || 0).toFixed(1)
                : '0.0'
              }
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg border">
            <p className="text-sm text-gray-600">Total Ratings</p>
            <p className="text-2xl font-bold text-blue-600">
              {stores.reduce((sum, s) => sum + s.totalRatings, 0)}
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}