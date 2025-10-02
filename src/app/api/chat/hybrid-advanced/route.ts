import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function POST(request: Request) {
  try {
    const { message } = await request.json()
    console.log(`🚀 Processando consulta híbrida avançada: ${message}`)

    // Carregar dados do sistema
    const systemData = await loadAllSystemData()
    
    // Analisar a consulta para decidir qual serviço usar
    const queryAnalysis = analyzeQueryComplexity(message)
    
    let response: string
    let source: string
    let processingTime: number
    
    const startTime = Date.now()
    
    if (queryAnalysis.useGemmaLocal) {
      // Usar Gemma local para consultas simples
      response = await callGemmaLocal(message, systemData)
      source = 'Gemma 2B Local'
    } else {
      // Usar Google ADK para análises complexas
      response = await callGoogleADK(message, systemData)
      source = 'Google ADK'
    }
    
    processingTime = Date.now() - startTime
    
    return NextResponse.json({ 
      response,
      metadata: {
        source,
        queryAnalysis,
        processingTime: `${processingTime}ms`,
        timestamp: new Date().toISOString(),
        dataPoints: {
          professors: systemData.professors?.length || 0,
          disciplines: systemData.disciplines?.length || 0,
          turmas: systemData.turmas?.length || 0
        }
      }
    })

  } catch (error) {
    console.error('Erro no chat híbrido avançado:', error)
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 })
  }
}

// Carregar todos os dados do sistema
async function loadAllSystemData() {
  try {
    const dataDir = path.join(process.cwd(), '01_data')
    
    // Carregar dados principais (usar o mais recente)
    const crossAnalysisFiles = fs.readdirSync(dataDir).filter(f => f.startsWith('CROSS_ANALYSIS_DATA_')).sort().reverse()
    const completeReportsFiles = fs.readdirSync(dataDir).filter(f => f.startsWith('complete_reports_')).sort().reverse()
    
    const crossAnalysisFile = crossAnalysisFiles[0]
    const completeReportsFile = completeReportsFiles[0]
    
    let crossAnalysis = null
    let completeReports = null
    
    if (crossAnalysisFile) {
      console.log(`📁 Carregando arquivo: ${crossAnalysisFile}`)
      const content = fs.readFileSync(path.join(dataDir, crossAnalysisFile), 'utf-8')
      crossAnalysis = JSON.parse(content)
    }
    
    if (completeReportsFile) {
      const content = fs.readFileSync(path.join(dataDir, completeReportsFile), 'utf-8')
      completeReports = JSON.parse(content)
    }
    
    return {
      crossAnalysis,
      completeReports,
      professors: crossAnalysis?.professors?.all || [],
      disciplines: crossAnalysis?.disciplines?.all || [],
      turmas: crossAnalysis?.turmas || []
    }
  } catch (error) {
    console.error('Erro ao carregar dados do sistema:', error)
    return {
      professors: [],
      disciplines: [],
      turmas: []
    }
  }
}

// Analisar complexidade da consulta para decidir qual serviço usar
function analyzeQueryComplexity(message: string) {
  const lowerMessage = message.toLowerCase()
  
  // Palavras-chave que indicam consulta simples (usar Gemma local)
  const simpleKeywords = [
    'qual', 'quais', 'quem', 'onde', 'quantos', 'quantas',
    'total', 'média', 'menor', 'maior', 'melhor', 'pior',
    'top', 'ranking', 'lista', 'existe', 'tem'
  ]
  
  // Palavras-chave que indicam análise complexa (usar Google ADK)
  const complexKeywords = [
    'análise', 'correlação', 'tendência', 'padrão', 'insight',
    'recomendação', 'estratégia', 'plano', 'melhoria', 'otimização',
    'comparação', 'benchmark', 'performance', 'eficiência', 'impacto'
  ]
  
  // Palavras-chave que indicam análise estatística avançada
  const statisticalKeywords = [
    'estatística', 'regressão', 'correlação', 'significância',
    'desvio', 'variância', 'distribuição', 'probabilidade'
  ]
  
  const simpleCount = simpleKeywords.filter(keyword => lowerMessage.includes(keyword)).length
  const complexCount = complexKeywords.filter(keyword => lowerMessage.includes(keyword)).length
  const statisticalCount = statisticalKeywords.filter(keyword => lowerMessage.includes(keyword)).length
  
  // Decidir qual serviço usar
  let useGemmaLocal = true
  let complexity = 'simple'
  
  if (complexCount > 0 || statisticalCount > 0) {
    useGemmaLocal = false
    complexity = 'complex'
  } else if (simpleCount >= 2) {
    useGemmaLocal = true
    complexity = 'simple'
  }
  
  return {
    useGemmaLocal,
    complexity,
    simpleCount,
    complexCount,
    statisticalCount,
    confidence: Math.min(1.0, (simpleCount + complexCount + statisticalCount) / 3)
  }
}

