'use client'

import { useState } from 'react'
import Sidebar from './Sidebar'
import Header from './Header'
import Overview from './sections/Overview'
import Professores from './sections/Professores'
import Disciplinas from './sections/Disciplinas'
import Turmas from './sections/Turmas'
import Comparacoes from './sections/Comparacoes'
import Insights from './sections/Insights'
import CoordenacaoOrientacao from './sections/CoordenacaoOrientacao'
import Infraestrutura from './sections/Infraestrutura'

export type Section = 'overview' | 'professores' | 'disciplinas' | 'turmas' | 'comparacoes' | 'insights' | 'coordenacao' | 'infraestrutura'

export default function Dashboard() {
  const [activeSection, setActiveSection] = useState<Section>('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return <Overview />
      case 'professores':
        return <Professores />
      case 'disciplinas':
        return <Disciplinas />
      case 'turmas':
        return <Turmas />
      case 'comparacoes':
        return <Comparacoes />
      case 'insights':
        return <Insights />
      case 'coordenacao':
        return <CoordenacaoOrientacao />
      case 'infraestrutura':
        return <Infraestrutura />
      default:
        return <Overview />
    }
  }

  return (
    <div className="min-h-screen bg-uirapuru-50">
      {/* Sidebar */}
      <Sidebar 
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />
      
      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        {/* Header */}
        <Header 
          activeSection={activeSection}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />
        
        {/* Content */}
        <main className="p-6">
          <div className="max-w-7xl mx-auto">
            {renderSection()}
          </div>
        </main>
      </div>
    </div>
  )
}
