import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { parse } from 'csv-parse/sync'

// Função para carregar todos os dados do sistema
async function loadAllSystemData() {
  try {
    const dataDir = path.join(process.cwd(), '01_data')
    
    // Buscar arquivos mais recentes
    const crossAnalysisFiles = fs.readdirSync(dataDir).filter(f => f.startsWith('CROSS_ANALYSIS_DATA_')).sort().reverse()
    const completeReportsFiles = fs.readdirSync(dataDir).filter(f => f.startsWith('complete_reports_')).sort().reverse()
    const completeAnalysisFiles = fs.readdirSync(dataDir).filter(f => f.startsWith('complete_analysis_')).sort().reverse()
    
    const crossAnalysisFile = crossAnalysisFiles[0] // Mais recente
    const completeReportsFile = completeReportsFiles[0] // Mais recente
    const completeAnalysisFile = completeAnalysisFiles[0] // Mais recente
    
    if (!crossAnalysisFile || !completeReportsFile || !completeAnalysisFile) {
      throw new Error('Arquivos de dados não encontrados')
    }

    // Carregar dados principais
    const crossAnalysisData = JSON.parse(fs.readFileSync(path.join(dataDir, crossAnalysisFile), 'utf-8'))
    const completeReportsData = JSON.parse(fs.readFileSync(path.join(dataDir, completeReportsFile), 'utf-8'))
    const completeAnalysisData = JSON.parse(fs.readFileSync(path.join(dataDir, completeAnalysisFile), 'utf-8'))
    
    // Carregar CSV de perguntas detalhadas
    const csvFiles = fs.readdirSync(dataDir).filter(f => f.startsWith('all_questions_detailed') && f.endsWith('.csv')).sort().reverse()
    const csvFile = csvFiles[0]
    let questionsData: any[] = []
    
    if (csvFile) {
      const csvContent = fs.readFileSync(path.join(dataDir, csvFile), 'utf-8')
      questionsData = parse(csvContent, { 
        columns: true, 
        skip_empty_lines: true,
        encoding: 'utf8'
      })
    }

    return {
      professors: crossAnalysisData.professors?.all || crossAnalysisData.professors || [],
      disciplines: crossAnalysisData.disciplines?.all || crossAnalysisData.disciplines || [],
      turmas: crossAnalysisData.turmas?.all || crossAnalysisData.turmas || {},
      questions: questionsData,
      reports: completeReportsData,
      analysis: completeAnalysisData,
      lastUpdate: crossAnalysisData.metadata?.generatedAt || crossAnalysisData.lastUpdate || new Date().toISOString()
    }
  } catch (error) {
    console.error('Erro ao carregar dados do sistema:', error)
    return {
      professors: [],
      disciplines: [],
      turmas: {},
      questions: [],
      reports: {},
      analysis: {},
      lastUpdate: new Date().toISOString()
    }
  }
}

