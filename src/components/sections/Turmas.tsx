'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  GraduationCap, 
  TrendingUp, 
  Users, 
  Award,
  Eye,
  Download,
  BarChart3,
  Calendar,
  AlertTriangle,
  BookOpen,
  Info
} from 'lucide-react'
import { dataService, TurmaData } from '@/lib/dataService'

export default function Turmas() {
  const [turmas, setTurmas] = useState<TurmaData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadTurmas = async () => {
      try {
        setLoading(true)
        
        // Carregar dados reais do sistema
        await dataService.loadData()
        const data = dataService.getTurmas()
        
        // Ordenar turmas por ordem do sistema educacional
        const sortedTurmas = data.sort((a, b) => {
          // Definir ordem do sistema educacional
          const educationOrder: { [key: string]: number } = {
            'Ensino Fundamental I': 1,
            'Ensino Fundamental II': 2,
            'Ensino Médio': 3
          }
          
          // Extrair nível educacional
          const levelA = a.level.fullDescription.split(' - ')[0]
          const levelB = b.level.fullDescription.split(' - ')[0]
          
          // Comparar por nível educacional
          if (educationOrder[levelA] !== educationOrder[levelB]) {
            return educationOrder[levelA] - educationOrder[levelB]
          }
          
          // Se mesmo nível, ordenar por série (menor para maior)
          const serieA = parseInt(a.level.fullDescription.split(' - ')[1]?.match(/\d+/)?.[0] || '0')
          const serieB = parseInt(b.level.fullDescription.split(' - ')[1]?.match(/\d+/)?.[0] || '0')
          
          return serieA - serieB // Ordem crescente (série menor primeiro)
        })
        
        setTurmas(sortedTurmas)
      } catch (error) {
        console.error('Erro ao carregar turmas:', error)
      } finally {
        setLoading(false)
      }
    }

    loadTurmas()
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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="card animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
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
          Turmas
        </h1>
        <p className="text-uirapuru-600">
          Análise de performance por turma e série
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
              <p className="text-sm text-gray-600">Total de Turmas</p>
              <p className="text-2xl font-bold text-uirapuru-800">{turmas.length}</p>
            </div>
            <GraduationCap className="w-8 h-8 text-uirapuru-600" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total de Disciplinas</p>
              <p className="text-2xl font-bold text-uirapuru-800">
                {turmas.reduce((acc, t) => acc + (t.performanceByDiscipline?.length || 0), 0)}
              </p>
            </div>
            <Users className="w-8 h-8 text-uirapuru-600" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Média Geral</p>
              <p className="text-2xl font-bold text-uirapuru-800">
                {turmas.length > 0 ? (turmas.reduce((acc, t) => acc + t.summary.averageScore, 0) / turmas.length).toFixed(2) : '0.00'}
                <span className="text-lg font-normal text-gray-600 ml-1">
                  ({(turmas.length > 0 ? (turmas.reduce((acc, t) => acc + t.summary.averageScore, 0) / turmas.length) * 20 : 0).toFixed(0)}%)
                </span>
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-uirapuru-600" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Excelentes</p>
              <p className="text-2xl font-bold text-green-600">
                {turmas.filter(t => t.summary.quality === 'Excelente').length}
              </p>
            </div>
            <Award className="w-8 h-8 text-green-600" />
          </div>
        </div>
      </motion.div>

      {/* Turmas List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="space-y-6"
      >
        {turmas.map((turma, index) => (
          <motion.div
            key={turma.formId}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="card-hover"
          >
            {/* Turma Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-uirapuru-100 rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-uirapuru-800" />
                </div>
                
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    {turma.title}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {turma.level.fullDescription}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-6">
                <div className="text-right">
                  <div className="text-3xl font-bold text-uirapuru-800">
                    {turma.summary.averageScore.toFixed(2)}
                    <span className="text-xl font-normal text-gray-600 ml-1">
                      ({(turma.summary.averageScore * 20).toFixed(0)}%)
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    {turma.summary.totalQuestions} avaliações
                  </div>
                </div>
                
                <span className={`badge ${getQualityBadge(turma.summary.quality)}`}>
                  {turma.summary.quality}
                </span>
                
                <button className="btn-primary flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4" />
                  <span>Análise</span>
                </button>
              </div>
            </div>

            {/* Disciplinas */}
            <div className="border-t border-gray-100 pt-4">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Performance por Disciplina</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {turma.performanceByDiscipline.slice(0, 8).map((disciplina, i) => (
                  <div key={i} className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-gray-900 text-sm break-words leading-tight flex-1 min-w-0">
                        {disciplina.disciplineName}
                      </h5>
                      <span className="text-lg font-bold text-uirapuru-800 flex-shrink-0 ml-2">
                        {disciplina.averageScore.toFixed(1)}
                        <span className="text-sm font-normal text-gray-600 ml-1">
                          ({(disciplina.averageScore * 20).toFixed(0)}%)
                        </span>
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 break-words">
                      {disciplina.totalQuestions} avaliações • {disciplina.quality}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Ações */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center space-x-4">
                <button className="btn-secondary flex items-center space-x-2">
                  <Calendar className="w-4 h-4" />
                  <span>Histórico</span>
                </button>
                
                <button className="btn-secondary flex items-center space-x-2">
                  <Download className="w-4 h-4" />
                  <span>Relatório</span>
                </button>
              </div>
              
              <div className="text-sm text-gray-500">
                {turma.summary.totalQuestions} avaliações coletadas
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Disciplinas Órfãs - Seção Informativa */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="card border-orange-200 bg-orange-50"
      >
        <div className="flex items-start space-x-4">
          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
          </div>
          
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-orange-800 mb-2">
              Disciplinas Órfãs Identificadas
            </h3>
            <p className="text-sm text-orange-700 mb-4">
              Foram identificadas <strong>11 disciplinas</strong> que não aparecem em nenhuma turma específica. 
              Essas disciplinas têm avaliações válidas mas podem ser:
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="bg-white rounded-lg p-3 border border-orange-200">
                <div className="flex items-center space-x-2 mb-2">
                  <BookOpen className="w-4 h-4 text-orange-600" />
                  <span className="font-medium text-orange-800">Disciplinas Eletivas</span>
                </div>
                <p className="text-xs text-orange-700">
                  6 disciplinas eletivas que podem não estar sendo ofertadas em todas as turmas
                </p>
              </div>
              
              <div className="bg-white rounded-lg p-3 border border-orange-200">
                <div className="flex items-center space-x-2 mb-2">
                  <Info className="w-4 h-4 text-orange-600" />
                  <span className="font-medium text-orange-800">Disciplinas Especiais</span>
                </div>
                <p className="text-xs text-orange-700">
                  5 disciplinas especiais (Educação Física, Ciências, Laboratórios, etc.)
                </p>
              </div>
            </div>
            
            <div className="text-xs text-orange-600">
              <strong>Nota:</strong> Todas essas disciplinas têm professores e avaliações válidas. 
              Elas podem estar sendo avaliadas em seções separadas ou serem disciplinas extracurriculares.
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
