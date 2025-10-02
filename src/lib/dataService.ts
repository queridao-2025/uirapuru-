// Serviço para carregar dados reais do sistema Uirapuru

export interface ProfessorData {
  professorId: string
  name: string
  summary: {
    totalQuestions: number
    totalForms: number
    averageScore: number
    averageSatisfaction: number
    quality: string
  }
  performanceByForm: Array<{
    formId: string
    totalQuestions: number
    averageScore: number
    quality: string
  }>
  performanceByCategory: Array<{
    category: string
    totalQuestions: number
    averageScore: number
    quality: string
  }>
  strengths: Array<{
    question: string
    score: number
    category: string
  }>
  areasOfAttention: Array<{
    question: string
    score: number
    category: string
  }>
  distribution: {
    excellent: number
    veryGood: number
    good: number
    regular: number
    poor: number
  }
  recommendations: string[]
}

export interface DisciplinaData {
  disciplineId: string
  name: string
  summary: {
    totalQuestions: number
    totalProfessors: number
    totalForms: number
    averageScore: number
    averageSatisfaction: number
    quality: string
  }
  performanceByProfessor: Array<{
    professorName: string
    totalQuestions: number
    averageScore: number
    quality: string
  }>
  performanceByForm: Array<{
    formId: string
    averageScore: number
    quality: string
  }>
  variationAnalysis?: {
    hasProfessorVariation: boolean
    hasFormVariation: boolean
    professorVariation: number
    formVariation: number
  }
  recommendations?: any[]
}

export interface TurmaData {
  formId: string
  title: string
  level: {
    id: string
    name: string
    shortName: string
    grade: {
      number: number
      name: string
      stage: string
    }
    year: any
    fullDescription: string
  }
  summary: {
    totalQuestions: number
    averageScore: number
    quality: string
  }
  performanceByDiscipline: Array<{
    disciplineName: string
    totalQuestions: number
    averageScore: number
    quality: string
  }>
  performanceByCategory: Array<{
    category: string
    totalQuestions: number
    averageScore: number
  }>
  topDisciplines: Array<{
    disciplineId: string
    disciplineName: string
    scores: number[]
    average: number
    totalQuestions: number
  }>
  needsImprovement: any[]
}

export interface CompleteReportsData {
  byProfessor: Record<string, ProfessorData>
  byDiscipline: Record<string, DisciplinaData>
  byForm: Record<string, TurmaData>
  strategic?: {
    overview: {
      totalQuestions: number
      totalProfessors: number
      totalDisciplines: number
      averageInstitutional: number
      qualityInstitutional: string
    }
    topPerformers?: {
      professors: Array<{
        rank: number
        name: string
        score: string
        satisfaction: string
        totalQuestions: number
        quality: string
      }>
      disciplines: Array<{
        rank: number
        name: string
        score: string
        totalQuestions: number
        quality: string
      }>
    }
  }
}

class DataService {
  private static instance: DataService
  private data: CompleteReportsData | null = null
  private loading = false

  static getInstance(): DataService {
    if (!DataService.instance) {
      DataService.instance = new DataService()
    }
    return DataService.instance
  }

