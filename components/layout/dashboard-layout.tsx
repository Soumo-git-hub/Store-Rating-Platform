'use client'

import { useAuth } from '@/components/providers/auth-provider'
import { useRouter, usePathname } from 'next/navigation'
import { LogOut, User, Settings, ChevronDown, Users, Store, BarChart3 } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'

interface LayoutProps {
  children: React.ReactNode
  title: string
  description?: string
}

export default function DashboardLayout({ children, title, description }: LayoutProps) {
  const { user, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    logout()
    router.push('/auth/login')
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'System Administrator'
      case 'STORE_OWNER': return 'Store Owner'
      case 'NORMAL_USER': return 'User'
      default: return role
    }
  }

  const getNavItems = () => {
    if (!user) return []
    
    switch (user.role) {
      case 'ADMIN':
        return [
          { name: 'Dashboard', href: '/admin/dashboard', icon: BarChart3 },
          { name: 'Users', href: '/admin/users', icon: Users },
          { name: 'Stores', href: '/admin/stores', icon: Store },
        ]
      case 'STORE_OWNER':
        return [
          { name: 'Dashboard', href: '/store-owner/dashboard', icon: BarChart3 },
          { name: 'Profile', href: '/store-owner/profile', icon: User },
        ]
      case 'NORMAL_USER':
        return [
          { name: 'Stores', href: '/user/stores', icon: Store },
          { name: 'Profile', href: '/user/profile', icon: User },
        ]
      default: return []
    }
  }

  const navItems = getNavItems()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="header-gradient shadow-lg border-b border-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-bold text-white">Store Rating Platform</h1>

            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/10 transition-colors duration-200"
              >
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center shadow-md">
                  <span className="text-sm font-medium text-white">
                    {user ? getInitials(user.name) : 'U'}
                  </span>
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-white">{user?.name}</p>
                  <p className="text-xs text-blue-200">{user ? getRoleDisplayName(user.role) : ''}</p>
                </div>
                <ChevronDown className={`w-4 h-4 text-blue-200 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-sm font-medium text-slate-900">{user?.name}</p>
                    <p className="text-sm text-slate-600">{user?.email}</p>
                    <p className="text-xs text-slate-500">{user ? getRoleDisplayName(user.role) : ''}</p>
                  </div>
                  
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setIsProfileOpen(false)
                        const profileRoute = user?.role === 'ADMIN' ? '/admin/profile' : 
                                           user?.role === 'STORE_OWNER' ? '/store-owner/profile' : 
                                           '/user/profile'
                        router.push(profileRoute)
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors duration-200"
                    >
                      <Settings className="w-4 h-4 mr-3 text-slate-500" />
                      Settings
                    </button>
                    
                    <button
                      onClick={() => {
                        setIsProfileOpen(false)
                        handleLogout()
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200"
                    >
                      <LogOut className="w-4 h-4 mr-3 text-red-500" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      {navItems.length > 0 && (
        <nav className="nav-gradient border-b border-slate-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-8">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                const Icon = item.icon
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`inline-flex items-center px-1 pt-4 pb-4 border-b-2 text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'border-blue-600 text-blue-700'
                        : 'border-transparent text-slate-600 hover:text-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {item.name}
                  </Link>
                )
              })}
            </div>
          </div>
        </nav>
      )}

      {/* Page Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-blue-900 bg-clip-text text-transparent">{title}</h1>
          {description && <p className="mt-2 text-sm text-slate-600">{description}</p>}
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}