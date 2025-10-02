'use client'

import { useState } from 'react'
import { 
  Menu, 
  Search, 
  Bell, 
  Settings, 
  User,
  ChevronDown
} from 'lucide-react'
import { Section } from './Dashboard'

interface HeaderProps {
  activeSection: Section
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
}

export default function Header({ activeSection, sidebarOpen, setSidebarOpen }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('')

  const getSectionTitle = (section: Section) => {
    const titles = {
      overview: 'Dashboard',
      professores: 'Professores',
      disciplinas: 'Disciplinas',
      turmas: 'Turmas',
      coordenacao: 'Coordenação e Orientação',
      infraestrutura: 'Infraestrutura',
      comparacoes: 'Comparações',
      insights: 'Insights IA',
      chat: 'Chat Analytics'
    }
    return titles[section]
  }

  return (
    <header className="bg-white shadow-uirapuru border-b border-gray-200">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left side */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-uirapuru-50 transition-colors"
            >
              <Menu className="w-5 h-5 text-uirapuru-800" />
            </button>
            
            <div className="flex items-center space-x-3">
              {/* Logo */}
              <img 
                src="/logo-uirapuru.png" 
                alt="Colégio Uirapuru" 
                className="w-10 h-10 object-contain"
              />
              
              <div>
                <h1 className="text-xl font-bold text-uirapuru-800">
                  {getSectionTitle(activeSection)}
                </h1>
                <p className="text-sm text-uirapuru-600">
                  Colégio Uirapuru Analytics
                </p>
              </div>
            </div>
          </div>

          {/* Center - Search */}
          <div className="flex-1 max-w-md mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar professores, disciplinas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-uirapuru-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <button className="p-2 rounded-lg hover:bg-uirapuru-50 transition-colors relative">
              <Bell className="w-5 h-5 text-uirapuru-600" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
            </button>

            {/* Settings */}
            <button className="p-2 rounded-lg hover:bg-uirapuru-50 transition-colors">
              <Settings className="w-5 h-5 text-uirapuru-600" />
            </button>

            {/* User Profile */}
            <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
              <div className="w-8 h-8 bg-uirapuru-100 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-uirapuru-800" />
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-uirapuru-800">Admin</p>
                <p className="text-xs text-uirapuru-600">Coordenador</p>
              </div>
              <ChevronDown className="w-4 h-4 text-uirapuru-600" />
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
