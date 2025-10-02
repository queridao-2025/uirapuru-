'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Search, 
  Filter, 
  Star, 
  TrendingUp, 
  Users, 
  Award,
  Eye,
  Download,
  Clock,
  ChevronDown,
  ChevronUp,
  Building2,
  BookOpen
} from 'lucide-react'
import { dataService, ProfessorData } from '@/lib/dataService'

export default function Professores() {
  const [professores, setProfessores] = useState<ProfessorData[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterQuality, setFilterQuality] = useState('all')
  const [expandedProfessors, setExpandedProfessors] = useState<Set<string>>(new Set())

  useEffect(() => {
    const loadProfessores = async () => {
      try {
        setLoading(true)
        
        // Carregar dados reais do sistema
        await dataService.loadData()
        const data = dataService.getProfessors()
        
        // Ordenar professores por ordem alfabética
        const sortedData = data.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
        
        setProfessores(sortedData)
      } catch (error) {
        console.error('Erro ao carregar professores:', error)
      } finally {
        setLoading(false)
      }
    }

    loadProfessores()
  }, [])

  const getQualityBadge = (qualidade: string) => {
    switch (qualidade) {
      case 'Excelente':
        return 'badge-excellent'
      case 'Muito Bom':
        return 'badge-very-good'
      case 'Bom':
        return 'badge-good'
      case 'Regular':
        return 'badge-regular'
      default:
        return 'badge-needs-improvement'
    }
  }

  const toggleExpanded = (professorId: string) => {
    const newExpanded = new Set(expandedProfessors)
    if (newExpanded.has(professorId)) {
      newExpanded.delete(professorId)
    } else {
      newExpanded.add(professorId)
    }
    setExpandedProfessors(newExpanded)
  }

  const filteredProfessores = professores.filter(prof => {
    const matchesSearch = prof.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesQuality = filterQuality === 'all' || prof.summary.quality === filterQuality
    return matchesSearch && matchesQuality
  })

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="card animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-uirapuru-800 mb-2">
          Professores
        </h1>
        <p className="text-uirapuru-600">
          Gestão e análise de desempenho docente
        </p>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-6"
      >
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total</p>
              <p className="text-2xl font-bold text-uirapuru-800">{professores.length}</p>
            </div>
            <Users className="w-8 h-8 text-uirapuru-600" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Excelentes</p>
              <p className="text-2xl font-bold text-green-600">
                {professores.filter(p => p.summary.quality === 'Excelente').length}
              </p>
            </div>
            <Award className="w-8 h-8 text-green-600" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Média Geral</p>
              <p className="text-2xl font-bold text-uirapuru-800">
                {professores.length > 0 ? (professores.reduce((acc, p) => acc + p.summary.averageScore, 0) / professores.length).toFixed(2) : '0.00'}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-uirapuru-600" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Satisfação</p>
              <p className="text-2xl font-bold text-uirapuru-800">
                {professores.length > 0 ? (professores.reduce((acc, p) => acc + p.summary.averageSatisfaction, 0) / professores.length).toFixed(1) : '0.0'}%
              </p>
            </div>
            <Star className="w-8 h-8 text-uirapuru-600" />
          </div>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="card"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar professor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-uirapuru-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={filterQuality}
                onChange={(e) => setFilterQuality(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-uirapuru-500"
              >
                <option value="all">Todas as Qualidades</option>
                <option value="Excelente">Excelente</option>
                <option value="Muito Bom">Muito Bom</option>
                <option value="Bom">Bom</option>
                <option value="Regular">Regular</option>
                <option value="Precisa Melhorar">Precisa Melhorar</option>
              </select>
            </div>
            
            <button className="btn-secondary flex items-center space-x-2">
              <Download className="w-4 h-4" />
              <span>Exportar</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Professores List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="space-y-4"
      >
        {filteredProfessores.map((professor, index) => (
          <motion.div
            key={professor.professorId}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="card-hover"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4 flex-1 min-w-0">
                <div className="w-12 h-12 bg-uirapuru-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-uirapuru-800 font-bold text-lg">
                    {professor.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </span>
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900 break-words leading-tight mb-1">
                    {professor.name}
                  </h3>
                  <p className="text-sm text-gray-600 break-words">
                    {professor.performanceByForm?.length || 0} turma(s) • {professor.summary?.totalForms || 0} formulário(s)
                  </p>
                  
                  {/* Turmas do Professor */}
                  <div className="mt-2">
                    <div className="flex flex-wrap gap-1">
                      {dataService.getTurmasByProfessor(professor).map((turma, index) => {
                        // Simplificar o nome da turma
                        const turmaSimplificada = turma
                          .replace('Avaliação do Colégio pelos Alunos (', '')
                          .replace(')', '')
                          .replace('Ensino Médio', 'EM')
                          .replace('Ensino Fundamental II', 'EF II')
                          .replace('Ensino Fundamental I', 'EF I')
                        
                        return (
                          <span 
                            key={index}
                            className="inline-block bg-uirapuru-100 text-uirapuru-700 text-xs px-2 py-1 rounded-full font-medium"
                            title={turma} // Tooltip com nome completo
                          >
                            {turmaSimplificada}
                          </span>
                        )
                      })}
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className={`badge ${getQualityBadge(professor.summary?.quality || 'Não Avaliado')}`}>
                      {professor.summary?.quality || 'Não Avaliado'}
                    </span>
                    <span className="text-sm text-gray-500">
                      {professor.summary?.totalQuestions || 0} avaliações
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-6 flex-shrink-0">
                <div className="text-right">
                  <div className="text-2xl font-bold text-uirapuru-800">
                    {professor.summary?.averageScore ? professor.summary.averageScore.toFixed(2) : '0.00'}
                    <span className="text-lg font-normal text-gray-600 ml-1">
                      ({professor.summary?.averageScore ? (professor.summary.averageScore * 20).toFixed(0) : '0'}%)
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    {professor.summary?.averageSatisfaction ? professor.summary.averageSatisfaction.toFixed(1) : '0.0'}% satisfação
                  </div>
                </div>
                
                <button className="btn-primary flex items-center space-x-2 whitespace-nowrap">
                  <Eye className="w-4 h-4" />
                  <span>Ver Detalhes</span>
                </button>
              </div>
            </div>
            
            {/* Pontos Fortes e Áreas de Atenção */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-green-700 mb-2">Pontos Fortes</h4>
                  <div className="flex flex-wrap gap-2">
                    {professor.strengths && professor.strengths.length > 0 ? (
                      <>
                        {professor.strengths.slice(0, 3).map((ponto, i) => (
                          <span key={i} className="badge-excellent text-xs">
                            {ponto.category}
                          </span>
                        ))}
                        {professor.strengths.length > 3 && (
                          <span className="badge-excellent text-xs">
                            +{professor.strengths.length - 3} mais
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-xs text-gray-500">Nenhum ponto forte identificado</span>
                    )}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-orange-700 mb-2">Áreas de Atenção</h4>
                  <div className="flex flex-wrap gap-2">
                    {professor.areasOfAttention && professor.areasOfAttention.length > 0 ? (
                      professor.areasOfAttention.map((area, i) => (
                        <span key={i} className="badge-regular text-xs">
                          {area.category}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-500">Nenhuma área de atenção identificada</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Professores Não Avaliados */}
      {dataService.getUnevaluatedProfessors().length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Clock className="w-6 h-6 text-orange-500 mr-2" />
              Professores Aguardando Avaliação
            </h2>
            <div className="text-sm text-orange-600 bg-orange-100 px-3 py-1 rounded-full">
              {dataService.getUnevaluatedProfessors().length} professores
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dataService.getUnevaluatedProfessors().map((professor, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-gradient-to-br from-orange-50 to-yellow-50 p-6 rounded-lg border border-orange-200 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 break-words leading-tight mb-1">
                      {professor.name}
                    </h3>
                    <p className="text-sm text-orange-600 font-medium">
                      {professor.level}
                    </p>
                  </div>
                  <div className="ml-4">
                    <Clock className="w-8 h-8 text-orange-500" />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Status:</span>
                    <span className="text-sm font-medium text-orange-700 bg-orange-100 px-2 py-1 rounded-full">
                      {professor.reason}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Formulários:</span>
                    <span className="text-sm font-medium text-gray-700">
                      {professor.formCount} turma(s)
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-orange-200">
                    <p className="text-xs text-orange-700 bg-orange-50 p-2 rounded">
                      💡 Este professor está cadastrado no sistema mas ainda não possui avaliações coletadas.
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 text-sm font-bold">ℹ️</span>
                </div>
              </div>
              <div className="ml-3">
                <h4 className="text-sm font-medium text-blue-900">
                  Informação sobre Professores Não Avaliados
                </h4>
                <p className="text-sm text-blue-700 mt-1">
                  Estes professores fazem parte do corpo docente do High School mas ainda não possuem avaliações coletadas.
                  Isso pode ocorrer quando as turmas ainda não responderam aos formulários ou quando o professor foi
                  recentemente contratado. Os dados serão atualizados automaticamente quando as avaliações forem coletadas.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
