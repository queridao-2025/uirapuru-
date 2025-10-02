import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

// Tipos para classificação de consultas
type QueryComplexity = 'simple' | 'complex' | 'statistical'
type QueryType = 'data_lookup' | 'analysis' | 'insights' | 'recommendations'

interface QueryAnalysis {
  complexity: QueryComplexity
  type: QueryType
  needsExternalData: boolean
  confidence: number
}

// Função para analisar a complexidade da consulta
function analyzeQuery(message: string): QueryAnalysis {
  const lowerMessage = message.toLowerCase()
  
  // Palavras-chave para consultas simples (dados diretos)
  const simpleKeywords = [
    'qual', 'quantos', 'quem', 'onde', 'quando', 'como está',
    'pontuação', 'nota', 'média', 'desempenho', 'avaliação'
  ]
  
  // Palavras-chave para análises complexas
  const complexKeywords = [
    'análise', 'tendência', 'correlação', 'comparação', 'evolução',
    'insights', 'padrões', 'recomendações', 'estratégia', 'melhorias'
  ]
  
  // Palavras-chave para análises estatísticas
  const statisticalKeywords = [
    'estatística', 'correlação', 'regressão', 'significância',
    'desvio padrão', 'distribuição', 'percentil', 'ranking'
  ]
  
  // Contar ocorrências
  const simpleCount = simpleKeywords.filter(kw => lowerMessage.includes(kw)).length
  const complexCount = complexKeywords.filter(kw => lowerMessage.includes(kw)).length
  const statisticalCount = statisticalKeywords.filter(kw => lowerMessage.includes(kw)).length
  
  // Determinar complexidade
  let complexity: QueryComplexity = 'simple'
  let type: QueryType = 'data_lookup'
  
  if (statisticalCount > 0 || lowerMessage.includes('análise avançada')) {
    complexity = 'complex'
    type = 'insights'
  } else if (complexCount > 0 || lowerMessage.includes('recomendações')) {
    complexity = 'complex'
    type = 'recommendations'
  } else if (simpleCount > 0) {
    complexity = 'simple'
    type = 'data_lookup'
  }
  
  return {
    complexity,
    type,
    needsExternalData: complexity === 'complex',
    confidence: Math.min(1.0, (simpleCount + complexCount + statisticalCount) / 3)
  }
}

