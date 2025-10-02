'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Lightbulb, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle,
  Target,
  Users,
  BookOpen,
  Award,
  Download,
  RefreshCw
} from 'lucide-react'

interface Insight {
  id: string
  titulo: string
  descricao: string
  tipo: 'positivo' | 'atencao' | 'recomendacao'
  prioridade: 'alta' | 'media' | 'baixa'
  categoria: string
  dados: {
    valor: string
    comparacao?: string
    tendencia?: 'up' | 'down' | 'stable'
  }
  acoes: string[]
}

export default function Insights() {
  const [insights, setInsights] = useState<Insight[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadInsights = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const mockInsights: Insight[] = [
          {
            id: '1',
            titulo: 'Excelência em Música',
            descricao: 'A disciplina de Música apresenta o melhor desempenho institucional, com média de 4.51 e 90.2% de satisfação. Este resultado reflete a qualidade excepcional do ensino e a motivação dos alunos.',
            tipo: 'positivo',
            prioridade: 'baixa',
            categoria: 'Disciplina',
            dados: {
              valor: '4.51',
              comparacao: '+0.15 vs média geral',
              tendencia: 'up'
            },
            acoes: [
              'Compartilhar práticas pedagógicas com outras disciplinas',
              'Documentar metodologias de sucesso',
              'Considerar expansão da carga horária'
            ]
          },
          {
            id: '2',
            titulo: 'Variação em Matemática',
            descricao: 'A disciplina de Matemática apresenta variação significativa entre professores (0.22), indicando necessidade de padronização metodológica e alinhamento curricular.',
            tipo: 'atencao',
            prioridade: 'alta',
            categoria: 'Disciplina',
            dados: {
              valor: '0.22',
              comparacao: 'Variação alta (>0.2)',
              tendencia: 'stable'
            },
            acoes: [
              'Realizar workshop de alinhamento metodológico',
              'Criar banco de atividades padronizadas',
              'Implementar mentoria entre professores'
            ]
          },
          {
            id: '3',
            titulo: 'Performance Consistente',
            descricao: '86.2% dos professores apresentam classificação "Muito Bom" ou superior, demonstrando excelência geral no corpo docente e qualidade consistente do ensino.',
            tipo: 'positivo',
            prioridade: 'baixa',
            categoria: 'Professores',
            dados: {
              valor: '86.2%',
              comparacao: '50 professores',
              tendencia: 'up'
            },
            acoes: [
              'Reconhecer publicamente a excelência',
              'Compartilhar cases de sucesso',
              'Manter programas de desenvolvimento'
            ]
          },
          {
            id: '4',
            titulo: 'Oportunidade de Melhoria em Pontualidade',
            descricao: 'A categoria "Pontualidade" apresenta a menor média entre as categorias pedagógicas (4.28), indicando área de atenção para desenvolvimento profissional.',
            tipo: 'recomendacao',
            prioridade: 'media',
            categoria: 'Categoria',
            dados: {
              valor: '4.28',
              comparacao: 'Média mais baixa',
              tendencia: 'stable'
            },
            acoes: [
              'Oferecer treinamento em gestão de tempo',
              'Implementar sistema de lembretes',
              'Criar programa de mentoria específica'
            ]
          },
          {
            id: '5',
            titulo: 'Satisfação Institucional Elevada',
            descricao: 'A satisfação geral da instituição está em 89.2%, superando significativamente os benchmarks educacionais e refletindo a qualidade do ambiente de aprendizagem.',
            tipo: 'positivo',
            prioridade: 'baixa',
            categoria: 'Institucional',
            dados: {
              valor: '89.2%',
              comparacao: '+15% vs benchmark',
              tendencia: 'up'
            },
            acoes: [
              'Documentar fatores de sucesso',
              'Comunicar resultados à comunidade',
              'Manter práticas que geram satisfação'
            ]
          }
        ]
        
        setInsights(mockInsights)
      } catch (error) {
        console.error('Erro ao carregar insights:', error)
      } finally {
        setLoading(false)
      }
    }

    loadInsights()
  }, [])

  const getInsightIcon = (tipo: string) => {
    switch (tipo) {
      case 'positivo':
        return <CheckCircle className="w-6 h-6 text-green-600" />
      case 'atencao':
        return <AlertTriangle className="w-6 h-6 text-orange-600" />
      case 'recomendacao':
        return <Target className="w-6 h-6 text-blue-600" />
      default:
        return <Lightbulb className="w-6 h-6 text-uirapuru-600" />
    }
  }

  const getInsightColor = (tipo: string) => {
    switch (tipo) {
      case 'positivo':
        return 'border-l-green-500 bg-green-50'
      case 'atencao':
        return 'border-l-orange-500 bg-orange-50'
      case 'recomendacao':
        return 'border-l-blue-500 bg-blue-50'
      default:
        return 'border-l-uirapuru-500 bg-uirapuru-50'
    }
  }

  const getPriorityBadge = (prioridade: string) => {
    switch (prioridade) {
      case 'alta':
        return 'badge-needs-improvement'
      case 'media':
        return 'badge-regular'
      case 'baixa':
        return 'badge-excellent'
      default:
        return 'badge-good'
    }
  }

  const getTendenciaIcon = (tendencia?: string) => {
    switch (tendencia) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-600" />
      case 'down':
        return <TrendingUp className="w-4 h-4 text-red-600 rotate-180" />
      default:
        return <div className="w-4 h-4 bg-gray-400 rounded-full"></div>
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="card animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const insightsPositivos = insights.filter(i => i.tipo === 'positivo')
  const insightsAtencao = insights.filter(i => i.tipo === 'atencao')
  const insightsRecomendacao = insights.filter(i => i.tipo === 'recomendacao')

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-uirapuru-800 mb-2">
              Insights IA
            </h1>
            <p className="text-uirapuru-600">
              Análises inteligentes e recomendações estratégicas
            </p>
          </div>
          
          <button className="btn-secondary flex items-center space-x-2">
            <RefreshCw className="w-4 h-4" />
            <span>Atualizar</span>
          </button>
        </div>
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
              <p className="text-sm text-gray-600">Total de Insights</p>
              <p className="text-2xl font-bold text-uirapuru-800">{insights.length}</p>
            </div>
            <Lightbulb className="w-8 h-8 text-uirapuru-600" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pontos Positivos</p>
              <p className="text-2xl font-bold text-green-600">{insightsPositivos.length}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Áreas de Atenção</p>
              <p className="text-2xl font-bold text-orange-600">{insightsAtencao.length}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-orange-600" />
          </div>
        </div>
        
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Recomendações</p>
              <p className="text-2xl font-bold text-blue-600">{insightsRecomendacao.length}</p>
            </div>
            <Target className="w-8 h-8 text-blue-600" />
          </div>
        </div>
      </motion.div>

      {/* Insights List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="space-y-6"
      >
        {insights.map((insight, index) => (
          <motion.div
            key={insight.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className={`card-hover border-l-4 ${getInsightColor(insight.tipo)}`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                {getInsightIcon(insight.tipo)}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {insight.titulo}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {insight.categoria}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <span className={`badge ${getPriorityBadge(insight.prioridade)}`}>
                  {insight.prioridade}
                </span>
                
                <button className="btn-secondary flex items-center space-x-2">
                  <Download className="w-4 h-4" />
                  <span>Relatório</span>
                </button>
              </div>
            </div>

            <p className="text-gray-700 mb-4">
              {insight.descricao}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <h4 className="text-sm font-medium text-gray-600 mb-2">Valor Principal</h4>
                <div className="flex items-center space-x-2">
                  <span className="text-2xl font-bold text-uirapuru-800">
                    {insight.dados.valor}
                  </span>
                  {getTendenciaIcon(insight.dados.tendencia)}
                </div>
                {insight.dados.comparacao && (
                  <p className="text-xs text-gray-500 mt-1">
                    {insight.dados.comparacao}
                  </p>
                )}
              </div>
              
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <h4 className="text-sm font-medium text-gray-600 mb-2">Categoria</h4>
                <div className="flex items-center space-x-2">
                  {insight.categoria === 'Professores' && <Users className="w-4 h-4 text-uirapuru-600" />}
                  {insight.categoria === 'Disciplina' && <BookOpen className="w-4 h-4 text-uirapuru-600" />}
                  {insight.categoria === 'Categoria' && <Award className="w-4 h-4 text-uirapuru-600" />}
                  {insight.categoria === 'Institucional' && <Target className="w-4 h-4 text-uirapuru-600" />}
                  <span className="font-medium text-gray-900">{insight.categoria}</span>
                </div>
              </div>
              
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <h4 className="text-sm font-medium text-gray-600 mb-2">Prioridade</h4>
                <span className={`badge ${getPriorityBadge(insight.prioridade)}`}>
                  {insight.prioridade}
                </span>
              </div>
            </div>

            {/* Ações Recomendadas */}
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <h4 className="text-sm font-medium text-gray-600 mb-3">Ações Recomendadas</h4>
              <div className="space-y-2">
                {insight.acoes.map((acao, i) => (
                  <div key={i} className="flex items-start space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{acao}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}