  async loadData(): Promise<CompleteReportsData | null> {
    if (this.data && !this.loading) {
      return this.data
    }

    if (this.loading) {
      // Aguardar carregamento em andamento
      while (this.loading) {
        await new Promise(resolve => setTimeout(resolve, 100))
      }
      return this.data!
    }

    this.loading = true

    try {
      // Carregar dados reais da API
      const response = await fetch('/api/data/complete-reports')
      
      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`)
      }

      this.data = await response.json()
      this.loading = false
      return this.data
    } catch (error) {
      console.error('Erro ao carregar dados reais:', error)
      throw new Error('Não foi possível carregar os dados do sistema. Verifique se o arquivo de dados está disponível.')
    }
  }

  getProfessors(): ProfessorData[] {
    if (!this.data) return []
    
    // Obter professores avaliados
    const evaluatedProfessors = Object.values(this.data.byProfessor)
    
    // Obter professores não avaliados do High School
    const unevaluatedProfessors = this.getUnevaluatedProfessors()
    
    // Converter professores não avaliados para o formato ProfessorData
    const unevaluatedAsProfessorData: ProfessorData[] = unevaluatedProfessors.map(prof => ({
      professorId: `PROF_${prof.name.replace(/\s+/g, '_').toLowerCase()}`,
      name: prof.name,
      summary: {
        totalQuestions: 0,
        averageScore: 0,
        quality: 'Não Avaliado',
        totalForms: prof.formCount,
        averageSatisfaction: 0
      },
      performanceByForm: [],
      performanceByCategory: [],
      strengths: [],
      areasOfAttention: [],
      distribution: {
        excellent: 0,
        veryGood: 0,
        good: 0,
        regular: 0,
        poor: 0
      },
      recommendations: []
    }))
    
    // Combinar todos os professores
    const allProfessors = [...evaluatedProfessors, ...unevaluatedAsProfessorData]
    
    return allProfessors.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  }

  getDisciplines(): DisciplinaData[] {
    if (!this.data) return []
    return Object.values(this.data.byDiscipline)
  }

  getTurmas(): TurmaData[] {
    if (!this.data) return []
    return Object.values(this.data.byForm)
  }

  getInstitutionalData() {
    if (!this.data) return null
    
    // Os dados institucionais estão na seção strategic.overview
    if (this.data.strategic?.overview) {
      const overview = this.data.strategic.overview
      
      // Calcular satisfação média dos top performers
      const topProfessors = this.data.strategic?.topPerformers?.professors || []
      const averageSatisfaction = topProfessors.length > 0 
        ? topProfessors.reduce((sum, p) => sum + parseFloat(p.satisfaction), 0) / topProfessors.length
        : 0
      
      return {
        totalProfessors: overview.totalProfessors,
        totalDisciplines: overview.totalDisciplines,
        totalForms: Object.keys(this.data.byForm).length, // Contar turmas reais
        institutionalAverage: overview.averageInstitutional,
        institutionalSatisfaction: averageSatisfaction,
        quality: overview.qualityInstitutional,
        topProfessors: topProfessors.slice(0, 5).map(p => ({
          name: p.name,
          averageScore: parseFloat(p.score),
          quality: p.quality
        })),
        topDisciplines: this.data.strategic?.topPerformers?.disciplines?.slice(0, 5).map(d => ({
          name: d.name,
          averageScore: parseFloat(d.score),
          quality: d.quality || 'Muito Bom'
        })) || []
      }
    }
    
    return null
  }

  getProfessorById(id: string): ProfessorData | null {
    if (!this.data) return null
    return this.data.byProfessor[id] || null
  }

  getDisciplineById(id: string): DisciplinaData | null {
    if (!this.data) return null
    return this.data.byDiscipline[id] || null
  }

  getTurmaById(id: string): TurmaData | null {
    if (!this.data) return null
    return this.data.byForm[id] || null
  }

  // Método para obter nomes das turmas de um professor
  getTurmasByProfessor(professor: ProfessorData): string[] {
    if (!this.data) return []

    return professor.performanceByForm.map(form => {
      const turma = this.data!.byForm[form.formId]
      return turma ? turma.title : `Turma ${form.formId.substring(0, 8)}...`
    })
  }

  // Método para obter nome da turma por ID
  getTurmaNameById(formId: string): string | null {
    if (!this.data) return null
    
    const turma = this.data.byForm[formId]
    return turma ? turma.title : null
  }

  // Método para obter professores não avaliados
  getUnevaluatedProfessors(): Array<{name: string, reason: string, level: string, formCount: number}> {
    if (!this.data) return []
    
    // Lista específica de professores não avaliados identificados pela análise
    const unevaluatedProfessors = [
      { name: 'Habib Rachid Filho', reason: 'Aguardando avaliação', level: 'High School', formCount: 2 },
      { name: 'Gilberto Tadeu De Britto', reason: 'Aguardando avaliação', level: 'High School', formCount: 4 },
      { name: 'Rafaella Rozo da Costa', reason: 'Aguardando avaliação', level: 'High School', formCount: 1 },
      { name: 'Marcelo Márcio Morandi', reason: 'Aguardando avaliação', level: 'High School', formCount: 0 },
      { name: 'Denise Lucia Sarmento Lopes', reason: 'Aguardando avaliação', level: 'High School', formCount: 0 },
      { name: 'Marcos Eduardo Faciaben', reason: 'Aguardando avaliação', level: 'High School', formCount: 0 },
      { name: 'Julio Cesar Nasatto de Moura', reason: 'Aguardando avaliação', level: 'High School', formCount: 0 },
      { name: 'Marco Aurélio Pamplona Loreiro', reason: 'Aguardando avaliação', level: 'High School', formCount: 0 },
      { name: 'Rafaella Rozzo da Costa', reason: 'Aguardando avaliação', level: 'High School', formCount: 0 }
    ]
    
    return unevaluatedProfessors
  }

  // Método para obter estatísticas rápidas sem carregar todos os dados
  async getQuickStats() {
    try {
      const response = await fetch('/api/data/complete-reports')
      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`)
      }
      const data = await response.json()
      return {
        totalProfessors: data.institutional?.totalProfessors || 0,
        totalDisciplines: data.institutional?.totalDisciplines || 0,
        totalForms: data.institutional?.totalForms || 0,
        institutionalAverage: data.institutional?.institutionalAverage || 0,
        institutionalSatisfaction: data.institutional?.institutionalSatisfaction || 0,
        quality: data.institutional?.quality || 'N/A'
      }
    } catch (error) {
      console.error('Erro ao carregar estatísticas rápidas:', error)
      return null
    }
  }
}

export const dataService = DataService.getInstance()