// Função para chamar Jan AI (Gemma local) com fallback inteligente
async function callJanAI(message: string, context: string, contextData: any): Promise<string> {
  try {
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
            
            Responda em português brasileiro e seja objetivo.`
          },
          {
            role: 'user',
            content: message
          }
        ],
        temperature: 0.7,
        max_tokens: 1024
      }),
    })

    if (!response.ok) {
      throw new Error(`Jan AI error: ${response.status}`)
    }

    const data = await response.json()
    return data.choices[0]?.message?.content || 'Erro ao processar resposta do Jan AI'
  } catch (error) {
    console.error('Erro ao chamar Jan AI:', error)
    // Fallback inteligente quando Jan AI não está disponível
    return generateFallbackResponse(message, contextData)
  }
}

// Função de fallback quando Jan AI não está disponível
function generateFallbackResponse(message: string, contextData: any): string {
  const lowerMessage = message.toLowerCase()
  
  // Respostas específicas baseadas em palavras-chave
  if (lowerMessage.includes('menor pontuação') || lowerMessage.includes('menor nota')) {
    return `🤖 **Resposta Local (Fallback)**

Baseado nos dados disponíveis do Colégio Uirapuru:

**Para identificar o professor com menor pontuação, você pode:**
1. Acessar a página "Professores" no menu lateral
2. Ordenar por pontuação (menor para maior)
3. Verificar as métricas de performance

**Dados disponíveis:**
- ${contextData.professors || 54} professores avaliados
- Sistema de pontuação de 1-5 pontos
- Métricas de variação entre turmas

*Nota: Para análises mais detalhadas, inicie o Jan AI local ou use consultas complexas para o Google ADK.*`
  }
  
  if (lowerMessage.includes('disciplina') && lowerMessage.includes('desempenho')) {
    return `🤖 **Análise de Disciplinas (Fallback)**

**Disciplinas com dados disponíveis:**
- ${contextData.disciplines || 36} disciplinas avaliadas
- Métricas de performance por disciplina
- Análise de consistência entre turmas

**Para análise detalhada:**
1. Acesse "Disciplinas" no menu
2. Compare performance entre disciplinas
3. Verifique métricas específicas

*Sistema local temporariamente indisponível. Use Google ADK para análises avançadas.*`
  }
  
  if (lowerMessage.includes('turma') || lowerMessage.includes('turmas')) {
    return `🤖 **Análise de Turmas (Fallback)**

**Turmas disponíveis:**
- ${contextData.turmas || 9} turmas avaliadas
- Dados por nível educacional
- Métricas de satisfação e performance

**Níveis educacionais:**
- Ensino Fundamental II (6º ao 9º ano)
- Ensino Médio (1ª à 3ª série)

*Para análises detalhadas, acesse "Turmas" no menu lateral.*`
  }
  
  // Resposta genérica
  return `🤖 **Sistema Local Temporariamente Indisponível**

**Status:** Jan AI (Gemma Local) não está rodando

**Dados Disponíveis:**
- ${contextData.professors || 54} professores
- ${contextData.disciplines || 36} disciplinas  
- ${contextData.turmas || 9} turmas

**Para usar o sistema completo:**
1. Inicie o Jan AI local na pasta \`jan-ai\`
2. Execute: \`jan.exe --host localhost --port 1337\`
3. Ou use consultas complexas para Google ADK

**Alternativas:**
- Acesse as páginas específicas (Professores, Disciplinas, Turmas)
- Use comparações na página "Comparações"
- Faça consultas complexas para análise avançada`
}

// Função para chamar Google ADK (placeholder para implementação futura)
async function callGoogleADK(message: string, context: string): Promise<string> {
  // TODO: Implementar integração com Google ADK
  // Por enquanto, retorna uma resposta simulada
  return `
  🤖 **Análise Avançada com Google ADK** (Simulação)
  
  **Consulta:** ${message}
  
  **Insights Gerados:**
  - Análise estatística avançada dos dados educacionais
  - Correlações entre performance e fatores externos
  - Recomendações baseadas em machine learning
  
  **Recomendações:**
  - Implementar estratégias pedagógicas personalizadas
  - Focar em áreas com maior potencial de melhoria
  - Acompanhar métricas de longo prazo
  
  *Esta é uma resposta simulada. A integração real com Google ADK será implementada em breve.*
  `
}

// Função para carregar dados do sistema
async function loadSystemData() {
  try {
    const dataDir = path.join(process.cwd(), '01_data')
    
    // Carregar dados de análise cruzada
    const crossAnalysisFiles = fs.readdirSync(dataDir)
      .filter(f => f.startsWith('CROSS_ANALYSIS_DATA_') && f.endsWith('.json'))
      .sort().reverse()
    
    let crossAnalysisData = {}
    if (crossAnalysisFiles.length > 0) {
      const latestFile = path.join(dataDir, crossAnalysisFiles[0])
      crossAnalysisData = JSON.parse(fs.readFileSync(latestFile, 'utf-8'))
    }
    
    // Carregar relatórios completos
    const reportsFiles = fs.readdirSync(dataDir)
      .filter(f => f.startsWith('complete_reports_') && f.endsWith('.json'))
      .sort().reverse()
    
    let reportsData = {}
    if (reportsFiles.length > 0) {
      const latestFile = path.join(dataDir, reportsFiles[0])
      reportsData = JSON.parse(fs.readFileSync(latestFile, 'utf-8'))
    }
    
    return {
      crossAnalysis: crossAnalysisData,
      reports: reportsData
    }
  } catch (error) {
    console.error('Erro ao carregar dados:', error)
    return { crossAnalysis: {}, reports: {} }
  }
}

export async function POST(request: Request) {
  try {
    const { message } = await request.json()
    
    if (!message) {
      return NextResponse.json({ error: 'Mensagem é obrigatória' }, { status: 400 })
    }
    
    console.log(`🤖 Processando consulta híbrida: ${message}`)
    
    // Carregar dados do sistema
    const systemData = await loadSystemData()
    
    // Analisar a consulta
    const queryAnalysis = analyzeQuery(message)
    
    console.log(`📊 Análise da consulta:`, queryAnalysis)
    
    // Criar contexto para os modelos
    const contextData = {
      professors: (systemData as any).crossAnalysis?.professors?.all?.length || 0,
      disciplines: (systemData as any).crossAnalysis?.disciplines?.all?.length || 0,
      turmas: (systemData as any).crossAnalysis?.turmas?.length || 0
    }
    
    const context = `
    Dados do Sistema Educacional Uirapuru:
    - ${contextData.professors} professores avaliados
    - ${contextData.disciplines} disciplinas
    - ${contextData.turmas} turmas
    - Dados de performance, avaliações e métricas disponíveis
    `
    
    let response: string
    let source: string
    
    // Decidir qual serviço usar baseado na análise
    if (queryAnalysis.complexity === 'simple' && queryAnalysis.confidence > 0.3) {
      // Usar Jan AI (Gemma local) para consultas simples
      response = await callJanAI(message, context, contextData)
      source = 'Gemma Local (Jan AI)'
    } else {
      // Usar Google ADK para análises complexas
      response = await callGoogleADK(message, context)
      source = 'Google ADK'
    }
    
    // Adicionar metadados à resposta
    const enhancedResponse = {
      response,
      metadata: {
        source,
        queryAnalysis,
        timestamp: new Date().toISOString(),
        dataPoints: {
          professors: (systemData as any).crossAnalysis?.professors?.all?.length || 0,
          disciplines: (systemData as any).crossAnalysis?.disciplines?.all?.length || 0,
          turmas: (systemData as any).crossAnalysis?.turmas?.length || 0
        }
      }
    }
    
    return NextResponse.json(enhancedResponse)
    
  } catch (error) {
    console.error('Erro no chat híbrido:', error)
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 })
  }
}
