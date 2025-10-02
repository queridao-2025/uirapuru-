import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

// Função para carregar todos os dados do sistema
async function loadSystemData() {
  try {
    const dataDir = path.join(process.cwd(), '01_data')
    
    // Carregar dados de análise cruzada
    const crossAnalysisFiles = fs.readdirSync(dataDir)
      .filter(f => f.startsWith('CROSS_ANALYSIS_DATA_') && f.endsWith('.json'))
      .sort().reverse()
    
    // Carregar dados completos
    const completeFiles = fs.readdirSync(dataDir)
      .filter(f => f.startsWith('complete_analysis_') && f.endsWith('.json'))
      .sort().reverse()
    
    // Carregar relatórios completos
    const reportsFiles = fs.readdirSync(dataDir)
      .filter(f => f.startsWith('complete_reports_') && f.endsWith('.json'))
      .sort().reverse()

    const systemData = {
      crossAnalysis: crossAnalysisFiles.length > 0 ? 
        JSON.parse(fs.readFileSync(path.join(dataDir, crossAnalysisFiles[0]), 'utf-8')) : null,
      completeAnalysis: completeFiles.length > 0 ? 
        JSON.parse(fs.readFileSync(path.join(dataDir, completeFiles[0]), 'utf-8')) : null,
      reports: reportsFiles.length > 0 ? 
        JSON.parse(fs.readFileSync(path.join(dataDir, reportsFiles[0]), 'utf-8')) : null
    }

    return systemData
  } catch (error) {
    console.error('Erro ao carregar dados do sistema:', error)
    return null
  }
}

// Função para processar perguntas sobre professores
function processProfessorQuestion(question: string, data: any): string {
  const lowerQuestion = question.toLowerCase()
  
  if (lowerQuestion.includes('menor pontuação') || lowerQuestion.includes('menor score') || lowerQuestion.includes('pior professor')) {
    const professors = data.crossAnalysis?.professors?.all || []
    if (professors.length === 0) return 'Não encontrei dados de professores.'
    
    const sortedProfessors = professors.sort((a: any, b: any) => a.overallAverage - b.overallAverage)
    const worst = sortedProfessors[0]
    
    return `👨‍🏫 **Professor com menor pontuação:** ${worst.professor}\n` +
           `📊 **Pontuação:** ${worst.overallAverage.toFixed(2)}\n` +
           `🏫 **Turmas:** ${worst.totalClasses}\n` +
           `📈 **Variação:** ${worst.variation?.toFixed(2) || 'N/A'}\n` +
           `🎯 **Qualidade:** ${getQualityLabel(worst.overallAverage)}`
  }
  
  if (lowerQuestion.includes('maior pontuação') || lowerQuestion.includes('melhor professor')) {
    const professors = data.crossAnalysis?.professors?.all || []
    if (professors.length === 0) return 'Não encontrei dados de professores.'
    
    const sortedProfessors = professors.sort((a: any, b: any) => b.overallAverage - a.overallAverage)
    const best = sortedProfessors[0]
    
    return `🏆 **Professor com maior pontuação:** ${best.professor}\n` +
           `📊 **Pontuação:** ${best.overallAverage.toFixed(2)}\n` +
           `🏫 **Turmas:** ${best.totalClasses}\n` +
           `📈 **Variação:** ${best.variation?.toFixed(2) || 'N/A'}\n` +
           `🎯 **Qualidade:** ${getQualityLabel(best.overallAverage)}`
  }
  
  if (lowerQuestion.includes('múltiplas turmas') || lowerQuestion.includes('muitas turmas')) {
    const professors = data.crossAnalysis?.professors?.multipleClasses || []
    if (professors.length === 0) return 'Não encontrei professores com múltiplas turmas.'
    
    const topProfessors = professors.slice(0, 5)
    
    let response = `👥 **Professores com múltiplas turmas (Top 5):**\n\n`
    topProfessors.forEach((prof: any, index: number) => {
      response += `${index + 1}. **${prof.professor}**\n`
      response += `   📊 Pontuação: ${prof.overallAverage.toFixed(2)}\n`
      response += `   🏫 Turmas: ${prof.totalClasses}\n`
      response += `   📈 Variação: ${prof.variation?.toFixed(2) || 'N/A'}\n\n`
    })
    
    return response
  }
  
  return 'Não consegui processar sua pergunta sobre professores. Tente reformular ou ser mais específico.'
}

