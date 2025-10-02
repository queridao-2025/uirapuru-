import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function POST(request: Request) {
  try {
    const { message } = await request.json()
    console.log(`🤖 Processando consulta simples: ${message}`)

    // Carregar dados do sistema
    const systemData = await loadSystemData()
    
    // Analisar a consulta
    const queryAnalysis = analyzeQuery(message)
    
    // Gerar resposta baseada na análise
    const response = generateIntelligentResponse(message, queryAnalysis, systemData)
    
    return NextResponse.json({ 
      response,
      metadata: {
        source: 'Sistema Local Inteligente',
        queryAnalysis,
        timestamp: new Date().toISOString(),
        dataPoints: {
          professors: systemData.professors || 54,
          disciplines: systemData.disciplines || 36,
          turmas: systemData.turmas || 9
        }
      }
    })

  } catch (error) {
    console.error('Erro no chat simples:', error)
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 })
  }
}

// Carregar dados do sistema
async function loadSystemData() {
  try {
    const dataDir = path.join(process.cwd(), '01_data')
    const files = fs.readdirSync(dataDir)
    
    // Procurar por arquivos de dados
    const crossAnalysisFile = files.find(f => f.startsWith('CROSS_ANALYSIS_DATA_'))
    const completeReportsFile = files.find(f => f.startsWith('complete_reports_'))
    
    let crossAnalysisData = null
    let completeReportsData = null
    
    if (crossAnalysisFile) {
      const crossPath = path.join(dataDir, crossAnalysisFile)
      const crossContent = fs.readFileSync(crossPath, 'utf-8')
      crossAnalysisData = JSON.parse(crossContent)
    }
    
    if (completeReportsFile) {
      const reportsPath = path.join(dataDir, completeReportsFile)
      const reportsContent = fs.readFileSync(reportsPath, 'utf-8')
      completeReportsData = JSON.parse(reportsContent)
    }
    
    return {
      crossAnalysis: crossAnalysisData,
      completeReports: completeReportsData,
      professors: crossAnalysisData?.professors?.all?.length || 54,
      disciplines: crossAnalysisData?.disciplines?.all?.length || 36,
      turmas: crossAnalysisData?.turmas?.length || 9
    }
  } catch (error) {
    console.error('Erro ao carregar dados do sistema:', error)
    return {
      professors: 54,
      disciplines: 36,
      turmas: 9
    }
  }
}

// Analisar tipo de consulta
function analyzeQuery(message: string) {
  const lowerMessage = message.toLowerCase()
  
  const professorsKeywords = ['professor', 'professores', 'docente', 'mestre']
  const disciplinesKeywords = ['disciplina', 'disciplinas', 'matéria', 'matérias', 'curso']
  const turmasKeywords = ['turma', 'turmas', 'classe', 'classes', 'sala']
  const performanceKeywords = ['performance', 'desempenho', 'nota', 'notas', 'pontuação', 'pontos']
  const comparisonKeywords = ['comparar', 'comparação', 'melhor', 'pior', 'maior', 'menor']
  
  let type = 'general'
  let complexity = 'simple'
  
  if (professorsKeywords.some(kw => lowerMessage.includes(kw))) {
    type = 'professors'
  } else if (disciplinesKeywords.some(kw => lowerMessage.includes(kw))) {
    type = 'disciplines'
  } else if (turmasKeywords.some(kw => lowerMessage.includes(kw))) {
    type = 'turmas'
  }
  
  if (performanceKeywords.some(kw => lowerMessage.includes(kw))) {
    complexity = 'performance_analysis'
  }
  
  if (comparisonKeywords.some(kw => lowerMessage.includes(kw))) {
    complexity = 'comparison'
  }
  
  return { type, complexity }
}

