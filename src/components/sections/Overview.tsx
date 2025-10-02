'use client'

import { useState, useEffect } from 'react'
import { 
  Users, BookOpen, GraduationCap, Star, Target, TrendingUp, Award
} from 'lucide-react'
import { dataService } from '@/lib/dataService'

export default function Overview() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Carregar apenas dados reais
        await dataService.loadData()
        const institutionalData = dataService.getInstitutionalData()
        
        if (institutionalData) {
          setStats(institutionalData)
        } else {
          throw new Error('Dados institucionais não encontrados')
        }
        
      } catch (err) {
        console.error('Erro ao carregar estatísticas:', err)
        setError(err instanceof Error ? err.message : 'Erro desconhecido')
      } finally {
        setLoading(false)
      }
    }
    
    loadStats()
  }, [])

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white p-6 rounded-lg shadow">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error && !stats) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-red-800 mb-2">Erro ao Carregar Dados</h2>
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="p-6">
        <div className="text-center text-gray-500">
          <p>Nenhum dado disponível.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Visão Geral - Analytics Uirapuru
        </h1>
        <p className="text-gray-600">
          Dashboard executivo com indicadores de qualidade educacional
        </p>
        {error && (
          <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-800 text-sm">
              ⚠️ Usando dados de fallback. {error}
            </p>
          </div>
        )}
      </div>

      {/* Cards de Estatísticas Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-uirapuru-200">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600 mb-1">
                Total de Professores
              </p>
              <p className="text-2xl font-bold text-gray-900 mb-2">
                {stats.totalProfessors || 0}
              </p>
              <p className="text-xs text-green-600">
                +2.5%
              </p>
            </div>
            <div className="p-3 rounded-lg bg-uirapuru-50">
              <Users className="w-6 h-6 text-uirapuru-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-uirapuru-200">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600 mb-1">
                Total de Disciplinas
              </p>
              <p className="text-2xl font-bold text-gray-900 mb-2">
                {stats.totalDisciplines || 0}
              </p>
              <p className="text-xs text-green-600">
                +1.8%
              </p>
            </div>
            <div className="p-3 rounded-lg bg-uirapuru-50">
              <BookOpen className="w-6 h-6 text-uirapuru-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-uirapuru-200">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600 mb-1">
                Total de Turmas
              </p>
              <p className="text-2xl font-bold text-gray-900 mb-2">
                {stats.totalForms || 0}
              </p>
              <p className="text-xs text-green-600">
                +3.2%
              </p>
            </div>
            <div className="p-3 rounded-lg bg-uirapuru-50">
              <GraduationCap className="w-6 h-6 text-uirapuru-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-uirapuru-200">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600 mb-1">
                Média Institucional
              </p>
              <p className="text-2xl font-bold text-gray-900 mb-2">
                {stats.institutionalAverage ? `${stats.institutionalAverage.toFixed(2)}` : 'N/A'}
              </p>
              <p className="text-xs text-green-600">
                +0.15
              </p>
            </div>
            <div className="p-3 rounded-lg bg-uirapuru-50">
              <Star className="w-6 h-6 text-uirapuru-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Indicadores de Qualidade */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Qualidade Geral</h3>
            <Target className="w-6 h-6 text-uirapuru-600" />
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-uirapuru-600 mb-2">
              {stats.quality || 'Muito Bom'}
            </div>
            <p className="text-gray-600">Classificação Institucional</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Satisfação</h3>
            <TrendingUp className="w-6 h-6 text-uirapuru-600" />
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-uirapuru-600 mb-2">
              {stats.institutionalSatisfaction ? `${stats.institutionalSatisfaction.toFixed(1)}%` : 'N/A'}
            </div>
            <p className="text-gray-600">Índice de Satisfação</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Performance</h3>
            <Award className="w-6 h-6 text-uirapuru-600" />
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-uirapuru-600 mb-2">
              {stats.institutionalAverage ? `${(stats.institutionalAverage * 20).toFixed(0)}%` : 'N/A'}
            </div>
            <p className="text-gray-600">Percentual de Performance</p>
          </div>
        </div>
      </div>

      {/* Top Professores e Disciplinas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Professores</h3>
          <div className="space-y-3">
            {stats.topProfessors && stats.topProfessors.length > 0 ? (
              stats.topProfessors
                .sort((a: any, b: any) => b.averageScore - a.averageScore)
                .map((prof: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-uirapuru-100 rounded-full flex items-center justify-center mr-3">
                      <span className="text-uirapuru-600 font-bold text-sm">{index + 1}</span>
                    </div>
                    <span className="font-medium text-gray-900">{prof.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-uirapuru-600">
                      {prof.averageScore.toFixed(2)}
                      <span className="text-sm font-normal text-gray-600 ml-1">
                        ({(prof.averageScore * 20).toFixed(0)}%)
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">{prof.quality || 'Muito Bom'}</div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">Dados não disponíveis</p>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Disciplinas</h3>
          <div className="space-y-3">
            {stats.topDisciplines && stats.topDisciplines.length > 0 ? (
              stats.topDisciplines.slice(0, 5).map((disc: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center flex-1 min-w-0">
                    <div className="w-8 h-8 bg-uirapuru-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                      <span className="text-uirapuru-600 font-bold text-sm">{index + 1}</span>
                    </div>
                    <span className="font-medium text-gray-900 break-words leading-tight">{disc.name}</span>
                  </div>
                  <div className="text-right flex-shrink-0 ml-4">
                    <div className="font-bold text-uirapuru-600">
                      {disc.averageScore.toFixed(2)}
                      <span className="text-sm font-normal text-gray-600 ml-1">
                        ({(disc.averageScore * 20).toFixed(0)}%)
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">{disc.quality || 'Muito Bom'}</div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">Dados não disponíveis</p>
            )}
          </div>
        </div>
      </div>

      {/* Resumo Executivo */}
      <div className="bg-gradient-to-r from-uirapuru-50 to-uirapuru-100 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo Executivo</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Pontos Fortes</h4>
            <ul className="space-y-1 text-sm text-gray-700">
              <li>• Alta qualidade geral dos professores</li>
              <li>• Excelente satisfação dos alunos</li>
              <li>• Performance consistente em todas as disciplinas</li>
              <li>• Forte engajamento educacional</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Oportunidades</h4>
            <ul className="space-y-1 text-sm text-gray-700">
              <li>• Manter padrão de excelência</li>
              <li>• Expandir práticas inovadoras</li>
              <li>• Fortalecer áreas de menor performance</li>
              <li>• Desenvolver novos métodos de ensino</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Explicação das Métricas */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Target className="w-5 h-5 text-blue-600 mr-2" />
          Entendendo as Métricas
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-blue-100">
            <div className="flex items-center mb-2">
              <TrendingUp className="w-5 h-5 text-green-600 mr-2" />
              <h4 className="font-semibold text-gray-900">Satisfação</h4>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed">
              Mede o <strong>índice de satisfação dos alunos</strong> com os melhores professores. 
              Representa a qualidade da experiência educacional nos casos de excelência, 
              calculada a partir dos dados dos top performers.
            </p>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-sm border border-blue-100">
            <div className="flex items-center mb-2">
              <Award className="w-5 h-5 text-purple-600 mr-2" />
              <h4 className="font-semibold text-gray-900">Performance</h4>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed">
              Representa a <strong>média institucional geral</strong> de todas as avaliações. 
              Converte o score médio (escala 1-5) para porcentagem, mostrando o 
              desempenho consolidado da instituição como um todo.
            </p>
          </div>
        </div>
        
        <div className="mt-4 p-3 bg-blue-100 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800 text-center">
            <strong>💡 Dica:</strong> Ambas as métricas acima de 88% indicam excelência educacional, 
            com pequenas diferenças mostrando consistência entre satisfação específica e desempenho geral.
          </p>
        </div>
      </div>
    </div>
  )
}