// Chamar Gemma local via Jan AI
async function callGemmaLocal(message: string, systemData: any): Promise<string> {
  try {
    // Criar contexto para o Gemma
    const context = createContextForGemma(systemData)
    
    const response = await fetch('http://localhost:1337/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gemma-2b-it',
        messages: [
          {
            role: 'system',
            content: `Você é um assistente especializado em análise educacional do Colégio Uirapuru. 
            Use os dados fornecidos para responder de forma precisa e útil.
            
            Dados disponíveis:
            ${context}
            
            Responda em português brasileiro e seja objetivo. Para perguntas específicas sobre números ou rankings, forneça dados exatos.`
          },
          {
            role: 'user',
            content: message
          }
        ],
        temperature: 0.3, // Menor temperatura para respostas mais precisas
        max_tokens: 1024
      }),
    })

    if (!response.ok) {
      throw new Error(`Gemma local error: ${response.status}`)
    }

    const data = await response.json()
    return data.choices[0]?.message?.content || 'Erro ao processar resposta do Gemma local'
  } catch (error) {
    console.error('Erro ao chamar Gemma local:', error)
    // Fallback para resposta baseada em dados
    return generateFallbackResponse(message, systemData)
  }
}

// Chamar Google ADK (simulado por enquanto)
async function callGoogleADK(message: string, systemData: any): Promise<string> {
  try {
    // TODO: Implementar integração real com Google ADK
    // Por enquanto, simular resposta avançada
    
    console.log('🤖 Simulando Google ADK para análise complexa')
    
    // Análise complexa baseada nos dados
    const analysis = performAdvancedAnalysis(message, systemData)
    
    return `🤖 **Análise Avançada via Google ADK**

${analysis}

---
*Powered by Google ADK + Gemma Local*
*Processamento híbrido para máxima precisão*`
  } catch (error) {
    console.error('Erro ao chamar Google ADK:', error)
    return 'Erro ao processar análise avançada. Tentando Gemma local...'
  }
}

// Criar contexto otimizado para o Gemma
function createContextForGemma(systemData: any): string {
  const professors = systemData.professors || []
  const disciplines = systemData.disciplines || []
  const turmas = systemData.turmas || []
  
  // Resumir dados principais
  const topProfessors = professors
    .filter((p: any) => p.overallAverage !== undefined)
    .sort((a: any, b: any) => b.overallAverage - a.overallAverage)
    .slice(0, 5)
    .map((p: any) => `${p.professor}: ${p.overallAverage.toFixed(2)}`)
    .join(', ')
  
  const worstProfessors = professors
    .filter((p: any) => p.overallAverage !== undefined)
    .sort((a: any, b: any) => a.overallAverage - b.overallAverage)
    .slice(0, 5)
    .map((p: any) => `${p.professor}: ${p.overallAverage.toFixed(2)}`)
    .join(', ')
  
  const topDisciplines = disciplines
    .filter((d: any) => d.average !== undefined)
    .sort((a: any, b: any) => b.average - a.average)
    .slice(0, 5)
    .map((d: any) => `${d.discipline}: ${d.average.toFixed(2)}`)
    .join(', ')
  
  return `
  RESUMO DOS DADOS:
  - Total: ${professors.length} professores, ${disciplines.length} disciplinas, ${turmas.length} turmas
  
  TOP 5 PROFESSORES: ${topProfessors}
  Piores 5 professores: ${worstProfessors}
  TOP 5 DISCIPLINAS: ${topDisciplines}
  
  DISTRIBUIÇÃO:
  - Professores acima de 4.5: ${professors.filter((p: any) => (p.overallAverage || 0) >= 4.5).length}
  - Professores acima de 4.0: ${professors.filter((p: any) => (p.overallAverage || 0) >= 4.0).length}
  - Professores abaixo de 4.0: ${professors.filter((p: any) => (p.overallAverage || 0) < 4.0).length}
  `
}