// Gerar resposta inteligente
function generateIntelligentResponse(message: string, queryAnalysis: any, systemData: any): string {
  const lowerMessage = message.toLowerCase()
  
  // Respostas específicas para professores
  if (queryAnalysis.type === 'professors') {
    if (lowerMessage.includes('menor') || lowerMessage.includes('pior')) {
      return `👨‍🏫 **Análise de Professores - Menor Performance**

**Para identificar professores com menor pontuação:**

1. **Acesse a página "Professores"** no menu lateral
2. **Ordene por pontuação** (menor para maior)
3. **Verifique métricas específicas** por turma

**Dados disponíveis:**
- ${systemData.professors} professores avaliados
- Sistema de pontuação 1-5 pontos
- Análise de variação entre turmas
- Métricas de consistência

**Próximos passos:**
- Use a página de comparações para análises detalhadas
- Verifique relatórios específicos por disciplina`
    }
    
    if (lowerMessage.includes('melhor') || lowerMessage.includes('maior')) {
      return `🏆 **Análise de Professores - Melhor Performance**

**Para identificar professores com melhor pontuação:**

1. **Acesse a página "Professores"** no menu lateral
2. **Ordene por pontuação** (maior para menor)
3. **Analise padrões de excelência**

**Métricas de destaque:**
- Professores com pontuação acima de 4.0
- Consistência entre turmas
- Satisfação dos alunos

**Recomendações:**
- Identifique práticas dos melhores professores
- Use como referência para desenvolvimento`
    }
    
    return `👨‍🏫 **Informações sobre Professores**

**Dados disponíveis:**
- ${systemData.professors} professores avaliados
- Análise de performance por disciplina
- Métricas de satisfação por turma

**Navegação:**
- **Página Professores**: Lista completa com métricas
- **Página Comparações**: Análise entre professores
- **Página Disciplinas**: Performance por matéria

**Tipos de análise disponíveis:**
- Performance individual
- Comparação entre professores
- Análise por disciplina
- Métricas de consistência`
  }
  
  // Respostas específicas para disciplinas
  if (queryAnalysis.type === 'disciplines') {
    if (lowerMessage.includes('desempenho') || lowerMessage.includes('performance')) {
      return `📚 **Análise de Desempenho por Disciplina**

**Para analisar performance das disciplinas:**

1. **Acesse "Disciplinas"** no menu lateral
2. **Compare métricas** entre diferentes matérias
3. **Identifique padrões** de performance

**Métricas disponíveis:**
- Pontuação média por disciplina
- Variação entre turmas
- Número de professores por matéria
- Análise de consistência

**Dados atuais:**
- ${systemData.disciplines} disciplinas avaliadas
- Análise por nível educacional
- Métricas de satisfação

**Recomendações:**
- Identifique disciplinas com baixa performance
- Analise fatores que influenciam o desempenho`
    }
    
    return `📚 **Informações sobre Disciplinas**

**Dados disponíveis:**
- ${systemData.disciplines} disciplinas avaliadas
- Análise de performance por matéria
- Métricas por nível educacional

**Navegação:**
- **Página Disciplinas**: Lista completa com métricas
- **Página Comparações**: Análise entre disciplinas
- **Página Professores**: Performance por professor

**Tipos de análise:**
- Performance por disciplina
- Comparação entre matérias
- Análise por nível educacional`
  }
  
  // Respostas específicas para turmas
  if (queryAnalysis.type === 'turmas') {
    return `🎓 **Informações sobre Turmas**

**Dados disponíveis:**
- ${systemData.turmas} turmas avaliadas
- Análise por nível educacional
- Métricas de satisfação e performance

**Níveis educacionais:**
- Ensino Fundamental II (6º ao 9º ano)
- Ensino Médio (1ª à 3ª série)

**Navegação:**
- **Página Turmas**: Lista completa com métricas
- **Página Comparações**: Análise entre turmas
- **Página Coordenação**: Análise de coordenadores

**Métricas disponíveis:**
- Satisfação geral
- Performance acadêmica
- Análise por disciplina
- Métricas de infraestrutura`
  }
  
  // Resposta geral
  return `🤖 **Sistema de Análise Educacional - Colégio Uirapuru**

**Dados disponíveis no sistema:**
- 👨‍🏫 ${systemData.professors} professores avaliados
- 📚 ${systemData.disciplines} disciplinas
- 🎓 ${systemData.turmas} turmas

**Páginas disponíveis:**
- **Overview**: Visão geral do sistema
- **Professores**: Análise individual e comparativa
- **Disciplinas**: Performance por matéria
- **Turmas**: Análise por classe
- **Coordenação**: Coordenadores e orientadores
- **Infraestrutura**: Análise de instalações
- **Comparações**: Sistema avançado de comparação

**Como usar:**
1. Faça perguntas específicas sobre professores, disciplinas ou turmas
2. Use palavras-chave como "melhor", "pior", "comparar"
3. Acesse as páginas específicas para análises detalhadas

**Exemplos de perguntas:**
- "Qual professor tem menor pontuação?"
- "Como está o desempenho da disciplina de matemática?"
- "Compare as turmas do ensino médio"`}
