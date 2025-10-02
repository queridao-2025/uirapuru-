'use client'

import { 
  LayoutDashboard,
  Users,
  BookOpen,
  GraduationCap,
  BarChart3,
  Lightbulb,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  Building2
} from 'lucide-react'
import { Section } from './Dashboard'

interface SidebarProps {
  activeSection: Section
  setActiveSection: (section: Section) => void
  isOpen: boolean
  setIsOpen: (open: boolean) => void
}

const menuItems = [
  {
    id: 'overview' as Section,
    label: 'Dashboard',
    icon: LayoutDashboard,
    description: 'Visão geral'
  },
  {
    id: 'professores' as Section,
    label: 'Professores',
    icon: Users,
    description: 'Gestão docente'
  },
  {
    id: 'disciplinas' as Section,
    label: 'Disciplinas',
    icon: BookOpen,
    description: 'Matérias e cursos'
  },
  {
    id: 'turmas' as Section,
    label: 'Turmas',
    icon: GraduationCap,
    description: 'Análise por turma'
  },
  {
    id: 'coordenacao' as Section,
    label: 'Coordenação',
    icon: UserCheck,
    description: 'Coordenação e orientação'
  },
  {
    id: 'infraestrutura' as Section,
    label: 'Infraestrutura',
    icon: Building2,
    description: 'Ambiente físico'
  },
  {
    id: 'comparacoes' as Section,
    label: 'Comparações',
    icon: BarChart3,
    description: 'Rankings e métricas'
  },
  {
    id: 'insights' as Section,
    label: 'Insights IA',
    icon: Lightbulb,
    description: 'Análises inteligentes'
  },
]

export default function Sidebar({ activeSection, setActiveSection, isOpen, setIsOpen }: SidebarProps) {
  return (
    <>
      {/* Overlay para mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed left-0 top-0 h-full bg-white shadow-uirapuru-lg z-50 transition-all duration-300
        ${isOpen ? 'w-64' : 'w-16'}
        ${isOpen ? 'translate-x-0' : 'translate-x-0'}
      `}>
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            {isOpen ? (
              <div className="flex items-center space-x-3">
                <img 
                  src="/logo-uirapuru.png" 
                  alt="Colégio Uirapuru" 
                  className="w-10 h-10 object-contain"
                />
                <div>
                  <h2 className="font-bold text-uirapuru-800">Colégio Uirapuru</h2>
                  <p className="text-xs text-uirapuru-600">Analytics Dashboard</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center w-full">
                <img 
                  src="/logo-uirapuru.png" 
                  alt="Colégio Uirapuru" 
                  className="w-8 h-8 object-contain"
                />
              </div>
            )}
            
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg hover:bg-uirapuru-50 transition-colors"
            >
              {isOpen ? (
                <ChevronLeft className="w-4 h-4 text-uirapuru-600" />
              ) : (
                <ChevronRight className="w-4 h-4 text-uirapuru-600" />
              )}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id
            
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`
                  w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200
                  ${isActive 
                    ? 'bg-uirapuru-100 text-uirapuru-800 shadow-uirapuru' 
                    : 'text-gray-600 hover:bg-uirapuru-50 hover:text-uirapuru-700'
                  }
                  ${!isOpen && 'justify-center'}
                `}
                title={!isOpen ? item.label : undefined}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-uirapuru-800' : 'text-gray-500'}`} />
                
                {isOpen && (
                  <div className="flex-1 text-left">
                    <p className={`font-medium ${isActive ? 'text-uirapuru-800' : 'text-gray-700'}`}>
                      {item.label}
                    </p>
                    <p className={`text-xs ${isActive ? 'text-uirapuru-600' : 'text-gray-500'}`}>
                      {item.description}
                    </p>
                  </div>
                )}
              </button>
            )
          })}
        </nav>

        {/* Footer */}
        {isOpen && (
          <div className="absolute bottom-4 left-4 right-4 p-3 bg-uirapuru-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <img 
                src="/logo-uirapuru.png" 
                alt="Colégio Uirapuru" 
                className="w-8 h-8 object-contain"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-uirapuru-800">Colégio Uirapuru</p>
                <p className="text-xs text-uirapuru-600">Sistema v1.0</p>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  )
}