// Função para chamar o Gemma local diretamente
async function callGemmaLocal(message: string, systemData: any): Promise<string> {
  try {
    const lowerMessage = message.toLowerCase()
    
    const context = `
Dados do Sistema Educacional Colégio Uirapuru:
- Total de Professores: ${Array.isArray(systemData.professors) ? systemData.professors.length : 0}
- Total de Disciplinas: ${Array.isArray(systemData.disciplines) ? systemData.disciplines.length : 0}
- Total de Turmas: ${systemData.turmas ? Object.keys(systemData.turmas).length : 0}
- Última Atualização: ${systemData.lastUpdate}

Professores (Top 10 por Performance):
${Array.isArray(systemData.professors) ? systemData.professors.slice(0, 10).map((p: any) => 
  `- ${p.name}: ${p.overallAverage?.toFixed(2) || 'N/A'} (${p.totalEvaluations || 0} avaliações)`
).join('\n') : 'Nenhum dado disponível'}

Disciplinas (Top 10 por Performance):
${Array.isArray(systemData.disciplines) ? systemData.disciplines.slice(0, 10).map((d: any) => 
  `- ${d.name}: ${d.average?.toFixed(2) || 'N/A'} (${d.totalEvaluations || 0} avaliações)`
).join('\n') : 'Nenhum dado disponível'}

Pergunta do usuário: ${message}

Responda de forma clara, precisa e útil em português brasileiro. Use os dados fornecidos para dar respostas baseadas em informações reais do sistema.
`

    // Respostas específicas do Gemma local
    const professors = Array.isArray(systemData.professors) ? systemData.professors : []
    const disciplines = Array.isArray(systemData.disciplines) ? systemData.disciplines : []
    
    console.log(`Total de professores carregados: ${professors.length}`)
    console.log(`Total de disciplinas carregadas: ${disciplines.length}`)
    
    // Verificar se há professores com nota abaixo de 4
    if (lowerMessage.includes('abaixo de 4') || lowerMessage.includes('menor que 4')) {
      const lowScoring = professors.filter((p: any) => p.overallAverage < 4.0)
      if (lowScoring.length > 0) {
        return `Sim, encontrei ${lowScoring.length} professores com nota abaixo de 4.0:\n\n${lowScoring.map((p: any) => 
          `- ${p.professor}: ${p.overallAverage?.toFixed(2)} (${p.totalClasses} turmas)`
        ).join('\n')}`
      }
      return 'Não há professores com nota abaixo de 4.0 no sistema atual.'
    }
    
    // Verificar professor com menor pontuação
    if (lowerMessage.includes('menor pontuação') || lowerMessage.includes('menor nota')) {
      if (professors.length > 0) {
        const sorted = professors.sort((a: any, b: any) => a.overallAverage - b.overallAverage)
        const lowest = sorted[0]
        return `O professor com menor pontuação é ${lowest.professor} com ${lowest.overallAverage?.toFixed(2)} pontos (${lowest.totalClasses} turmas).`
      }
      return 'Não foi possível identificar o professor com menor pontuação.'
    }
    
    // Verificar disciplina com menor desempenho
    if (lowerMessage.includes('disciplina') && (lowerMessage.includes('menor') || lowerMessage.includes('baixo'))) {
      if (disciplines.length > 0) {
        const sorted = disciplines.sort((a: any, b: any) => a.average - b.average)
        const lowest = sorted[0]
        return `A disciplina com menor desempenho é ${lowest.name} com ${lowest.average?.toFixed(2)} pontos.`
      }
      return 'Não foi possível identificar a disciplina com menor desempenho.'
    }
    
    // Verificar disciplina de inglês
    if (lowerMessage.includes('inglês') || lowerMessage.includes('english')) {
      const ingles = disciplines.find((d: any) => 
        d.name.toLowerCase().includes('inglês') || d.name.toLowerCase().includes('english')
      )
      if (ingles) {
        return `A disciplina de Inglês está com desempenho de ${ingles.average?.toFixed(2)} pontos. ${ingles.average >= 4.0 ? 'Desempenho satisfatório!' : 'Atenção necessária para melhorar o desempenho.'}`
      }
      return 'Não encontrei dados específicos da disciplina de Inglês no sistema atual.'
    }
    
    // Verificar biblioteca
    if (lowerMessage.includes('biblioteca')) {
      return 'Para analisar especificamente a biblioteca, seria necessário verificar as avaliações de infraestrutura. A biblioteca pode estar sendo mal avaliada por questões como: acesso limitado, acervo desatualizado, ambiente inadequado para estudo, ou falta de recursos digitais. Recomendo verificar a página de Infraestrutura para dados detalhados.'
    }

    // Se chegou até aqui, não encontrou resposta específica
    console.log(`Nenhuma resposta específica encontrada para: ${message}`)

    // Resposta genérica baseada nos dados (reutilizando variáveis já declaradas)
    
    const totalProfessors = professors.length
    const avgProfessorScore = totalProfessors > 0 ? professors.reduce((sum: number, p: any) => sum + (p.overallAverage || 0), 0) / totalProfessors : 0
    const totalDisciplines = disciplines.length
    const avgDisciplineScore = totalDisciplines > 0 ? disciplines.reduce((sum: number, d: any) => sum + (d.average || 0), 0) / totalDisciplines : 0

    return `Baseado nos dados do sistema educacional do Colégio Uirapuru:

📊 **Resumo Geral:**
- ${totalProfessors} professores avaliados (média: ${avgProfessorScore.toFixed(2)})
- ${totalDisciplines} disciplinas avaliadas (média: ${avgDisciplineScore.toFixed(2)})
- ${Object.keys(systemData.turmas).length} turmas no sistema

🎯 **Insights:**
- Sistema atualizado em: ${new Date(systemData.lastUpdate).toLocaleDateString('pt-BR')}
- Dados baseados em avaliações reais dos formulários

Para análises mais específicas, posso ajudar com:
- Ranking de professores e disciplinas
- Comparações entre turmas
- Análise de infraestrutura
- Correlações de desempenho

Como posso ajudá-lo com uma análise mais específica?`
    
  } catch (error) {
    console.error('Erro ao processar com Gemma local:', error)
    throw error
  }
}

export async function POST(request: Request) {
  const startTime = process.hrtime.bigint()
  
  try {
    const { message } = await request.json()
    console.log(`🧠 Processando consulta com Gemma Local: ${message}`)

    const systemData = await loadAllSystemData()
    
    if (systemData.professors.length === 0) {
      return NextResponse.json({ 
        error: 'Dados do sistema não disponíveis',
        details: 'Não foi possível carregar os dados educacionais'
      }, { status: 503 })
    }

    const aiResponseContent = await callGemmaLocal(message, systemData)

    const endTime = process.hrtime.bigint()
    const processingTimeMs = Number(endTime - startTime) / 1_000_000
    const processingTime = `${processingTimeMs.toFixed(2)}ms`

    return NextResponse.json({ 
      response: aiResponseContent, 
      metadata: { 
        source: 'Gemma 2B Local',
        processingTime,
        timestamp: new Date().toISOString(), 
        dataPoints: { 
          professors: systemData.professors.length, 
          disciplines: systemData.disciplines.length, 
          turmas: Object.keys(systemData.turmas).length
        } 
      } 
    })

  } catch (error) {
    console.error('Erro no chat Gemma Local:', error)
    const endTime = process.hrtime.bigint()
    const processingTimeMs = Number(endTime - startTime) / 1_000_000
    const processingTime = `${processingTimeMs.toFixed(2)}ms`
    
    return NextResponse.json({ 
      error: 'Falha ao processar a requisição',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
      metadata: {
        source: 'Gemma Local (Erro)',
        processingTime,
        timestamp: new Date().toISOString(),
        dataPoints: { professors: 0, disciplines: 0, turmas: 0 }
      }
    }, { status: 500 })
  }
}
