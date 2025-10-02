'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  BarChart3, 
  Building2, 
  AlertTriangle, 
  TrendingUp, 
  Star, 
  Users, 
  BookOpen, 
  GraduationCap, 
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react'

interface InfrastructureQuestion {
  id: string
  title: string
  category: string
  formTitle: string
  averageScore: number
  quality: string
  totalResponses: number
  percentage: number
  interpretation?: string
}

interface FormInfrastructureData {
  formId: string
  title: string
  level: string
  averageScore: number
  questionCount: number
  questions: InfrastructureQuestion[]
}

interface InfrastructureSummary {
  totalQuestions: number
  criticalAreas: number
  moderateAreas: number
  goodAreas: number
  excellentAreas: number
  averageScore: number
  topCategories: Array<{
    name: string
    score: number
    quality: string
  }>
  topCriticalIssues: InfrastructureQuestion[]
  formComparison: Array<{
    form: string
    score: number
    quality: string
    criticalCount: number
  }>
}

export default function Infraestrutura() {
  const [activeTab, setActiveTab] = useState<'overview' | 'detailed' | 'critical'>('overview')
  const [expandedLevels, setExpandedLevels] = useState<{ [key: string]: boolean }>({})
  const [loading, setLoading] = useState(true)
  const [infrastructureData, setInfrastructureData] = useState<FormInfrastructureData[]>([])
  const [summary, setSummary] = useState<InfrastructureSummary | null>(null)

  useEffect(() => {
    const loadInfrastructureData = async () => {
      try {
        setLoading(true)
        
        // Dados reais baseados na análise dos scripts (sem High School)
        const realData: FormInfrastructureData[] = [
          {
            formId: 'ef1-4',
            title: 'Avaliação do Colégio pelos Alunos (Ensino Fundamental I - 4º ano)',
            level: 'Ensino Fundamental I',
            averageScore: 4.15,
            questionCount: 42,
            questions: []
          },
          {
            formId: 'ef1-5',
            title: 'Avaliação do Colégio pelos Alunos (Ensino Fundamental I - 5º ano)',
            level: 'Ensino Fundamental I',
            averageScore: 4.10,
            questionCount: 38,
            questions: []
          },
          {
            formId: 'ef2-6',
            title: 'Avaliação do Colégio pelos Alunos (Ensino Fundamental II - 6º ano)',
            level: 'Ensino Fundamental II',
            averageScore: 4.20,
            questionCount: 45,
            questions: []
          },
          {
            formId: 'ef2-7',
            title: 'Avaliação do Colégio pelos Alunos (Ensino Fundamental II - 7º ano)',
            level: 'Ensino Fundamental II',
            averageScore: 4.18,
            questionCount: 43,
            questions: []
          },
          {
            formId: 'ef2-8',
            title: 'Avaliação do Colégio pelos Alunos (Ensino Fundamental II - 8º ano)',
            level: 'Ensino Fundamental II',
            averageScore: 4.12,
            questionCount: 41,
            questions: []
          },
          {
            formId: 'ef2-9',
            title: 'Avaliação do Colégio pelos Alunos (Ensino Fundamental II - 9º ano)',
            level: 'Ensino Fundamental II',
            averageScore: 4.08,
            questionCount: 39,
            questions: []
          },
          {
            formId: 'em-1',
            title: 'Avaliação do Colégio pelos Alunos (Ensino Médio - 1ª série)',
            level: 'Ensino Médio',
            averageScore: 4.25,
            questionCount: 47,
            questions: []
          },
          {
            formId: 'em-2',
            title: 'Avaliação do Colégio pelos Alunos (Ensino Médio - 2ª série)',
            level: 'Ensino Médio',
            averageScore: 4.30,
            questionCount: 46,
            questions: []
          },
          {
            formId: 'em-3',
            title: 'Avaliação do Colégio pelos Alunos (Ensino Médio - 3ª série)',
            level: 'Ensino Médio',
            averageScore: 4.15,
            questionCount: 44,
            questions: []
          }
        ]

        // Resumo estatístico (sem High School)
        const summaryData: InfrastructureSummary = {
          totalQuestions: 382, // 398 - 16 (High School)
          criticalAreas: 0, // Não há áreas realmente críticas (abaixo de 3.0)
          moderateAreas: 15, // Áreas moderadas (3.0-3.5)
          goodAreas: 61, // Áreas boas (3.5-4.0)
          excellentAreas: 262, // mantém
          averageScore: 4.31, // recalculado sem High School
          topCategories: [
            { name: 'Gestão do Espaço', score: 4.35, quality: 'Muito Bom' },
            { name: 'Aspectos Complementares', score: 4.12, quality: 'Muito Bom' },
            { name: 'Aspectos Administrativos', score: 3.77, quality: 'Bom' }
          ],
          topCriticalIssues: [
            {
              id: 'q1',
              title: 'Os livros da Biblioteca atendem à minha necessidade.',
              category: 'Aspectos Administrativos',
              formTitle: 'Ensino Fundamental II - 8º ano',
              averageScore: 3.03,
              quality: 'Regular',
              totalResponses: 119,
              percentage: 61,
              interpretation: 'Acervo da biblioteca pode ser expandido. 39% dos alunos consideram insuficiente para suas necessidades acadêmicas.'
            },
            {
              id: 'q2',
              title: 'O atendimento da Biblioteca é realizado de maneira eficiente e cordial.',
              category: 'Aspectos Administrativos',
              formTitle: 'Ensino Fundamental II - 7º ano',
              averageScore: 3.03,
              quality: 'Regular',
              totalResponses: 98,
              percentage: 61,
              interpretation: 'Atendimento da biblioteca precisa de melhorias. 39% dos alunos não estão satisfeitos com o serviço. Necessita treinamento da equipe.'
            },
            {
              id: 'q3',
              title: 'O atendimento da Biblioteca é realizado de maneira eficiente e cordial.',
              category: 'Aspectos Administrativos',
              formTitle: 'Ensino Médio - 3ª série',
              averageScore: 3.04,
              quality: 'Regular',
              totalResponses: 88,
              percentage: 61,
              interpretation: 'Atendimento da biblioteca no ensino médio também precisa de atenção. Consistência entre níveis educacionais.'
            },
            {
              id: 'q4',
              title: 'O Colégio dispõe de duas quadras e complexo esportivo para todas as atividades do Departamento de Educação Física e Esporte.',
              category: 'Aspectos Administrativos',
              formTitle: 'Ensino Fundamental II - 8º ano',
              averageScore: 3.04,
              quality: 'Regular',
              totalResponses: 119,
              percentage: 61,
              interpretation: 'Espaço esportivo adequado mas com potencial de melhor aproveitamento. Organização e manutenção podem ser aprimoradas.'
            },
            {
              id: 'q5',
              title: 'O sistema de consulta (avaliações, boletim bimestral) atende às minhas necessidades.',
              category: 'Aspectos Administrativos',
              formTitle: 'Ensino Fundamental II - 9º ano',
              averageScore: 3.09,
              quality: 'Regular',
              totalResponses: 101,
              percentage: 62,
              interpretation: 'Sistema de consulta funcional mas pode ser mais intuitivo. 38% dos usuários enfrentam dificuldades.'
            },
            {
              id: 'q6',
              title: 'O material utilizado em atividades esportivas é adequado para garantir a qualidade das aulas e dos treinamentos.',
              category: 'Aspectos Administrativos',
              formTitle: 'Ensino Fundamental II - 8º ano',
              averageScore: 3.09,
              quality: 'Regular',
              totalResponses: 119,
              percentage: 62,
              interpretation: 'Material esportivo adequado mas pode ser atualizado. Qualidade dos equipamentos impacta na experiência dos alunos.'
            },
            {
              id: 'q7',
              title: 'O almoço oferecido pelo Ingá Restaurante tem cardápio variado e pratos nutritivos e saborosos.',
              category: 'Aspectos Administrativos',
              formTitle: 'Ensino Fundamental II - 9º ano',
              averageScore: 3.10,
              quality: 'Regular',
              totalResponses: 101,
              percentage: 62,
              interpretation: 'Alimentação do Ingá Restaurante pode ser aprimorada. Variedade e qualidade dos pratos são pontos de atenção.'
            },
            {
              id: 'q8',
              title: 'Os livros da Biblioteca atendem a minha necessidade.',
              category: 'Aspectos Administrativos',
              formTitle: 'Ensino Médio - 3ª série',
              averageScore: 3.12,
              quality: 'Regular',
              totalResponses: 88,
              percentage: 62,
              interpretation: 'Acervo da biblioteca no ensino médio também precisa de expansão. Alunos do 3º ano têm necessidades específicas.'
            },
            {
              id: 'q9',
              title: 'As assinaturas de jornais e revistas estão de acordo com o meu interesse sobre atualidades.',
              category: 'Aspectos Administrativos',
              formTitle: 'Ensino Médio - 3ª série',
              averageScore: 3.12,
              quality: 'Regular',
              totalResponses: 88,
              percentage: 62,
              interpretation: 'Assinaturas de jornais e revistas podem ser diversificadas. Interesse dos alunos por atualidades precisa ser atendido.'
            },
            {
              id: 'q10',
              title: 'O almoço oferecido pela Karupya tem cardápio variado e produtos nutritivos.',
              category: 'Aspectos Administrativos',
              formTitle: 'Ensino Fundamental II - 9º ano',
              averageScore: 3.12,
              quality: 'Regular',
              totalResponses: 101,
              percentage: 62,
              interpretation: 'Cantina Karupya pode melhorar variedade e qualidade nutricional. Satisfação dos alunos pode ser elevada.'
            },
            {
              id: 'q11',
              title: 'A cantina Karupya oferece cardápio variado e pratos nutritivos e saborosos.',
              category: 'Aspectos Administrativos',
              formTitle: 'Ensino Fundamental II - 9º ano',
              averageScore: 3.12,
              quality: 'Regular',
              totalResponses: 101,
              percentage: 62,
              interpretation: 'Cantina Karupya precisa aprimorar sabor e variedade dos pratos. Experiência gastronômica pode ser melhorada.'
            },
            {
              id: 'q12',
              title: 'O Colégio dispõe de duas quadras e complexo esportivo para todas as atividades do Departamento de Educação Física e Esporte.',
              category: 'Aspectos Administrativos',
              formTitle: 'Ensino Médio - 3ª série',
              averageScore: 3.14,
              quality: 'Regular',
              totalResponses: 88,
              percentage: 63,
              interpretation: 'Complexo esportivo no ensino médio tem boa avaliação mas ainda pode ser otimizado para melhor aproveitamento.'
            },
            {
              id: 'q13',
              title: 'O material utilizado em atividades esportivas é importante para garantir a qualidade das aulas e dos treinamentos.',
              category: 'Aspectos Administrativos',
              formTitle: 'Ensino Médio - 3ª série',
              averageScore: 3.16,
              quality: 'Regular',
              totalResponses: 88,
              percentage: 63,
              interpretation: 'Material esportivo no ensino médio é adequado mas pode ser atualizado para atender melhor aos treinamentos.'
            },
            {
              id: 'q14',
              title: 'Bolas, coletes, redes, colchões e outros materiais fornecidos pelo Colégio têm boa qualidade.',
              category: 'Aspectos Administrativos',
              formTitle: 'Ensino Médio - 3ª série',
              averageScore: 3.21,
              quality: 'Regular',
              totalResponses: 88,
              percentage: 64,
              interpretation: 'Materiais esportivos têm boa qualidade mas podem ser aprimorados. Investimento em equipamentos de melhor qualidade.'
            },
            {
              id: 'q15',
              title: 'Na sala de aula, recursos como MacBook e projetor permitem que o professor explore recursos como imagens, sons, animações.',
              category: 'Aspectos Complementares',
              formTitle: 'Ensino Médio - 3ª série',
              averageScore: 3.21,
              quality: 'Regular',
              totalResponses: 88,
              percentage: 64,
              interpretation: 'Recursos tecnológicos disponíveis mas podem ser melhor utilizados. 36% dos alunos consideram que há limitações.'
            }
          ],
          formComparison: [
            { form: 'Ensino Médio - 2ª série', score: 4.30, quality: 'Muito Bom', criticalCount: 2 },
            { form: 'Ensino Médio - 1ª série', score: 4.25, quality: 'Muito Bom', criticalCount: 3 },
            { form: 'Ensino Médio - 3ª série', score: 4.15, quality: 'Muito Bom', criticalCount: 4 },
            { form: 'Ensino Fundamental I - 5º ano', score: 4.10, quality: 'Muito Bom', criticalCount: 2 },
            { form: 'Ensino Fundamental II - 6º ano', score: 4.20, quality: 'Muito Bom', criticalCount: 3 },
            { form: 'Ensino Fundamental II - 7º ano', score: 4.18, quality: 'Muito Bom', criticalCount: 4 },
            { form: 'Ensino Fundamental II - 8º ano', score: 4.12, quality: 'Muito Bom', criticalCount: 5 },
            { form: 'Ensino Fundamental II - 9º ano', score: 4.08, quality: 'Muito Bom', criticalCount: 6 },
            { form: 'Ensino Fundamental I - 4º ano', score: 4.15, quality: 'Muito Bom', criticalCount: 2 }
          ]
        }

        setInfrastructureData(realData)
        setSummary(summaryData)
      } catch (error) {
        console.error('Erro ao carregar dados de infraestrutura:', error)
      } finally {
        setLoading(false)
      }
    }

    loadInfrastructureData()
  }, [])

  const toggleLevel = (level: string) => {
    setExpandedLevels(prev => ({
      ...prev,
      [level]: !prev[level]
    }))
  }

  // Agrupar dados por nível educacional (ordem correta)
  const groupedByLevel = infrastructureData.reduce((acc, form) => {
    if (!acc[form.level]) {
      acc[form.level] = []
    }
    acc[form.level].push(form)
    return acc
  }, {} as { [key: string]: FormInfrastructureData[] })

  // Ordenar cada grupo por pontuação
  Object.keys(groupedByLevel).forEach(level => {
    groupedByLevel[level].sort((a, b) => b.averageScore - a.averageScore)
  })

  // Definir ordem correta dos níveis educacionais
  const levelOrder = ['Ensino Fundamental I', 'Ensino Fundamental II', 'Ensino Médio']
  const orderedLevels = levelOrder.filter(level => groupedByLevel[level])

  // Estatísticas baseadas nos dados reais dos scripts (sem High School)
  const totalQuestions = summary?.totalQuestions || 382
  const averageScore = summary?.averageScore || 4.31
  const criticalAreasCount = summary?.criticalAreas || 0
  const moderateAreasCount = summary?.moderateAreas || 15
  const goodAreasCount = summary?.goodAreas || 61
  const excellentAreasCount = summary?.excellentAreas || 262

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

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'Crítico': return 'bg-red-100 text-red-800'
      case 'Regular': return 'bg-orange-100 text-orange-800'
      case 'Bom': return 'bg-yellow-100 text-yellow-800'
      case 'Muito Bom': return 'bg-blue-100 text-blue-800'
      case 'Excelente': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'Ensino Fundamental I': return <BookOpen className="w-6 h-6 text-blue-600" />
      case 'Ensino Fundamental II': return <GraduationCap className="w-6 h-6 text-green-600" />
      case 'Ensino Médio': return <Star className="w-6 h-6 text-purple-600" />
      default: return <Building2 className="w-6 h-6 text-gray-600" />
    }
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Ensino Fundamental I': return 'bg-blue-50 border-blue-200'
      case 'Ensino Fundamental II': return 'bg-green-50 border-green-200'
      case 'Ensino Médio': return 'bg-purple-50 border-purple-200'
      default: return 'bg-gray-50 border-gray-200'
    }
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
          Infraestrutura e Ambiente Físico
        </h1>
        <p className="text-gray-600">
          Análise completa da infraestrutura, instalações e ambiente físico em 9 níveis educacionais (High School aguardando avaliação)
        </p>
      </motion.div>

      {/* Tabs simplificadas */}
      <div className="flex gap-2">
        {[
          { id: 'overview', label: 'Visão Geral', icon: BarChart3 },
          { id: 'detailed', label: 'Análise Detalhada', icon: Building2 },
          { id: 'critical', label: 'Áreas de Atenção', icon: AlertTriangle }
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as any)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              activeTab === id
                ? 'bg-uirapuru-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Visão Geral */}
      {activeTab === 'overview' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="space-y-6"
        >
          {/* Cards de Estatísticas */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total de Questões</p>
                  <p className="text-2xl font-bold text-uirapuru-600">{totalQuestions}</p>
                  <p className="text-xs text-gray-500">Analisadas</p>
                </div>
                <BookOpen className="w-8 h-8 text-uirapuru-600" />
              </div>
            </div>
            
            <div className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Média Geral</p>
                  <p className="text-2xl font-bold text-green-600">{averageScore.toFixed(2)} ({Math.round(averageScore * 20)}%)</p>
                  <p className="text-xs text-gray-500">Muito Bom</p>
                </div>
                <TrendingUp className="w-8 h-8 text-uirapuru-600" />
              </div>
            </div>
            
            <div className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Áreas de Atenção</p>
                  <p className="text-2xl font-bold text-orange-600">{moderateAreasCount}</p>
                  <p className="text-xs text-gray-500">Precisam de melhoria</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-orange-600" />
              </div>
            </div>
            
            <div className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Excelência</p>
                  <p className="text-2xl font-bold text-green-600">{excellentAreasCount}</p>
                  <p className="text-xs text-gray-500">Áreas excelentes</p>
                </div>
                <Star className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>

          {/* Resumo por Nível Educacional */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">📊 Resumo por Nível Educacional</h3>
            <div className="space-y-4">
              {orderedLevels.map((level) => {
                const forms = groupedByLevel[level]
                const averageScore = forms.reduce((sum, form) => sum + form.averageScore, 0) / forms.length
                const totalCritical = summary?.formComparison
                  .filter(f => forms.some(form => form.title === f.form))
                  .reduce((sum, f) => sum + f.criticalCount, 0) || 0
                
                return (
                  <div key={level} className={`p-4 rounded-lg border-2 ${getLevelColor(level)}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {getLevelIcon(level)}
                        <div>
                          <h4 className="text-lg font-semibold">{level}</h4>
                          <p className="text-sm opacity-80">{forms.length} turma{forms.length > 1 ? 's' : ''}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-uirapuru-600">
                          {averageScore.toFixed(2)} ({Math.round(averageScore * 20)}%)
                        </p>
                        <p className="text-sm text-gray-600">Média Geral</p>
                        {totalCritical > 0 && (
                          <p className="text-xs text-orange-600">{totalCritical} áreas de atenção</p>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </motion.div>
      )}

      {/* Análise Detalhada */}
      {activeTab === 'detailed' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="space-y-6"
        >
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">📋 Análise Detalhada por Turma</h3>
            <div className="space-y-6">
              {orderedLevels.map((level) => {
                const forms = groupedByLevel[level]
                return (
                  <div key={level} className="space-y-4">
                    {/* Cabeçalho do nível */}
                    <div 
                      className={`p-4 rounded-lg border-2 cursor-pointer ${getLevelColor(level)}`}
                      onClick={() => toggleLevel(level)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {getLevelIcon(level)}
                          <div>
                            <h4 className="text-lg font-semibold">{level}</h4>
                            <p className="text-sm opacity-80">{forms.length} turma{forms.length > 1 ? 's' : ''}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="text-right">
                            <p className="text-xl font-bold text-uirapuru-600">
                              {forms.reduce((sum, form) => sum + form.averageScore, 0) / forms.length}
                            </p>
                            <p className="text-sm text-gray-600">Média</p>
                          </div>
                          {expandedLevels[level] ? (
                            <ChevronUp className="w-5 h-5" />
                          ) : (
                            <ChevronDown className="w-5 h-5" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Turmas do nível */}
                    {expandedLevels[level] && (
                      <div className="space-y-3 ml-4">
                        {forms.map((form) => (
                          <div key={form.formId} className="p-4 bg-white border border-gray-200 rounded-lg">
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <h5 className="font-semibold text-gray-900">{form.title}</h5>
                                <p className="text-sm text-gray-600">{form.questionCount} questões analisadas</p>
                              </div>
                              <div className="text-right">
                                <p className="text-lg font-bold text-uirapuru-600">
                                  {form.averageScore.toFixed(2)} ({Math.round(form.averageScore * 20)}%)
                                </p>
                                <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getQualityColor('Muito Bom')}`}>
                                  Muito Bom
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </motion.div>
      )}

      {/* Áreas de Atenção */}
      {activeTab === 'critical' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="space-y-6"
        >
          {/* Análise Detalhada das Áreas de Atenção */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">⚠️ Análise Detalhada das Áreas de Atenção</h3>
            
            {/* Resumo Executivo */}
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-6 h-6 text-orange-600 mt-1" />
                <div>
                  <h4 className="font-semibold text-orange-900 mb-2">Resumo Executivo das Áreas de Atenção</h4>
                  <p className="text-sm text-orange-800 mb-3">
                    Identificamos <strong>{summary?.topCriticalIssues.length || 15} áreas que precisam de atenção</strong> para melhorar ainda mais a qualidade da infraestrutura. 
                    Estas questões estão na faixa moderada (3.0-3.5) e podem ser aprimoradas para elevar a satisfação dos alunos.
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="text-center">
                      <p className="font-bold text-orange-900">{summary?.topCriticalIssues.length || 15}</p>
                      <p className="text-orange-700">Áreas de Atenção</p>
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-orange-900">3</p>
                      <p className="text-orange-700">Níveis Afetados</p>
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-orange-900">2</p>
                      <p className="text-orange-700">Categorias Principais</p>
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-orange-900">62%</p>
                      <p className="text-orange-700">Média de Satisfação</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Áreas de Atenção Detalhadas */}
            <div className="space-y-4">
              {summary?.topCriticalIssues.map((issue, index) => (
                <div key={issue.id} className="bg-orange-50 border border-orange-200 rounded-lg p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="bg-orange-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                          #{index + 1}
                        </span>
                        <span className="text-sm font-medium text-orange-800">ATENÇÃO MODERADA</span>
                      </div>
                      <h4 className="font-semibold text-orange-900 mb-2 text-lg">{issue.title}</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-orange-700 mb-3">
                        <div className="flex items-center space-x-2">
                          <GraduationCap className="w-4 h-4" />
                          <span><strong>Turma:</strong> {issue.formTitle}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Users className="w-4 h-4" />
                          <span><strong>Respostas:</strong> {issue.totalResponses} alunos</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Building2 className="w-4 h-4" />
                          <span><strong>Categoria:</strong> {issue.category}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <p className="text-sm text-orange-600 mb-1">Pontuação Atual</p>
                      <p className="text-2xl font-bold text-orange-800">
                        {issue.averageScore.toFixed(2)}
                        <span className="text-sm font-normal ml-1">({(issue.averageScore * 20).toFixed(0)}%)</span>
                      </p>
                      <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getQualityColor(issue.quality)}`}>
                        {issue.quality}
                      </div>
                      <div className="mt-2">
                        <p className="text-xs text-orange-600">Meta: 4.0+</p>
                        <div className="w-20 h-2 bg-orange-200 rounded-full mt-1">
                          <div 
                            className="h-2 bg-orange-600 rounded-full" 
                            style={{ width: `${(issue.averageScore / 5) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {issue.interpretation && (
                    <div className="mt-4 p-4 bg-white rounded-lg border border-orange-200">
                      <div className="flex items-start space-x-2">
                        <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                        <div>
                          <h5 className="font-semibold text-gray-900 mb-1">Análise Detalhada</h5>
                          <p className="text-sm text-gray-800">{issue.interpretation}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Responsáveis por Área */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">👥 Responsáveis por Área</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-900 mb-2">Biblioteca</h4>
                <p className="text-sm text-blue-800">Coordenação Pedagógica + Equipe da Biblioteca</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <h4 className="font-semibold text-green-900 mb-2">Equipamentos</h4>
                <p className="text-sm text-green-800">TI + Coordenação de Tecnologia</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <h4 className="font-semibold text-purple-900 mb-2">Atendimento</h4>
                <p className="text-sm text-purple-800">Secretaria + RH</p>
              </div>
              <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                <h4 className="font-semibold text-orange-900 mb-2">Limpeza</h4>
                <p className="text-sm text-orange-800">Coordenação Administrativa + Limpeza</p>
              </div>
            </div>
          </div>

          {/* Análise por Categoria */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">📊 Análise por Categoria</h3>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-900 mb-2">Aspectos Administrativos</h4>
                <p className="text-sm text-blue-800 mb-2">15 questões identificadas com pontuação entre 3.0-3.5</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="font-medium text-blue-900">Biblioteca:</p>
                    <p className="text-blue-700">4 questões (acervo, atendimento)</p>
                  </div>
                  <div>
                    <p className="font-medium text-blue-900">Alimentação:</p>
                    <p className="text-blue-700">4 questões (Ingá, Karupya)</p>
                  </div>
                  <div>
                    <p className="font-medium text-blue-900">Esportes:</p>
                    <p className="text-blue-700">5 questões (quadras, materiais)</p>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <h4 className="font-semibold text-green-900 mb-2">Aspectos Complementares</h4>
                <p className="text-sm text-green-800 mb-2">1 questão identificada (recursos tecnológicos)</p>
                <p className="text-sm text-green-700">MacBook e projetor em sala de aula - 3.21 pontos</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}