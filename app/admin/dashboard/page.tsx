'use client'

import { useAuth } from '@/components/providers/auth-provider'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import DashboardLayout from '@/components/layout/dashboard-layout'
import { Users, Store, Star, TrendingUp, Plus, Loader2 } from 'lucide-react'
import Link from 'next/link'

interface DashboardStats {
  totalUsers: number
  totalStores: number
  totalRatings: number
}

interface UsersByRole {
  ADMIN: number
  NORMAL_USER: number
  STORE_OWNER: number
}

interface RecentUser {
  id: string
  name: string
  email: string
  role: string
  createdAt: string
}

interface RecentStore {
  id: string
  name: string
  email: string
  averageRating: number
  ratingsCount: number
  createdAt: string
}

interface DashboardData {
  statistics: DashboardStats
  usersByRole: UsersByRole
  recentActivity: {
    users: RecentUser[]
    stores: RecentStore[]
  }
}

export default function AdminDashboard() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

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

      fetchDashboardData()
    }
  }, [user, loading, router])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/admin/dashboard', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setDashboardData(data)
      } else {
        setError('Failed to fetch dashboard data')
      }
    } catch (error) {
      setError('Network error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const StatCard = ({ title, value, icon: Icon, color }: {
    title: string
    value: number
    icon: React.ElementType
    color: string
  }) => (
    <div className="card">
      <div className="flex items-center">
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value.toLocaleString()}</p>
        </div>
      </div>
    </div>
  )

  const RoleCard = ({ role, count, color }: {
    role: string
    count: number
    color: string
  }) => (
    <div className={`p-4 rounded-lg border-l-4 ${color}`}>
      <p className="text-sm font-medium text-gray-600">{role}</p>
      <p className="text-xl font-bold text-gray-900">{count}</p>
    </div>
  )

  if (loading || isLoading) {
    return (
      <DashboardLayout title="Loading..." description="Please wait while we load your dashboard">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        </div>
      </DashboardLayout>
    )
  }

  if (error) {
    return (
      <DashboardLayout title="Error" description="Something went wrong">
        <div className="text-center py-12">
          <p className="text-red-600">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="mt-4 btn-primary"
          >
            Try Again
          </button>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout 
      title="Admin Dashboard" 
      description="Manage users, stores, and monitor platform activity"
    >
      <div className="space-y-8">
        {/* Quick Actions */}
        <div className="flex flex-wrap gap-4">
          <Link
            href="/admin/users/create"
            className="btn-primary inline-flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add User
          </Link>
          <Link
            href="/admin/stores/create"
            className="btn-secondary inline-flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Store
          </Link>
        </div>

        {/* Statistics Cards */}
        {dashboardData && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              title="Total Users"
              value={dashboardData.statistics.totalUsers}
              icon={Users}
              color="bg-blue-500"
            />
            <StatCard
              title="Total Stores"
              value={dashboardData.statistics.totalStores}
              icon={Store}
              color="bg-green-500"
            />
            <StatCard
              title="Total Ratings"
              value={dashboardData.statistics.totalRatings}
              icon={Star}
              color="bg-yellow-500"
            />
          </div>
        )}

        {/* User Distribution */}
        {dashboardData && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">User Distribution by Role</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <RoleCard
                role="Administrators"
                count={dashboardData.usersByRole.ADMIN || 0}
                color="border-purple-500 bg-purple-50"
              />
              <RoleCard
                role="Store Owners"
                count={dashboardData.usersByRole.STORE_OWNER || 0}
                color="border-green-500 bg-green-50"
              />
              <RoleCard
                role="Normal Users"
                count={dashboardData.usersByRole.NORMAL_USER || 0}
                color="border-blue-500 bg-blue-50"
              />
            </div>
          </div>
        )}

        {/* Recent Activity */}
        {dashboardData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Users */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Recent Users</h3>
                <Link
                  href="/admin/users"
                  className="text-sm text-primary-600 hover:text-primary-500"
                >
                  View All
                </Link>
              </div>
              <div className="space-y-3">
                {dashboardData.recentActivity.users.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{user.name}</p>
                      <p className="text-sm text-gray-500">{user.email}</p>
                      <p className="text-xs text-gray-400">{user.role}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">{formatDate(user.createdAt)}</p>
                    </div>
                  </div>
                ))}
                {dashboardData.recentActivity.users.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No recent users</p>
                )}
              </div>
            </div>

            {/* Recent Stores */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Recent Stores</h3>
                <Link
                  href="/admin/stores"
                  className="text-sm text-primary-600 hover:text-primary-500"
                >
                  View All
                </Link>
              </div>
              <div className="space-y-3">
                {dashboardData.recentActivity.stores.map((store) => (
                  <div key={store.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{store.name}</p>
                      <p className="text-sm text-gray-500">{store.email}</p>
                      <div className="flex items-center mt-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600 ml-1">
                          {store.averageRating.toFixed(1)} ({store.ratingsCount} reviews)
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">{formatDate(store.createdAt)}</p>
                    </div>
                  </div>
                ))}
                {dashboardData.recentActivity.stores.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No recent stores</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Quick Navigation */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Navigation</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link
              href="/admin/users"
              className="p-4 text-center border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors duration-200"
            >
              <Users className="w-8 h-8 mx-auto mb-2 text-primary-600" />
              <p className="text-sm font-medium text-gray-900">Manage Users</p>
            </Link>
            <Link
              href="/admin/stores"
              className="p-4 text-center border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors duration-200"
            >
              <Store className="w-8 h-8 mx-auto mb-2 text-primary-600" />
              <p className="text-sm font-medium text-gray-900">Manage Stores</p>
            </Link>
            <Link
              href="/admin/analytics"
              className="p-4 text-center border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors duration-200"
            >
              <TrendingUp className="w-8 h-8 mx-auto mb-2 text-primary-600" />
              <p className="text-sm font-medium text-gray-900">Analytics</p>
            </Link>
            <Link
              href="/profile/settings"
              className="p-4 text-center border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors duration-200"
            >
              <Users className="w-8 h-8 mx-auto mb-2 text-primary-600" />
              <p className="text-sm font-medium text-gray-900">Settings</p>
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}