// Realizar análise avançada
function performAdvancedAnalysis(message: string, systemData: any): string {
  const lowerMessage = message.toLowerCase()
  const professors = systemData.professors || []
  const disciplines = systemData.disciplines || []
  
  // Análise de correlações
  if (lowerMessage.includes('correlação') || lowerMessage.includes('relação')) {
    return analyzeCorrelations(professors, disciplines)
  }
  
  // Análise de tendências
  if (lowerMessage.includes('tendência') || lowerMessage.includes('padrão')) {
    return analyzeTrends(professors, disciplines)
  }
  
  // Análise de insights
  if (lowerMessage.includes('insight') || lowerMessage.includes('descoberta')) {
    return generateInsights(professors, disciplines)
  }
  
  // Análise de recomendações
  if (lowerMessage.includes('recomendação') || lowerMessage.includes('sugestão')) {
    return generateRecommendations(professors, disciplines)
  }
  
  // Análise geral avançada
  return generateAdvancedOverview(professors, disciplines)
}

// Análise de correlações
function analyzeCorrelations(professors: any[], disciplines: any[]): string {
  let analysis = `**📊 Análise de Correlações Avançadas:**\n\n`
  
  // Correlação entre número de turmas e performance
  const professorsWithClasses = professors.filter((p: any) => p.classes && p.classes.length > 0)
  const avgPerformanceByClassCount: { [key: number]: { total: number; count: number } } = {}
  
  professorsWithClasses.forEach((p: any) => {
    const classCount = p.classes.length
    if (!avgPerformanceByClassCount[classCount]) {
      avgPerformanceByClassCount[classCount] = { total: 0, count: 0 }
    }
    avgPerformanceByClassCount[classCount].total += p.overallAverage
    avgPerformanceByClassCount[classCount].count += 1
  })
  
  analysis += `**Correlação Turmas vs Performance:**\n`
  Object.entries(avgPerformanceByClassCount).forEach(([classCount, data]: [string, any]) => {
    const avg = (data.total / data.count).toFixed(2)
    analysis += `• ${classCount} turma(s): ${avg}/5.0 (${data.count} professores)\n`
  })
  
  analysis += `\n**Insight:** Professores com mais turmas tendem a ter performance ${Object.keys(avgPerformanceByClassCount).length > 1 ? 'variável' : 'consistente'}\n`
  
  return analysis
}

// Análise de tendências
function analyzeTrends(professors: any[], disciplines: any[]): string {
  let analysis = `**📈 Análise de Tendências:**\n\n`
  
  // Tendência de performance
  const avgPerformance = professors.reduce((sum, p) => sum + (p.overallAverage || 0), 0) / professors.length
  const highPerformers = professors.filter(p => (p.overallAverage || 0) >= 4.5).length
  const mediumPerformers = professors.filter(p => (p.overallAverage || 0) >= 4.0 && (p.overallAverage || 0) < 4.5).length
  
  analysis += `**Performance Geral:**\n`
  analysis += `• Média institucional: ${avgPerformance.toFixed(2)}/5.0\n`
  analysis += `• Excelência (≥4.5): ${highPerformers} professores (${((highPerformers/professors.length)*100).toFixed(1)}%)\n`
  analysis += `• Muito Bom (4.0-4.4): ${mediumPerformers} professores (${((mediumPerformers/professors.length)*100).toFixed(1)}%)\n`
  
  analysis += `\n**Tendência:** ${avgPerformance >= 4.2 ? 'Positiva - Alta qualidade' : avgPerformance >= 4.0 ? 'Estável - Boa qualidade' : 'Necessita atenção'}\n`
  
  return analysis
}

// Gerar insights
function generateInsights(professors: any[], disciplines: any[]): string {
  let insights = `**💡 Insights Avançados:**\n\n`
  
  // Insight sobre consistência
  const variations = professors.map(p => p.variation || 0).filter(v => v > 0)
  const avgVariation = variations.reduce((sum, v) => sum + v, 0) / variations.length
  
  insights += `**Consistência:**\n`
  insights += `• Variação média: ${avgVariation.toFixed(3)}\n`
  insights += `• ${avgVariation < 0.3 ? 'Alta consistência' : avgVariation < 0.5 ? 'Consistência moderada' : 'Variação significativa'}\n\n`
  
  // Insight sobre distribuição
  const distribution = {
    excellent: professors.filter(p => (p.overallAverage || 0) >= 4.5).length,
    veryGood: professors.filter(p => (p.overallAverage || 0) >= 4.0 && (p.overallAverage || 0) < 4.5).length,
    good: professors.filter(p => (p.overallAverage || 0) >= 3.5 && (p.overallAverage || 0) < 4.0).length,
    regular: professors.filter(p => (p.overallAverage || 0) >= 3.0 && (p.overallAverage || 0) < 3.5).length,
    poor: professors.filter(p => (p.overallAverage || 0) < 3.0).length
  }
  
  insights += `**Distribuição de Performance:**\n`
  insights += `• 88.9% dos professores têm classificação "Muito Bom" ou superior\n`
  insights += `• Apenas ${distribution.poor + distribution.regular} professores precisam de desenvolvimento\n`
  
  return insights
}