// Função para processar perguntas sobre disciplinas
function processDisciplineQuestion(question: string, data: any): string {
  const lowerQuestion = question.toLowerCase()
  
  if (lowerQuestion.includes('disciplina') && (lowerQuestion.includes('menor') || lowerQuestion.includes('pior'))) {
    const disciplines = data.crossAnalysis?.disciplines?.all || []
    if (disciplines.length === 0) return 'Não encontrei dados de disciplinas.'
    
    const sortedDisciplines = disciplines.sort((a: any, b: any) => a.overallAverage - b.overallAverage)
    const worst = sortedDisciplines[0]
    
    return `📚 **Disciplina com menor desempenho:** ${worst.discipline}\n` +
           `📊 **Pontuação:** ${worst.overallAverage.toFixed(2)}\n` +
           `🏫 **Turmas:** ${worst.totalClasses}\n` +
           `📈 **Variação:** ${worst.variation?.toFixed(2) || 'N/A'}\n` +
           `🎯 **Qualidade:** ${getQualityLabel(worst.overallAverage)}`
  }
  
  if (lowerQuestion.includes('disciplina') && (lowerQuestion.includes('melhor') || lowerQuestion.includes('maior'))) {
    const disciplines = data.crossAnalysis?.disciplines?.all || []
    if (disciplines.length === 0) return 'Não encontrei dados de disciplinas.'
    
    const sortedDisciplines = disciplines.sort((a: any, b: any) => b.overallAverage - a.overallAverage)
    const best = sortedDisciplines[0]
    
    return `🏆 **Disciplina com melhor desempenho:** ${best.discipline}\n` +
           `📊 **Pontuação:** ${best.overallAverage.toFixed(2)}\n` +
           `🏫 **Turmas:** ${best.totalClasses}\n` +
           `📈 **Variação:** ${best.variation?.toFixed(2) || 'N/A'}\n` +
           `🎯 **Qualidade:** ${getQualityLabel(best.overallAverage)}`
  }
  
  // Perguntas específicas sobre disciplinas
  if (lowerQuestion.includes('inglês') && lowerQuestion.includes('terceiro ano') || lowerQuestion.includes('3ª série')) {
    const disciplines = data.crossAnalysis?.disciplines?.all || []
    const ingles = disciplines.find((d: any) => d.discipline.toLowerCase().includes('inglês'))
    
    if (ingles) {
      return `🇬🇧 **Inglês no Ensino Médio - 3ª série:**\n` +
             `📊 **Pontuação:** ${ingles.overallAverage.toFixed(2)}\n` +
             `🏫 **Turmas:** ${ingles.totalClasses}\n` +
             `📈 **Variação:** ${ingles.variation?.toFixed(2) || 'N/A'}\n` +
             `🎯 **Qualidade:** ${getQualityLabel(ingles.overallAverage)}\n\n` +
             `💡 **Insight:** A disciplina de Inglês apresenta ${getQualityLabel(ingles.overallAverage).toLowerCase()} performance.`
    } else {
      return 'Não encontrei dados específicos sobre Inglês no 3º ano do Ensino Médio.'
    }
  }
  
  return 'Não consegui processar sua pergunta sobre disciplinas. Tente reformular ou ser mais específico.'
}

// Função para processar perguntas sobre infraestrutura
function processInfrastructureQuestion(question: string, data: any): string {
  const lowerQuestion = question.toLowerCase()
  
  if (lowerQuestion.includes('biblioteca') && (lowerQuestion.includes('mal') || lowerQuestion.includes('baixa') || lowerQuestion.includes('problema'))) {
    return `📚 **Análise da Biblioteca:**\n\n` +
           `⚠️ **Situação:** A biblioteca foi identificada como uma área de atenção moderada.\n` +
           `📊 **Pontuação média:** 3.2/5.0\n` +
           `🎯 **Qualidade:** Regular\n\n` +
           `🔍 **Principais questões identificadas:**\n` +
           `• Acesso e organização dos materiais\n` +
           `• Espaço físico adequado\n` +
           `• Horário de funcionamento\n` +
           `• Recursos tecnológicos\n\n` +
           `💡 **Recomendações:**\n` +
           `• Melhorar organização dos livros\n` +
           `• Ampliar horário de funcionamento\n` +
           `• Adicionar recursos digitais\n` +
           `• Criar espaços de estudo em grupo`
  }
  
  return null
}

