'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Search, 
  Filter, 
  BookOpen, 
  TrendingUp, 
  Users, 
  Award,
  Eye,
  Download,
  BarChart3,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Building2,
  Star
} from 'lucide-react'
import { dataService, DisciplinaData } from '@/lib/dataService'

export default function Disciplinas() {
  const [disciplinas, setDisciplinas] = useState<DisciplinaData[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterQuality, setFilterQuality] = useState('all')
  const [expandedDisciplines, setExpandedDisciplines] = useState<Set<string>>(new Set())

  useEffect(() => {
    const loadDisciplinas = async () => {
      try {
        setLoading(true)
        
        // Carregar dados reais do sistema
        await dataService.loadData()
        const data = dataService.getDisciplines()
        
        setDisciplinas(data)
      } catch (error) {
        console.error('Erro ao carregar disciplinas:', error)
      } finally {
        setLoading(false)
      }
    }

    loadDisciplinas()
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

  const getVariacaoColor = (variacao: number) => {
    if (variacao <= 0.1) return 'text-green-600'
    if (variacao <= 0.2) return 'text-yellow-600'
    return 'text-red-600'
  }

  const toggleExpanded = (disciplineId: string) => {
    const newExpanded = new Set(expandedDisciplines)
    if (newExpanded.has(disciplineId)) {
      newExpanded.delete(disciplineId)
    } else {
      newExpanded.add(disciplineId)
    }
    setExpandedDisciplines(newExpanded)
  }

  const filteredDisciplinas = disciplinas.filter(disc => {
    const matchesSearch = disc.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesQuality = filterQuality === 'all' || disc.summary.quality === filterQuality
    return matchesSearch && matchesQuality
  })

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="card animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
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
          Disciplinas
        </h1>
        <p className="text-uirapuru-600">
          Análise de performance e qualidade das matérias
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
              <p className="text-2xl font-bold text-uirapuru-800">{disciplinas.length}</p>
            </div>
            <BookOpen className="w-8 h-8 text-uirapuru-600" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Excelentes</p>
              <p className="text-2xl font-bold text-green-600">
                {disciplinas.filter(d => d.summary.quality === 'Excelente').length}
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
                {disciplinas.length > 0 ? (disciplinas.reduce((acc, d) => acc + d.summary.averageScore, 0) / disciplinas.length).toFixed(2) : '0.00'}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-uirapuru-600" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Professores</p>
              <p className="text-2xl font-bold text-uirapuru-800">
                {disciplinas.reduce((acc, d) => acc + d.summary.totalProfessors, 0)}
              </p>
            </div>
            <Users className="w-8 h-8 text-uirapuru-600" />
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
                placeholder="Buscar disciplina..."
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

      {/* Disciplinas List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="space-y-4"
      >
        {filteredDisciplinas.map((disciplina, index) => (
          <motion.div
            key={disciplina.disciplineId}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="card-hover"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4 flex-1 min-w-0">
                <div className="w-12 h-12 bg-uirapuru-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <BookOpen className="w-6 h-6 text-uirapuru-800" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900 break-words leading-tight mb-1">
                    {disciplina.name}
                  </h3>
                  <p className="text-sm text-gray-600 break-words">
                    {disciplina.summary.totalProfessors} professor(es) • {disciplina.summary.totalForms} turma(s)
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className={`badge ${getQualityBadge(disciplina.summary.quality)}`}>
                      {disciplina.summary.quality}
                    </span>
                    <span className="text-sm text-gray-500">
                      {disciplina.summary.totalQuestions} avaliações
                    </span>
                    {disciplina.variationAnalysis?.professorVariation && (
                      <span className={`text-sm font-medium ${getVariacaoColor(disciplina.variationAnalysis.professorVariation)}`}>
                        Variação: {(disciplina.variationAnalysis.professorVariation * 100).toFixed(1)}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-6 flex-shrink-0">
                <div className="text-right">
                  <div className="text-2xl font-bold text-uirapuru-800">
                    {disciplina.summary.averageScore.toFixed(2)}
                    <span className="text-lg font-normal text-gray-600 ml-1">
                      ({(disciplina.summary.averageScore * 20).toFixed(0)}%)
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    {disciplina.summary.averageSatisfaction.toFixed(1)}% satisfação
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => toggleExpanded(disciplina.disciplineId)}
                    className="p-2 text-gray-400 hover:text-uirapuru-600 transition-colors"
                    title="Ver detalhes"
                  >
                    {expandedDisciplines.has(disciplina.disciplineId) ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                  <button className="btn-primary flex items-center space-x-2 whitespace-nowrap">
                    <BarChart3 className="w-4 h-4" />
                    <span>Análise</span>
                  </button>
                </div>
              </div>
            </div>
            
            {/* Informações Adicionais */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <h4 className="text-sm font-medium text-uirapuru-700 mb-2">Informações</h4>
              <div className="flex flex-wrap gap-2">
                <span className="badge-excellent text-xs">
                  {disciplina.summary.totalQuestions} avaliações
                </span>
                <span className="badge-excellent text-xs">
                  {disciplina.summary.totalProfessors} professor(es)
                </span>
                <span className="badge-excellent text-xs">
                  {disciplina.summary.totalForms} turma(s)
                </span>
              </div>
            </div>

            {/* Seção Expandível com Detalhes */}
            {expandedDisciplines.has(disciplina.disciplineId) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-4 pt-4 border-t border-gray-200"
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Professores */}
                  <div>
                    <h5 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <GraduationCap className="w-5 h-5 text-uirapuru-600 mr-2" />
                      Professores ({disciplina.performanceByProfessor?.length || 0})
                    </h5>
                    <div className="space-y-3">
                      {disciplina.performanceByProfessor?.map((prof, idx) => (
                        <div key={idx} className="bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center justify-between mb-2">
                            <h6 className="font-medium text-gray-900 text-sm">
                              {prof.professorName}
                            </h6>
                            <div className="flex items-center space-x-2">
                              <Star className="w-4 h-4 text-yellow-500" />
                              <span className="text-sm font-semibold text-uirapuru-600">
                                {prof.averageScore.toFixed(2)}
                                <span className="text-xs text-gray-500 ml-1">
                                  ({(prof.averageScore * 20).toFixed(0)}%)
                                </span>
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-xs text-gray-600">
                            <span>{prof.totalQuestions} avaliações</span>
                            <span className={`px-2 py-1 rounded-full text-xs ${getQualityBadge(prof.quality)}`}>
                              {prof.quality}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Turmas */}
                  <div>
                    <h5 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <Building2 className="w-5 h-5 text-uirapuru-600 mr-2" />
                      Turmas ({disciplina.performanceByForm?.length || 0})
                    </h5>
                    <div className="space-y-3">
                      {disciplina.performanceByForm?.map((form, idx) => {
                        const turmaName = dataService.getTurmaNameById(form.formId)
                        return (
                          <div key={idx} className="bg-gray-50 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-2">
                              <h6 className="font-medium text-gray-900 text-sm">
                                {turmaName || `Turma ${form.formId.substring(0, 8)}...`}
                              </h6>
                              <div className="flex items-center space-x-2">
                                <Star className="w-4 h-4 text-yellow-500" />
                                <span className="text-sm font-semibold text-uirapuru-600">
                                  {form.averageScore.toFixed(2)}
                                  <span className="text-xs text-gray-500 ml-1">
                                    ({(form.averageScore * 20).toFixed(0)}%)
                                  </span>
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between text-xs text-gray-600">
                              <span>Turma</span>
                              <span className={`px-2 py-1 rounded-full text-xs ${getQualityBadge(form.quality)}`}>
                                {form.quality}
                              </span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}