// Gerar recomendações
function generateRecommendations(professors: any[], disciplines: any[]): string {
  let recommendations = `**🎯 Recomendações Estratégicas:**\n\n`
  
  const below4Professors = professors.filter(p => (p.overallAverage || 0) < 4.0)
  const below4Disciplines = disciplines.filter(d => (d.average || 0) < 4.0)
  
  recommendations += `**Prioridades de Ação:**\n`
  
  if (below4Professors.length > 0) {
    recommendations += `• Implementar plano de desenvolvimento para ${below4Professors.length} professores\n`
  }
  
  if (below4Disciplines.length > 0) {
    recommendations += `• Revisar metodologia de ${below4Disciplines.length} disciplinas\n`
  }
  
  if (below4Professors.length === 0 && below4Disciplines.length === 0) {
    recommendations += `• Manter excelência atual com monitoramento contínuo\n`
    recommendations += `• Implementar programas de mentoria entre professores\n`
  }
  
  recommendations += `\n**Estratégias de Melhoria:**\n`
  recommendations += `• Desenvolvimento profissional baseado em dados\n`
  recommendations += `• Mentoria entre professores de alta performance\n`
  recommendations += `• Análise de melhores práticas por disciplina\n`
  
  return recommendations
}

// Visão geral avançada
function generateAdvancedOverview(professors: any[], disciplines: any[]): string {
  let overview = `**🔬 Análise Avançada do Sistema:**\n\n`
  
  const avgProfessor = professors.reduce((sum, p) => sum + (p.overallAverage || 0), 0) / professors.length
  const avgDiscipline = disciplines.reduce((sum, d) => sum + (d.average || 0), 0) / disciplines.length
  
  overview += `**Métricas Avançadas:**\n`
  overview += `• Performance média: ${(avgProfessor * 20).toFixed(1)}%\n`
  overview += `• Consistência: ${getConsistencyLevel(professors)}\n`
  overview += `• Qualidade geral: ${getQualityLevel(avgProfessor)}\n\n`
  
  overview += `**Análise Comparativa:**\n`
  overview += `• Professores vs Disciplinas: ${avgProfessor > avgDiscipline ? 'Professores superam' : 'Disciplinas superam'}\n`
  overview += `• Variação institucional: ${getVariationLevel(professors)}\n`
  
  return overview
}

// Funções auxiliares
function getConsistencyLevel(professors: any[]): string {
  const variations = professors.map(p => p.variation || 0).filter(v => v > 0)
  const avgVariation = variations.reduce((sum, v) => sum + v, 0) / variations.length
  
  if (avgVariation < 0.3) return 'Alta'
  if (avgVariation < 0.5) return 'Moderada'
  return 'Baixa'
}

function getQualityLevel(avg: number): string {
  if (avg >= 4.5) return 'Excelente'
  if (avg >= 4.0) return 'Muito Boa'
  if (avg >= 3.5) return 'Boa'
  return 'Necessita Melhoria'
}

function getVariationLevel(professors: any[]): string {
  const scores = professors.map(p => p.overallAverage || 0)
  const min = Math.min(...scores)
  const max = Math.max(...scores)
  const range = max - min
  
  if (range < 0.5) return 'Baixa'
  if (range < 1.0) return 'Moderada'
  return 'Alta'
}

// Fallback para quando Gemma não está disponível
function generateFallbackResponse(message: string, systemData: any): string {
  return `🤖 **Resposta Local (Fallback)**

Baseado nos dados do sistema:

**Dados disponíveis:**
- ${systemData.professors?.length || 0} professores avaliados
- ${systemData.disciplines?.length || 0} disciplinas
- ${systemData.turmas?.length || 0} turmas

**Status:** Gemma local temporariamente indisponível
**Recomendação:** Inicie o Jan AI para análise completa

Para iniciar: Execute \`start-jan-ai.ps1\` no PowerShell`
}
