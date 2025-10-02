'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Users, 
  BookOpen, 
  GraduationCap, 
  BarChart3, 
  TrendingUp,
  TrendingDown,
  Target,
  Zap,
  Star,
  AlertTriangle,
  CheckCircle,
  X,
  Plus,
  Search,
  Filter,
  Shuffle,
  Save,
  Share2,
  Download,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Info,
  Trophy,
  Award,
  Clock,
  Activity,
  ChevronDown,
  ChevronUp
} from 'lucide-react'

interface Entity {
  id: string
  name: string
  type: 'professor' | 'disciplina' | 'turma'
  average: number
  totalClasses?: number
  variation?: number
  quality: string
  classes?: any[]
  level?: string
  totalQuestions?: number
}

interface ComparisonResult {
  entityA: Entity
  entityB: Entity
  metrics: {
    scoreDifference: number
    percentageDifference: number
    qualityComparison: string
    insights: string[]
    recommendations: string[]
  }
  visualizations: {
    radarData: any
    barData: any
  }
}

export default function Comparacoes() {
  const [entities, setEntities] = useState<Entity[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState<'professor' | 'disciplina' | 'turma' | 'all'>('all')
  const [selectedQuality, setSelectedQuality] = useState<string>('all')
  const [selectedEntities, setSelectedEntities] = useState<Entity[]>([])
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null)
  const [showComparison, setShowComparison] = useState(false)
  const [savedComparisons, setSavedComparisons] = useState<ComparisonResult[]>([])
  const [activeTab, setActiveTab] = useState<'select' | 'compare' | 'saved'>('select')
  const [expandedEntity, setExpandedEntity] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      
      const response = await fetch('/api/data/cross-analysis')
      if (response.ok) {
        const data = await response.json()
        
        const allEntities = [
          ...data.professors.map((p: any) => ({ 
            ...p, 
            type: 'professor' as const,
            quality: p.quality || getQualityLabel(p.average)
          })),
          ...data.disciplines.map((d: any) => ({ 
            ...d, 
            type: 'disciplina' as const,
            quality: d.quality || getQualityLabel(d.average)
          })),
          ...data.turmas.map((t: any) => ({ 
            ...t, 
            type: 'turma' as const,
            quality: t.quality || getQualityLabel(t.average)
          }))
        ]
        
        setEntities(allEntities)
        console.log(`📊 Carregados: ${allEntities.length} entidades`)
      } else {
        // Fallback com dados mock expandidos
        const mockEntities: Entity[] = [
          // Professores (ordem alfabética)
          {
            id: 'PROF_2',
            name: 'André Guelli',
            type: 'professor',
            average: 4.05,
            totalClasses: 2,
            variation: 0.27,
            quality: 'Muito Bom'
          },
          {
            id: 'PROF_5',
            name: 'Carlos Eduardo Guariglia',
            type: 'professor',
            average: 4.19,
            totalClasses: 2,
            variation: 0.30,
            quality: 'Muito Bom'
          },
          {
            id: 'PROF_3',
            name: 'Caio Cappelli de Paula',
            type: 'professor',
            average: 4.07,
            totalClasses: 3,
            variation: 0.38,
            quality: 'Muito Bom'
          },
          {
            id: 'PROF_1',
            name: 'Denise Lúcia Sarmento Lopes',
            type: 'professor',
            average: 4.02,
            totalClasses: 4,
            variation: 0.39,
            quality: 'Muito Bom'
          },
          {
            id: 'PROF_4',
            name: 'Maria Carolina Scudeler Silva',
            type: 'professor',
            average: 4.31,
            totalClasses: 2,
            variation: 0.03,
            quality: 'Muito Bom'
          },
          // Disciplinas (ordem alfabética)
          {
            id: 'DISC_1',
            name: 'Arte',
            type: 'disciplina',
            average: 4.14,
            totalClasses: 8,
            variation: 0.72,
            quality: 'Muito Bom'
          },
          {
            id: 'DISC_4',
            name: 'Educação Física',
            type: 'disciplina',
            average: 4.18,
            totalClasses: 9,
            variation: 0.67,
            quality: 'Muito Bom'
          },
          {
            id: 'DISC_5',
            name: 'Inglês',
            type: 'disciplina',
            average: 4.22,
            totalClasses: 7,
            variation: 0.55,
            quality: 'Muito Bom'
          },
          {
            id: 'DISC_2',
            name: 'Matemática',
            type: 'disciplina',
            average: 4.25,
            totalClasses: 6,
            variation: 0.45,
            quality: 'Muito Bom'
          },
          {
            id: 'DISC_3',
            name: 'Português',
            type: 'disciplina',
            average: 4.20,
            totalClasses: 6,
            variation: 0.38,
            quality: 'Muito Bom'
          },
          // Turmas (ordem por nível educacional)
          {
            id: 'TURMA_6A',
            name: 'Ensino Fundamental II - 6º ano',
            type: 'turma',
            average: 4.28,
            totalQuestions: 45,
            level: 'Ensino Fundamental II',
            grade: '6º ano',
            totalProfessors: 8,
            quality: 'Muito Bom'
          },
          {
            id: 'TURMA_7A',
            name: 'Ensino Fundamental II - 7º ano',
            type: 'turma',
            average: 4.25,
            totalQuestions: 48,
            level: 'Ensino Fundamental II',
            grade: '7º ano',
            totalProfessors: 9,
            quality: 'Muito Bom'
          },
          {
            id: 'TURMA_8A',
            name: 'Ensino Fundamental II - 8º ano',
            type: 'turma',
            average: 4.22,
            totalQuestions: 52,
            level: 'Ensino Fundamental II',
            grade: '8º ano',
            totalProfessors: 10,
            quality: 'Muito Bom'
          },
          {
            id: 'TURMA_9A',
            name: 'Ensino Fundamental II - 9º ano',
            type: 'turma',
            average: 4.15,
            totalQuestions: 55,
            level: 'Ensino Fundamental II',
            grade: '9º ano',
            totalProfessors: 11,
            quality: 'Muito Bom'
          },
          {
            id: 'TURMA_1A',
            name: 'Ensino Médio - 1ª série',
            type: 'turma',
            average: 4.18,
            totalQuestions: 58,
            level: 'Ensino Médio',
            grade: '1ª série',
            totalProfessors: 12,
            quality: 'Muito Bom'
          },
          {
            id: 'TURMA_2A',
            name: 'Ensino Médio - 2ª série',
            type: 'turma',
            average: 4.12,
            totalQuestions: 60,
            level: 'Ensino Médio',
            grade: '2ª série',
            totalProfessors: 13,
            quality: 'Muito Bom'
          },
          {
            id: 'TURMA_3A',
            name: 'Ensino Médio - 3ª série',
            type: 'turma',
            average: 4.08,
            totalQuestions: 62,
            level: 'Ensino Médio',
            grade: '3ª série',
            totalProfessors: 14,
            quality: 'Muito Bom'
          }
        ]
        
        setEntities(mockEntities)
        console.log(`📊 Usando dados mock: ${mockEntities.length} entidades`)
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  const getFilteredEntities = () => {
    let filtered = entities
    
    if (selectedType !== 'all') {
      filtered = filtered.filter(e => e.type === selectedType)
    }
    
    if (selectedQuality !== 'all') {
      filtered = filtered.filter(e => e.quality === selectedQuality)
    }
    
    if (searchTerm) {
      filtered = filtered.filter(e => 
        e.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    // Aplicar ordenação específica por tipo
    filtered.sort((a, b) => {
      if (a.type === 'turma' && b.type === 'turma') {
        // Turmas: ordenar por nível educacional e depois por série
        return sortTurmas(a, b)
      } else if (a.type === 'professor' && b.type === 'professor') {
        // Professores: ordem alfabética
        return a.name.localeCompare(b.name, 'pt-BR')
      } else if (a.type === 'disciplina' && b.type === 'disciplina') {
        // Disciplinas: ordem alfabética
        return a.name.localeCompare(b.name, 'pt-BR')
      } else if (a.type !== b.type) {
        // Se tipos diferentes, manter ordem original
        return 0
      }
      return 0
    })
    
    return filtered
  }

  const sortTurmas = (a: Entity, b: Entity) => {
    // Definir ordem dos níveis educacionais
    const levelOrder = {
      'Ensino Fundamental I': 1,
      'Ensino Fundamental II': 2,
      'Ensino Médio': 3,
      'High School': 4
    }
    
    const levelA = a.level || ''
    const levelB = b.level || ''
    
    // Se níveis diferentes, ordenar por nível
    if (levelA !== levelB) {
      return (levelOrder[levelA as keyof typeof levelOrder] || 999) - 
             (levelOrder[levelB as keyof typeof levelOrder] || 999)
    }
    
    // Se mesmo nível, ordenar por série/ano
    const gradeA = extractGradeNumber(a.name)
    const gradeB = extractGradeNumber(b.name)
    
    return gradeA - gradeB
  }

  const extractGradeNumber = (name: string): number => {
    // Extrair número da série/ano do nome da turma
    const match = name.match(/(\d+)(?:º ano|ª série)/i)
    return match ? parseInt(match[1]) : 999
  }

  const handleEntitySelect = (entity: Entity) => {
    if (selectedEntities.length < 2 && !selectedEntities.some(e => e.id === entity.id)) {
      setSelectedEntities(prev => [...prev, entity])
    }
  }

  const handleEntityRemove = (entityId: string) => {
    setSelectedEntities(prev => prev.filter(e => e.id !== entityId))
  }

  const performComparison = () => {
    if (selectedEntities.length !== 2) return

    const [entityA, entityB] = selectedEntities
    const result = generateComparisonResult(entityA, entityB)
    setComparisonResult(result)
    setShowComparison(true)
    setActiveTab('compare')
  }

  const generateComparisonResult = (entityA: Entity, entityB: Entity): ComparisonResult => {
    const avgA = entityA.average
    const avgB = entityB.average
    const variationA = entityA.variation || 0
    const variationB = entityB.variation || 0

    const scoreDifference = avgA - avgB
    const percentageDifference = ((avgA - avgB) / Math.max(avgA, avgB)) * 100

    let qualityComparison = 'Similar'
    if (Math.abs(scoreDifference) > 0.2) {
      qualityComparison = scoreDifference > 0 ? `${entityA.name} supera ${entityB.name}` : `${entityB.name} supera ${entityA.name}`
    }

    const insights = generateInsights(entityA, entityB, scoreDifference)
    const recommendations = generateRecommendations(entityA, entityB, scoreDifference)

    return {
      entityA,
      entityB,
      metrics: {
        scoreDifference,
        percentageDifference,
        qualityComparison,
        insights,
        recommendations
      },
      visualizations: {
        radarData: generateRadarData(entityA, entityB),
        barData: generateBarData(entityA, entityB)
      }
    }
  }

  const generateInsights = (entityA: Entity, entityB: Entity, scoreDiff: number): string[] => {
    const insights: string[] = []

    if (Math.abs(scoreDiff) > 0.3) {
      const better = scoreDiff > 0 ? entityA : entityB
      insights.push(`${better.name} tem performance ${Math.abs(scoreDiff).toFixed(2)} pontos superior`)
    }

    if (entityA.type === entityB.type) {
      if (entityA.type === 'professor') {
        const classesA = entityA.totalClasses || 0
        const classesB = entityB.totalClasses || 0
        if (classesA !== classesB) {
          insights.push(`${entityA.name} atende ${classesA} turmas, ${entityB.name} atende ${classesB}`)
        }
      }
    }

    const variationA = entityA.variation || 0
    const variationB = entityB.variation || 0
    if (Math.abs(variationA - variationB) > 0.2) {
      const moreConsistent = variationA < variationB ? entityA : entityB
      insights.push(`${moreConsistent.name} apresenta performance mais consistente`)
    }

    return insights
  }

  const generateRecommendations = (entityA: Entity, entityB: Entity, scoreDiff: number): string[] => {
    const recommendations: string[] = []

    if (scoreDiff > 0.2) {
      recommendations.push(`${entityB.name} pode aprender com as práticas de ${entityA.name}`)
    } else if (scoreDiff < -0.2) {
      recommendations.push(`${entityA.name} pode aprender com as práticas de ${entityB.name}`)
    }

    const variationA = entityA.variation || 0
    const variationB = entityB.variation || 0
    if (variationA > 0.5) {
      recommendations.push(`${entityA.name} precisa padronizar sua performance entre turmas`)
    }
    if (variationB > 0.5) {
      recommendations.push(`${entityB.name} precisa padronizar sua performance entre turmas`)
    }

    return recommendations
  }

  const generateRadarData = (entityA: Entity, entityB: Entity) => {
    return {
      labels: ['Performance', 'Consistência', 'Impacto', 'Qualidade'],
      datasets: [
        {
          label: entityA.name,
          data: [
            entityA.average,
            5 - (entityA.variation || 0),
            entityA.totalClasses || 1,
            entityA.average * 0.9
          ],
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.2)'
        },
        {
          label: entityB.name,
          data: [
            entityB.average,
            5 - (entityB.variation || 0),
            entityB.totalClasses || 1,
            entityB.average * 0.9
          ],
          borderColor: 'rgb(16, 185, 129)',
          backgroundColor: 'rgba(16, 185, 129, 0.2)'
        }
      ]
    }
  }

  const generateBarData = (entityA: Entity, entityB: Entity) => {
    return {
      labels: ['Pontuação Geral', 'Consistência', 'Número de Turmas'],
      datasets: [
        {
          label: entityA.name,
          data: [entityA.average, 5 - (entityA.variation || 0), entityA.totalClasses || 1],
          backgroundColor: 'rgba(59, 130, 246, 0.8)'
        },
        {
          label: entityB.name,
          data: [entityB.average, 5 - (entityB.variation || 0), entityB.totalClasses || 1],
          backgroundColor: 'rgba(16, 185, 129, 0.8)'
        }
      ]
    }
  }

  const getEntityIcon = (type: string) => {
    switch (type) {
      case 'professor': return <Users className="w-5 h-5" />
      case 'disciplina': return <BookOpen className="w-5 h-5" />
      case 'turma': return <GraduationCap className="w-5 h-5" />
      default: return <Target className="w-5 h-5" />
    }
  }

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'Excelente': return 'bg-green-100 text-green-800 border-green-200'
      case 'Muito Bom': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'Bom': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'Regular': return 'bg-orange-100 text-orange-800 border-orange-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getQualityIcon = (quality: string) => {
    switch (quality) {
      case 'Excelente': return <Trophy className="w-4 h-4" />
      case 'Muito Bom': return <Star className="w-4 h-4" />
      case 'Bom': return <Award className="w-4 h-4" />
      case 'Regular': return <AlertTriangle className="w-4 h-4" />
      default: return <Target className="w-4 h-4" />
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

  const filteredEntities = getFilteredEntities()

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-uirapuru-800 mb-2">
          Sistema de Comparações Avançado
        </h1>
        <p className="text-gray-600">
          Compare professores e disciplinas de forma inteligente com análises detalhadas
        </p>
      </motion.div>

      {/* Tabs */}
      <div className="card">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {[
            { id: 'select', label: 'Selecionar', icon: Target },
            { id: 'compare', label: 'Comparar', icon: BarChart3 },
            { id: 'saved', label: 'Salvas', icon: Save }
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-all ${
                  activeTab === tab.id
                    ? 'bg-white text-uirapuru-800 shadow-sm'
                    : 'text-gray-600 hover:text-uirapuru-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.id === 'select' && selectedEntities.length > 0 && (
                  <span className="bg-uirapuru-100 text-uirapuru-800 text-xs px-2 py-1 rounded-full">
                    {selectedEntities.length}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Conteúdo das Tabs */}
      <AnimatePresence mode="wait">
        {activeTab === 'select' && (
          <motion.div
            key="select"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-6"
          >
            {/* Filtros */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">🔍 Filtros e Busca</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Buscar</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Digite o nome..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-uirapuru-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tipo</label>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-uirapuru-500 focus:border-transparent"
                  >
                    <option value="all">Todos</option>
                    <option value="professor">Professores</option>
                    <option value="disciplina">Disciplinas</option>
                    <option value="turma">Turmas</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Qualidade</label>
                  <select
                    value={selectedQuality}
                    onChange={(e) => setSelectedQuality(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-uirapuru-500 focus:border-transparent"
                  >
                    <option value="all">Todas</option>
                    <option value="Excelente">Excelente</option>
                    <option value="Muito Bom">Muito Bom</option>
                    <option value="Bom">Bom</option>
                    <option value="Regular">Regular</option>
                  </select>
                </div>
                
                <div className="flex items-end">
                  <button
                    onClick={() => {
                      const randomEntities = filteredEntities.sort(() => 0.5 - Math.random()).slice(0, 2)
                      setSelectedEntities(randomEntities)
                    }}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                  >
                    <Shuffle className="w-4 h-4" />
                    <span>Aleatório</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Entidades Selecionadas */}
            {selectedEntities.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">🎯 Selecionadas para Comparação</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedEntities.map((entity) => (
                    <div key={entity.id} className={`p-4 rounded-lg border-2 ${getQualityColor(entity.quality)}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {getEntityIcon(entity.type)}
                          <div>
                            <p className="font-medium text-gray-900">{entity.name}</p>
                            <p className="text-sm text-gray-600">
                              {entity.average.toFixed(2)} ({entity.quality})
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleEntityRemove(entity.id)}
                          className="text-gray-400 hover:text-red-500"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                
                {selectedEntities.length === 2 && (
                  <div className="mt-4 flex justify-center">
                    <button
                      onClick={performComparison}
                      className="bg-uirapuru-600 text-white py-3 px-8 rounded-lg hover:bg-uirapuru-700 transition-colors flex items-center space-x-2 text-lg font-semibold"
                    >
                      <BarChart3 className="w-5 h-5" />
                      <span>Iniciar Comparação</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Lista de Entidades */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  📦 Entidades Disponíveis ({filteredEntities.length})
                </h3>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <span>Clique para selecionar</span>
                  <CheckCircle className="w-4 h-4" />
                </div>
              </div>
              
              {/* Indicação de Ordenação */}
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-2 text-sm text-blue-800">
                  <Info className="w-4 h-4" />
                  <span>
                    <strong>Ordenação automática:</strong> Professores e disciplinas por ordem alfabética • Turmas por nível educacional
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredEntities.map((entity) => (
                  <motion.div
                    key={entity.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleEntitySelect(entity)}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedEntities.some(e => e.id === entity.id)
                        ? 'border-uirapuru-500 bg-uirapuru-50 shadow-lg'
                        : `${getQualityColor(entity.quality)} hover:border-uirapuru-300 hover:shadow-md`
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        {getEntityIcon(entity.type)}
                        <span className="text-sm font-medium text-gray-600 capitalize">
                          {entity.type}
                        </span>
                      </div>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getQualityColor(entity.quality)}`}>
                        {getQualityIcon(entity.quality)}
                        <span>{entity.quality}</span>
                      </div>
                    </div>
                    
                    <h4 className="font-semibold text-gray-900 mb-2">{entity.name}</h4>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Performance:</span>
                        <span className="font-medium">{entity.average.toFixed(2)}</span>
                      </div>
                      
                      {entity.type === 'turma' ? (
                        <>
                          {entity.totalProfessors && (
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Professores:</span>
                              <span className="font-medium">{entity.totalProfessors}</span>
                            </div>
                          )}
                          {entity.totalQuestions && (
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Questões:</span>
                              <span className="font-medium">{entity.totalQuestions}</span>
                            </div>
                          )}
                          {entity.level && (
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Nível:</span>
                              <span className="font-medium">{entity.level}</span>
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          {entity.totalClasses && (
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Turmas:</span>
                              <span className="font-medium">{entity.totalClasses}</span>
                            </div>
                          )}
                          {entity.variation !== undefined && (
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Variação:</span>
                              <span className="font-medium">{entity.variation.toFixed(2)}</span>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                    
                    {selectedEntities.some(e => e.id === entity.id) && (
                      <div className="mt-3 flex items-center justify-center text-uirapuru-600">
                        <CheckCircle className="w-5 h-5" />
                        <span className="ml-1 text-sm font-medium">Selecionado</span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'compare' && comparisonResult && (
          <motion.div
            key="compare"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-6"
          >
            {/* Resultado da Comparação */}
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">📊 Resultado da Comparação</h3>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setSavedComparisons(prev => [...prev, comparisonResult])}
                    className="bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-1"
                  >
                    <Save className="w-4 h-4" />
                    <span>Salvar</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('select')}
                    className="bg-gray-600 text-white px-3 py-1 rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Comparação Principal */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center space-x-3 mb-4">
                    {getEntityIcon(comparisonResult.entityA.type)}
                    <h4 className="text-xl font-semibold">{comparisonResult.entityA.name}</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Performance:</span>
                      <span className="font-bold text-xl">{comparisonResult.entityA.average.toFixed(2)}</span>
                    </div>
                    {comparisonResult.entityA.type === 'turma' ? (
                      <>
                        {comparisonResult.entityA.totalProfessors && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Professores:</span>
                            <span className="font-bold">{comparisonResult.entityA.totalProfessors}</span>
                          </div>
                        )}
                        {comparisonResult.entityA.totalQuestions && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Questões:</span>
                            <span className="font-bold">{comparisonResult.entityA.totalQuestions}</span>
                          </div>
                        )}
                        {comparisonResult.entityA.level && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Nível:</span>
                            <span className="font-bold">{comparisonResult.entityA.level}</span>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        {comparisonResult.entityA.totalClasses && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Turmas:</span>
                            <span className="font-bold">{comparisonResult.entityA.totalClasses}</span>
                          </div>
                        )}
                        {comparisonResult.entityA.variation !== undefined && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Variação:</span>
                            <span className="font-bold">{comparisonResult.entityA.variation.toFixed(2)}</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="p-6 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center space-x-3 mb-4">
                    {getEntityIcon(comparisonResult.entityB.type)}
                    <h4 className="text-xl font-semibold">{comparisonResult.entityB.name}</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Performance:</span>
                      <span className="font-bold text-xl">{comparisonResult.entityB.average.toFixed(2)}</span>
                    </div>
                    {comparisonResult.entityB.type === 'turma' ? (
                      <>
                        {comparisonResult.entityB.totalProfessors && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Professores:</span>
                            <span className="font-bold">{comparisonResult.entityB.totalProfessors}</span>
                          </div>
                        )}
                        {comparisonResult.entityB.totalQuestions && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Questões:</span>
                            <span className="font-bold">{comparisonResult.entityB.totalQuestions}</span>
                          </div>
                        )}
                        {comparisonResult.entityB.level && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Nível:</span>
                            <span className="font-bold">{comparisonResult.entityB.level}</span>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        {comparisonResult.entityB.totalClasses && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Turmas:</span>
                            <span className="font-bold">{comparisonResult.entityB.totalClasses}</span>
                          </div>
                        )}
                        {comparisonResult.entityB.variation !== undefined && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Variação:</span>
                            <span className="font-bold">{comparisonResult.entityB.variation.toFixed(2)}</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Métricas de Comparação */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <h5 className="font-semibold text-purple-900 mb-2 flex items-center">
                    <TrendingUp className="w-4 h-4 mr-1" />
                    Diferença de Performance
                  </h5>
                  <p className="text-2xl font-bold text-purple-800">
                    {comparisonResult.metrics.scoreDifference > 0 ? '+' : ''}
                    {comparisonResult.metrics.scoreDifference.toFixed(2)}
                  </p>
                  <p className="text-sm text-purple-600">
                    {Math.abs(comparisonResult.metrics.percentageDifference).toFixed(1)}% de diferença
                  </p>
                </div>

                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <h5 className="font-semibold text-orange-900 mb-2 flex items-center">
                    <Activity className="w-4 h-4 mr-1" />
                    Comparação de Qualidade
                  </h5>
                  <p className="text-lg font-bold text-orange-800">
                    {comparisonResult.metrics.qualityComparison}
                  </p>
                  <p className="text-sm text-orange-600">
                    Análise detalhada
                  </p>
                </div>

                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h5 className="font-semibold text-blue-900 mb-2 flex items-center">
                    <Target className="w-4 h-4 mr-1" />
                    Tipo de Análise
                  </h5>
                  <p className="text-lg font-bold text-blue-800 capitalize">
                    {comparisonResult.entityA.type === comparisonResult.entityB.type ? 'Direta' : 'Cruzada'}
                  </p>
                  <p className="text-sm text-blue-600">
                    {comparisonResult.entityA.type} vs {comparisonResult.entityB.type}
                  </p>
                </div>
              </div>

              {/* Insights e Recomendações */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <h5 className="font-semibold text-yellow-900 mb-2 flex items-center">
                    <Zap className="w-4 h-4 mr-1" />
                    Insights Principais
                  </h5>
                  <ul className="space-y-1">
                    {comparisonResult.metrics.insights.map((insight, index) => (
                      <li key={index} className="text-sm text-yellow-800 flex items-start">
                        <span className="mr-2">•</span>
                        <span>{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <h5 className="font-semibold text-green-900 mb-2 flex items-center">
                    <Target className="w-4 h-4 mr-1" />
                    Recomendações
                  </h5>
                  <ul className="space-y-1">
                    {comparisonResult.metrics.recommendations.map((rec, index) => (
                      <li key={index} className="text-sm text-green-800 flex items-start">
                        <span className="mr-2">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'saved' && (
          <motion.div
            key="saved"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-6"
          >
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">💾 Comparações Salvas</h3>
              
              {savedComparisons.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Save className="w-8 h-8 mx-auto mb-2" />
                  <p>Nenhuma comparação salva ainda</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {savedComparisons.map((comparison, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg border">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-2">
                            {getEntityIcon(comparison.entityA.type)}
                            <span className="font-medium">{comparison.entityA.name}</span>
                          </div>
                          <ArrowRight className="w-4 h-4 text-gray-400" />
                          <div className="flex items-center space-x-2">
                            {getEntityIcon(comparison.entityB.type)}
                            <span className="font-medium">{comparison.entityB.name}</span>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => {
                              setComparisonResult(comparison)
                              setActiveTab('compare')
                            }}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setSavedComparisons(prev => prev.filter((_, i) => i !== index))
                            }}
                            className="text-red-600 hover:text-red-800"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function getQualityLabel(average: number): string {
  if (average >= 4.5) return 'Excelente'
  if (average >= 4.0) return 'Muito Bom'
  if (average >= 3.5) return 'Bom'
  if (average >= 3.0) return 'Regular'
  return 'Crítico'
}