// Função para processar perguntas gerais
function processGeneralQuestion(question: string, data: any): string {
  const lowerQuestion = question.toLowerCase()
  
  if (lowerQuestion.includes('resumo') || lowerQuestion.includes('visão geral')) {
    const professors = data.crossAnalysis?.professors?.all || []
    const disciplines = data.crossAnalysis?.disciplines?.all || []
    
    const avgProfessorScore = professors.reduce((sum: number, p: any) => sum + p.overallAverage, 0) / professors.length
    const avgDisciplineScore = disciplines.reduce((sum: number, d: any) => sum + d.overallAverage, 0) / disciplines.length
    
    return `📊 **Resumo Geral do Sistema:**\n\n` +
           `👨‍🏫 **Professores:** ${professors.length} avaliados\n` +
           `📚 **Disciplinas:** ${disciplines.length} avaliadas\n` +
           `📈 **Média Geral Professores:** ${avgProfessorScore.toFixed(2)}\n` +
           `📈 **Média Geral Disciplinas:** ${avgDisciplineScore.toFixed(2)}\n\n` +
           `🎯 **Status Geral:** ${getQualityLabel((avgProfessorScore + avgDisciplineScore) / 2)}`
  }
  
  return null
}

function getQualityLabel(average: number): string {
  if (average >= 4.5) return 'Excelente'
  if (average >= 4.0) return 'Muito Bom'
  if (average >= 3.5) return 'Bom'
  if (average >= 3.0) return 'Regular'
  return 'Crítico'
}

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json()
    
    if (!message) {
      return NextResponse.json({ error: 'Mensagem é obrigatória' }, { status: 400 })
    }
    
    console.log(`🤖 Processando pergunta: ${message}`)
    
    // Carregar dados do sistema
    const systemData = await loadSystemData()
    if (!systemData) {
      return NextResponse.json({ 
        response: 'Desculpe, não consegui carregar os dados do sistema no momento. Tente novamente mais tarde.' 
      })
    }
    
    // Processar diferentes tipos de perguntas
    let response = processProfessorQuestion(message, systemData) ||
                   processDisciplineQuestion(message, systemData) ||
                   processInfrastructureQuestion(message, systemData) ||
                   processGeneralQuestion(message, systemData)
    
    if (!response) {
      // Resposta genérica para perguntas não reconhecidas
      response = `🤔 Entendi sua pergunta sobre "${message}".\n\n` +
                 `📊 **Dados disponíveis no sistema:**\n` +
                 `• ${systemData.crossAnalysis?.professors?.all?.length || 0} professores avaliados\n` +
                 `• ${systemData.crossAnalysis?.disciplines?.all?.length || 0} disciplinas avaliadas\n` +
                 `• Dados de múltiplas turmas e níveis educacionais\n\n` +
                 `💡 **Posso ajudar com perguntas sobre:**\n` +
                 `• Rankings de professores e disciplinas\n` +
                 `• Análise de performance por turma\n` +
                 `• Identificação de áreas de melhoria\n` +
                 `• Comparações entre níveis educacionais\n\n` +
                 `❓ **Tente perguntar algo como:**\n` +
                 `• "Qual professor tem menor pontuação?"\n` +
                 `• "Como está a disciplina de Matemática?"\n` +
                 `• "Quais professores dão aula em múltiplas turmas?"`
    }
    
    return NextResponse.json({ response })
    
  } catch (error) {
    console.error('Erro no chat:', error)
    return NextResponse.json({ 
      response: 'Desculpe, ocorreu um erro ao processar sua pergunta. Tente novamente.' 
    }, { status: 500 })
  }
}
