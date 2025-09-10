'use client'

import { useAuth } from '@/components/providers/auth-provider'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/layout/dashboard-layout'
import StarRating from '@/components/ui/star-rating'
import { Store, Star, Users, TrendingUp, Loader2, RefreshCw, User, Mail, Calendar } from 'lucide-react'

interface StoreData {
  id: string
  name: string
  email: string
  address: string
  averageRating: number
  ratingsCount: number
}

interface Rating {
  id: string
  value: number
  createdAt: string
  user: {
    id: string
    name: string
    email: string
  }
}

interface DashboardData {
  store: StoreData
  ratings: Rating[]
}

export default function StoreOwnerDashboard() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/auth/login')
        return
      }
      
      if (user.role !== 'STORE_OWNER') {
        router.push('/')
        return
      }

      fetchDashboardData()
    }
  }, [user, loading, router])

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true)
      const token = localStorage.getItem('token')
      const response = await fetch('/api/store-owner/dashboard', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setDashboardData(data)
        setError('')
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to fetch dashboard data')
      }
    } catch (error) {
      setError('Network error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const getRatingDistribution = () => {
    if (!dashboardData?.ratings.length) return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    dashboardData.ratings.forEach(rating => {
      distribution[rating.value as keyof typeof distribution]++
    })
    
    return distribution
  }

  const getRecentRatings = () => {
    if (!dashboardData?.ratings) return []
    return dashboardData.ratings.slice(0, 5)
  }

  if (loading || isLoading) {
    return (
      <DashboardLayout title="Store Dashboard" description="Manage your store and view customer feedback">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        </div>
      </DashboardLayout>
    )
  }

  if (error) {
    return (
      <DashboardLayout title="Store Dashboard" description="Manage your store and view customer feedback">
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="btn-primary inline-flex items-center"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </button>
        </div>
      </DashboardLayout>
    )
  }

  if (!dashboardData) {
    return (
      <DashboardLayout title="Store Dashboard" description="Manage your store and view customer feedback">
        <div className="text-center py-12">
          <p className="text-gray-600">No store data available</p>
        </div>
      </DashboardLayout>
    )
  }

  const ratingDistribution = getRatingDistribution()
  const recentRatings = getRecentRatings()

  return (
    <DashboardLayout 
      title="Store Dashboard" 
      description={`Welcome back! Here's how your store is performing`}
    >
      <div className="space-y-6">
        {/* Store Overview */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{dashboardData.store.name}</h2>
              <p className="text-gray-600 mb-1">{dashboardData.store.email}</p>
              <p className="text-gray-600">{dashboardData.store.address}</p>
            </div>
            <div className="text-right">
              <div className="flex items-center justify-end mb-2">
                <StarRating rating={dashboardData.store.averageRating} readonly />
                <span className="ml-2 text-lg font-semibold text-gray-900">
                  {dashboardData.store.averageRating > 0 ? dashboardData.store.averageRating.toFixed(1) : 'No ratings'}
                </span>
              </div>
              <p className="text-sm text-gray-600">
                {dashboardData.store.ratingsCount} total ratings
              </p>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Star className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Average Rating</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardData.store.averageRating > 0 ? dashboardData.store.averageRating.toFixed(1) : '0.0'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Ratings</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardData.store.ratingsCount}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">5-Star Ratings</p>
                <p className="text-2xl font-bold text-gray-900">
                  {ratingDistribution[5]}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Store className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Satisfaction Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {dashboardData.store.ratingsCount > 0 
                    ? Math.round(((ratingDistribution[4] + ratingDistribution[5]) / dashboardData.store.ratingsCount) * 100)
                    : 0
                  }%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Rating Distribution */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-6">Rating Distribution</h3>
          <div className="space-y-4">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = ratingDistribution[rating as keyof typeof ratingDistribution]
              const percentage = dashboardData.store.ratingsCount > 0 
                ? (count / dashboardData.store.ratingsCount) * 100 
                : 0

              return (
                <div key={rating} className="flex items-center">
                  <div className="flex items-center w-20">
                    <span className="text-sm font-medium text-gray-700 mr-2">{rating}</span>
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  </div>
                  <div className="flex-1 mx-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                  <div className="w-20 text-right">
                    <span className="text-sm text-gray-600">{count} ({percentage.toFixed(0)}%)</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Recent Ratings */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900">Recent Customer Feedback</h3>
            {dashboardData.ratings.length > 5 && (
              <p className="text-sm text-gray-600">Showing latest 5 of {dashboardData.ratings.length} ratings</p>
            )}
          </div>

          {recentRatings.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Star className="w-8 h-8 text-gray-400" />
              </div>
              <h4 className="text-lg font-medium text-gray-900 mb-2">No ratings yet</h4>
              <p className="text-gray-600">Your store will appear here once customers start rating it.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentRatings.map((rating) => (
                <div key={rating.id} className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{rating.user.name}</p>
                      <p className="text-sm text-gray-600">{rating.user.email}</p>
                      <div className="flex items-center mt-1">
                        <Calendar className="w-4 h-4 text-gray-400 mr-1" />
                        <span className="text-sm text-gray-500">{new Date(rating.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <StarRating rating={rating.value} readonly size="sm" />
                    <span className="ml-2 text-sm font-medium text-gray-900">{rating.value}/5</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* All Ratings Table */}
        {dashboardData.ratings.length > 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-6">All Customer Ratings</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rating
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {dashboardData.ratings.map((rating) => (
                    <tr key={rating.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                            <User className="w-4 h-4 text-primary-600" />
                          </div>
                          <div className="ml-3">
                            <p className="text-sm font-medium text-gray-900">{rating.user.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-gray-600">{rating.user.email}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <StarRating rating={rating.value} readonly size="sm" />
                          <span className="ml-2 text-sm text-gray-900">{rating.value}/5</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(rating.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}