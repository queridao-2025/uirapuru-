import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function POST(request: Request) {
  try {
    const { message } = await request.json()
    console.log(`🧠 Processando consulta inteligente: ${message}`)

    // Carregar dados do sistema
    const systemData = await loadAllSystemData()
    
    // Analisar a consulta e gerar resposta baseada nos dados reais
    const response = await generateIntelligentResponse(message, systemData)
    
    return NextResponse.json({ 
      response,
      metadata: {
        source: 'Sistema de Análise Inteligente',
        timestamp: new Date().toISOString(),
        dataPoints: {
          professors: systemData.professors?.length || 0,
          disciplines: systemData.disciplines?.length || 0,
          turmas: systemData.turmas?.length || 0,
          questions: systemData.questions?.length || 0
        }
      }
    })

  } catch (error) {
    console.error('Erro no chat inteligente:', error)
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
    const completeAnalysisFiles = fs.readdirSync(dataDir).filter(f => f.startsWith('complete_analysis_')).sort().reverse()
    
    const crossAnalysisFile = crossAnalysisFiles[0] // Mais recente
    const completeReportsFile = completeReportsFiles[0] // Mais recente
    const completeAnalysisFile = completeAnalysisFiles[0] // Mais recente
    
    let crossAnalysis = null
    let completeReports = null
    let completeAnalysis = null
    
    if (crossAnalysisFile) {
      console.log(`📁 Carregando arquivo: ${crossAnalysisFile}`)
      const content = fs.readFileSync(path.join(dataDir, crossAnalysisFile), 'utf-8')
      crossAnalysis = JSON.parse(content)
      console.log(`✅ Arquivo carregado: ${crossAnalysis.professors?.all?.length || 0} professores`)
    }
    
    if (completeReportsFile) {
      const content = fs.readFileSync(path.join(dataDir, completeReportsFile), 'utf-8')
      completeReports = JSON.parse(content)
    }
    
    if (completeAnalysisFile) {
      const content = fs.readFileSync(path.join(dataDir, completeAnalysisFile), 'utf-8')
      completeAnalysis = JSON.parse(content)
    }
    
    // Extrair dados estruturados
    const professors = crossAnalysis?.professors?.all || []
    const disciplines = crossAnalysis?.disciplines?.all || []
    const turmas = crossAnalysis?.turmas || []
    
    console.log(`📊 Dados carregados: ${professors.length} professores, ${disciplines.length} disciplinas, ${turmas.length} turmas`)
    
    // Carregar questões detalhadas
    const questionsFile = path.join(dataDir, 'all_questions_detailed.csv')
    let questions = []
    if (fs.existsSync(questionsFile)) {
      const csvContent = fs.readFileSync(questionsFile, 'utf-8')
      questions = parseCSV(csvContent)
    }
    
    return {
      crossAnalysis,
      completeReports,
      completeAnalysis,
      professors,
      disciplines,
      turmas,
      questions,
      dataDir
    }
  } catch (error) {
    console.error('Erro ao carregar dados do sistema:', error)
    return {
      professors: [],
      disciplines: [],
      turmas: [],
      questions: []
    }
  }
}

// Parse CSV simples
function parseCSV(csvContent: string) {
  const lines = csvContent.split('\n')
  const headers = lines[0].split(',')
  const data = []
  
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim()) {
      const values = lines[i].split(',')
      const row: any = {}
      headers.forEach((header, index) => {
        row[header.trim()] = values[index]?.trim() || ''
      })
      data.push(row)
    }
  }
  
  return data
}

// Gerar resposta inteligente baseada nos dados reais
async function generateIntelligentResponse(message: string, systemData: any): Promise<string> {
  const lowerMessage = message.toLowerCase()
  
  // Análise de professores
  if (lowerMessage.includes('professor')) {
    // Perguntas específicas sobre notas/pontuações
    if (lowerMessage.includes('abaixo') || lowerMessage.includes('menor') || lowerMessage.includes('menos')) {
      if (lowerMessage.includes('4') || lowerMessage.includes('quatro')) {
        return analyzeProfessorsBelowScore(systemData.professors, 4.0)
      }
      if (lowerMessage.includes('3') || lowerMessage.includes('três')) {
        return analyzeProfessorsBelowScore(systemData.professors, 3.0)
      }
      return analyzeWorstProfessors(systemData.professors)
    }
    
    // Perguntas sobre notas específicas
    if (lowerMessage.includes('nota') || lowerMessage.includes('pontuação')) {
      if (lowerMessage.includes('abaixo') || lowerMessage.includes('menor')) {
        if (lowerMessage.includes('4')) {
          return analyzeProfessorsBelowScore(systemData.professors, 4.0)
        }
        if (lowerMessage.includes('3')) {
          return analyzeProfessorsBelowScore(systemData.professors, 3.0)
        }
      }
      if (lowerMessage.includes('acima') || lowerMessage.includes('maior')) {
        if (lowerMessage.includes('4')) {
          return analyzeProfessorsAboveScore(systemData.professors, 4.0)
        }
        if (lowerMessage.includes('4.5')) {
          return analyzeProfessorsAboveScore(systemData.professors, 4.5)
        }
      }
    }
    
    if (lowerMessage.includes('menor') || lowerMessage.includes('pior') || lowerMessage.includes('baixa')) {
      return analyzeWorstProfessors(systemData.professors)
    }
    
    if (lowerMessage.includes('melhor') || lowerMessage.includes('top') || lowerMessage.includes('maior')) {
      return analyzeBestProfessors(systemData.professors)
    }
    
    if (lowerMessage.includes('total') || lowerMessage.includes('quantos')) {
      return `👨‍🏫 **Total de Professores:** ${systemData.professors.length}\n\n**Distribuição por Performance:**\n${getPerformanceDistribution(systemData.professors)}`
    }
    
    // Perguntas sobre existência
    if (lowerMessage.includes('existe') || lowerMessage.includes('tem') || lowerMessage.includes('algum')) {
      return analyzeProfessorsExistence(systemData.professors, lowerMessage)
    }
    
    return analyzeProfessorsGeneral(systemData.professors)
  }
  
  // Análise de disciplinas
  if (lowerMessage.includes('disciplina')) {
    // Perguntas específicas sobre notas/pontuações
    if (lowerMessage.includes('abaixo') || lowerMessage.includes('menor') || lowerMessage.includes('menos')) {
      if (lowerMessage.includes('4') || lowerMessage.includes('quatro')) {
        return analyzeDisciplinesBelowScore(systemData.disciplines, 4.0)
      }
      if (lowerMessage.includes('3') || lowerMessage.includes('três')) {
        return analyzeDisciplinesBelowScore(systemData.disciplines, 3.0)
      }
      return analyzeWorstDisciplines(systemData.disciplines)
    }
    
    if (lowerMessage.includes('menor') || lowerMessage.includes('pior') || lowerMessage.includes('baixa')) {
      return analyzeWorstDisciplines(systemData.disciplines)
    }
    
    if (lowerMessage.includes('melhor') || lowerMessage.includes('top') || lowerMessage.includes('maior')) {
      return analyzeBestDisciplines(systemData.disciplines)
    }
    
    if (lowerMessage.includes('total') || lowerMessage.includes('quantas')) {
      return `📚 **Total de Disciplinas:** ${systemData.disciplines.length}\n\n**Distribuição por Performance:**\n${getPerformanceDistribution(systemData.disciplines)}`
    }
    
    // Perguntas sobre existência
    if (lowerMessage.includes('existe') || lowerMessage.includes('tem') || lowerMessage.includes('alguma')) {
      return analyzeDisciplinesExistence(systemData.disciplines, lowerMessage)
    }
    
    return analyzeDisciplinesGeneral(systemData.disciplines)
  }
  
  // Análise de turmas
  if (lowerMessage.includes('turma')) {
    if (lowerMessage.includes('total') || lowerMessage.includes('quantas')) {
      return `🎓 **Total de Turmas:** ${systemData.turmas.length}\n\n**Por Nível Educacional:**\n${getTurmasByLevel(systemData.turmas)}`
    }
    
    return analyzeTurmasGeneral(systemData.turmas)
  }
  
  // Análise de infraestrutura
  if (lowerMessage.includes('infraestrutura') || lowerMessage.includes('biblioteca') || lowerMessage.includes('instalação')) {
    return analyzeInfrastructure(systemData)
  }
  
  // Análise geral do sistema
  if (lowerMessage.includes('geral') || lowerMessage.includes('resumo') || lowerMessage.includes('overview')) {
    return generateSystemOverview(systemData)
  }
  
  // Perguntas genéricas sobre o sistema
  if (lowerMessage.includes('existe') || lowerMessage.includes('tem') || lowerMessage.includes('algum') || lowerMessage.includes('alguma')) {
    return generateGenericExistenceResponse(systemData, lowerMessage)
  }
  
  // Perguntas sobre estatísticas gerais
  if (lowerMessage.includes('estatística') || lowerMessage.includes('números') || lowerMessage.includes('dados')) {
    return generateStatisticsResponse(systemData)
  }
  
  // Perguntas sobre comparações
  if (lowerMessage.includes('comparar') || lowerMessage.includes('comparação') || lowerMessage.includes('versus')) {
    return generateComparisonResponse(systemData)
  }
  
  // Resposta padrão com dados reais
  return generateDefaultResponse(systemData)
}

// Análise de professores abaixo de uma pontuação específica
function analyzeProfessorsBelowScore(professors: any[], score: number): string {
  if (!professors.length) return '❌ Nenhum dado de professor disponível.'
  
  const belowScore = professors.filter(p => (p.overallAverage || 0) < score)
  
  if (belowScore.length === 0) {
    return `✅ **Nenhum professor com pontuação abaixo de ${score}**\n\n**Resultado:** Todos os ${professors.length} professores têm pontuação ${score} ou superior!\n\n**Distribuição atual:**\n${getPerformanceDistribution(professors)}`
  }
  
  // Ordenar por pontuação (menor primeiro)
  const sorted = belowScore
    .sort((a, b) => (a.overallAverage || 0) - (b.overallAverage || 0))
  
  let response = `📉 **Professores com Pontuação Abaixo de ${score}:**\n\n`
  response += `**Total encontrado:** ${belowScore.length} de ${professors.length} professores\n\n`
  
  sorted.forEach((prof, index) => {
    const scoreValue = (prof.overallAverage * 20).toFixed(1) // Converter para porcentagem
    response += `${index + 1}. **${prof.professor}** - ${scoreValue}%\n`
    response += `   📊 Pontuação: ${prof.overallAverage.toFixed(2)}/5.0\n`
    if (prof.classes && prof.classes.length > 0) {
      response += `   🎓 Turmas: ${prof.classes.map((c: any) => c.level.grade.name).join(', ')}\n`
    }
    response += '\n'
  })
  
  response += `\n**Recomendações:**\n`
  response += `• Implementar plano de desenvolvimento para estes professores\n`
  response += `• Analisar feedback específico\n`
  response += `• Verificar padrões por disciplina\n`
  
  return response
}

// Análise de professores acima de uma pontuação específica
function analyzeProfessorsAboveScore(professors: any[], score: number): string {
  if (!professors.length) return '❌ Nenhum dado de professor disponível.'
  
  const aboveScore = professors.filter(p => (p.overallAverage || 0) >= score)
  
  if (aboveScore.length === 0) {
    return `❌ **Nenhum professor com pontuação acima de ${score}**\n\n**Resultado:** Nenhum dos ${professors.length} professores atingiu pontuação ${score} ou superior.\n\n**Distribuição atual:**\n${getPerformanceDistribution(professors)}`
  }
  
  // Ordenar por pontuação (maior primeiro)
  const sorted = aboveScore
    .sort((a, b) => (b.overallAverage || 0) - (a.overallAverage || 0))
  
  let response = `🏆 **Professores com Pontuação Acima de ${score}:**\n\n`
  response += `**Total encontrado:** ${aboveScore.length} de ${professors.length} professores\n\n`
  
  sorted.forEach((prof, index) => {
    const scoreValue = (prof.overallAverage * 20).toFixed(1) // Converter para porcentagem
    const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅'
    response += `${medal} **${prof.professor}** - ${scoreValue}%\n`
    response += `   📊 Pontuação: ${prof.overallAverage.toFixed(2)}/5.0\n`
    if (prof.classes && prof.classes.length > 0) {
      response += `   🎓 Turmas: ${prof.classes.map((c: any) => c.level.grade.name).join(', ')}\n`
    }
    response += '\n'
  })
  
  response += `\n**Insights:**\n`
  response += `• ${((aboveScore.length / professors.length) * 100).toFixed(1)}% dos professores atingem pontuação ${score}+\n`
  response += `• Estes professores podem servir como referência\n`
  response += `• Identificar práticas de sucesso\n`
  
  return response
}

// Análise de existência de professores (perguntas genéricas)
function analyzeProfessorsExistence(professors: any[], message: string): string {
  if (!professors.length) return '❌ Nenhum dado de professor disponível.'
  
  // Verificar se pergunta sobre pontuação específica
  if (message.includes('4')) {
    return analyzeProfessorsBelowScore(professors, 4.0)
  }
  if (message.includes('3')) {
    return analyzeProfessorsBelowScore(professors, 3.0)
  }
  if (message.includes('4.5')) {
    return analyzeProfessorsAboveScore(professors, 4.5)
  }
  
  // Pergunta genérica sobre existência
  const below4 = professors.filter(p => (p.overallAverage || 0) < 4.0)
  const below3 = professors.filter(p => (p.overallAverage || 0) < 3.0)
  const above4 = professors.filter(p => (p.overallAverage || 0) >= 4.0)
  const above45 = professors.filter(p => (p.overallAverage || 0) >= 4.5)
  
  let response = `📊 **Análise de Existência de Professores:**\n\n`
  response += `**Total de professores:** ${professors.length}\n\n`
  response += `**Por faixa de pontuação:**\n`
  response += `• Acima de 4.5 (Excelente): ${above45.length} professores\n`
  response += `• Acima de 4.0 (Muito Bom): ${above4.length} professores\n`
  response += `• Abaixo de 4.0: ${below4.length} professores\n`
  response += `• Abaixo de 3.0: ${below3.length} professores\n\n`
  
  if (below4.length > 0) {
    response += `⚠️ **Professores abaixo de 4.0 encontrados!**\n`
    response += `• ${below4.length} professores precisam de atenção\n`
    response += `• Menor pontuação: ${Math.min(...below4.map(p => p.overallAverage)).toFixed(2)}\n`
  } else {
    response += `✅ **Todos os professores têm pontuação 4.0 ou superior!**\n`
  }
  
  response += `\n**Para análise detalhada:**\n`
  response += `• "Professores abaixo de 4" - Lista específica\n`
  response += `• "Top professores" - Melhores performance\n`
  
  return response
}

// Análise dos piores professores
function analyzeWorstProfessors(professors: any[]): string {
  if (!professors.length) return '❌ Nenhum dado de professor disponível.'
  
  // Ordenar por pontuação (menor primeiro)
  const sorted = professors
    .filter(p => p.overallAverage !== undefined)
    .sort((a, b) => a.overallAverage - b.overallAverage)
    .slice(0, 5)
  
  let response = `📉 **Professores com Menor Performance:**\n\n`
  
  sorted.forEach((prof, index) => {
    const score = (prof.overallAverage * 20).toFixed(1) // Converter para porcentagem
    response += `${index + 1}. **${prof.professor}** - ${score}%\n`
    response += `   📊 Pontuação: ${prof.overallAverage.toFixed(2)}/5.0\n`
    if (prof.classes && prof.classes.length > 0) {
      response += `   🎓 Turmas: ${prof.classes.map((c: any) => c.level.grade.name).join(', ')}\n`
    }
    response += '\n'
  })
  
  response += `\n**Recomendações:**\n`
  response += `• Analisar feedback específico nas páginas do sistema\n`
  response += `• Verificar padrões por disciplina\n`
  response += `• Implementar plano de desenvolvimento\n`
  
  return response
}

// Análise dos melhores professores
function analyzeBestProfessors(professors: any[]): string {
  if (!professors.length) return '❌ Nenhum dado de professor disponível.'
  
  // Ordenar por pontuação (maior primeiro)
  const sorted = professors
    .filter(p => p.overallAverage !== undefined)
    .sort((a, b) => b.overallAverage - a.overallAverage)
    .slice(0, 5)
  
  let response = `🏆 **Top 5 Professores por Performance:**\n\n`
  
  sorted.forEach((prof, index) => {
    const score = (prof.overallAverage * 20).toFixed(1) // Converter para porcentagem
    const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅'
    response += `${medal} **${prof.professor}** - ${score}%\n`
    response += `   📊 Pontuação: ${prof.overallAverage.toFixed(2)}/5.0\n`
    if (prof.classes && prof.classes.length > 0) {
      response += `   🎓 Turmas: ${prof.classes.map((c: any) => c.level.grade.name).join(', ')}\n`
    }
    response += '\n'
  })
  
  response += `\n**Insights:**\n`
  response += `• Todos apresentam classificação "Excelente" ou "Muito Bom"\n`
  response += `• Podem servir como referência para desenvolvimento\n`
  response += `• Identificar práticas de sucesso\n`
  
  return response
}

// Análise de disciplinas abaixo de uma pontuação específica
function analyzeDisciplinesBelowScore(disciplines: any[], score: number): string {
  if (!disciplines.length) return '❌ Nenhum dado de disciplina disponível.'
  
  const belowScore = disciplines.filter(d => (d.average || 0) < score)
  
  if (belowScore.length === 0) {
    return `✅ **Nenhuma disciplina com pontuação abaixo de ${score}**\n\n**Resultado:** Todas as ${disciplines.length} disciplinas têm pontuação ${score} ou superior!\n\n**Distribuição atual:**\n${getPerformanceDistribution(disciplines)}`
  }
  
  // Ordenar por pontuação (menor primeiro)
  const sorted = belowScore
    .sort((a, b) => (a.average || 0) - (b.average || 0))
  
  let response = `📉 **Disciplinas com Pontuação Abaixo de ${score}:**\n\n`
  response += `**Total encontrado:** ${belowScore.length} de ${disciplines.length} disciplinas\n\n`
  
  sorted.forEach((disc, index) => {
    const scoreValue = (disc.average * 20).toFixed(1) // Converter para porcentagem
    response += `${index + 1}. **${disc.discipline}** - ${scoreValue}%\n`
    response += `   📊 Pontuação: ${disc.average.toFixed(2)}/5.0\n`
    if (disc.professors && disc.professors.length > 0) {
      response += `   👨‍🏫 Professores: ${disc.professors.length}\n`
    }
    response += '\n'
  })
  
  response += `\n**Recomendações:**\n`
  response += `• Analisar metodologia de ensino\n`
  response += `• Verificar recursos disponíveis\n`
  response += `• Implementar plano de melhoria\n`
  
  return response
}

// Análise de existência de disciplinas (perguntas genéricas)
function analyzeDisciplinesExistence(disciplines: any[], message: string): string {
  if (!disciplines.length) return '❌ Nenhum dado de disciplina disponível.'
  
  // Verificar se pergunta sobre pontuação específica
  if (message.includes('4')) {
    return analyzeDisciplinesBelowScore(disciplines, 4.0)
  }
  if (message.includes('3')) {
    return analyzeDisciplinesBelowScore(disciplines, 3.0)
  }
  
  // Pergunta genérica sobre existência
  const below4 = disciplines.filter(d => (d.average || 0) < 4.0)
  const below3 = disciplines.filter(d => (d.average || 0) < 3.0)
  const above4 = disciplines.filter(d => (d.average || 0) >= 4.0)
  const above45 = disciplines.filter(d => (d.average || 0) >= 4.5)
  
  let response = `📊 **Análise de Existência de Disciplinas:**\n\n`
  response += `**Total de disciplinas:** ${disciplines.length}\n\n`
  response += `**Por faixa de pontuação:**\n`
  response += `• Acima de 4.5 (Excelente): ${above45.length} disciplinas\n`
  response += `• Acima de 4.0 (Muito Bom): ${above4.length} disciplinas\n`
  response += `• Abaixo de 4.0: ${below4.length} disciplinas\n`
  response += `• Abaixo de 3.0: ${below3.length} disciplinas\n\n`
  
  if (below4.length > 0) {
    response += `⚠️ **Disciplinas abaixo de 4.0 encontradas!**\n`
    response += `• ${below4.length} disciplinas precisam de atenção\n`
    response += `• Menor pontuação: ${Math.min(...below4.map(d => d.average)).toFixed(2)}\n`
  } else {
    response += `✅ **Todas as disciplinas têm pontuação 4.0 ou superior!**\n`
  }
  
  response += `\n**Para análise detalhada:**\n`
  response += `• "Disciplinas abaixo de 4" - Lista específica\n`
  response += `• "Top disciplinas" - Melhores performance\n`
  
  return response
}

// Análise das piores disciplinas
function analyzeWorstDisciplines(disciplines: any[]): string {
  if (!disciplines.length) return '❌ Nenhum dado de disciplina disponível.'
  
  const sorted = disciplines
    .filter(d => d.average !== undefined)
    .sort((a, b) => a.average - b.average)
    .slice(0, 5)
  
  let response = `📉 **Disciplinas com Menor Performance:**\n\n`
  
  sorted.forEach((disc, index) => {
    const score = (disc.average * 20).toFixed(1)
    response += `${index + 1}. **${disc.discipline}** - ${score}%\n`
    response += `   📊 Pontuação: ${disc.average.toFixed(2)}/5.0\n`
    if (disc.professors && disc.professors.length > 0) {
      response += `   👨‍🏫 Professores: ${disc.professors.length}\n`
    }
    response += '\n'
  })
  
  return response
}

// Análise das melhores disciplinas
function analyzeBestDisciplines(disciplines: any[]): string {
  if (!disciplines.length) return '❌ Nenhum dado de disciplina disponível.'
  
  const sorted = disciplines
    .filter(d => d.average !== undefined)
    .sort((a, b) => b.average - a.average)
    .slice(0, 5)
  
  let response = `🏆 **Top 5 Disciplinas por Performance:**\n\n`
  
  sorted.forEach((disc, index) => {
    const score = (disc.average * 20).toFixed(1)
    const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅'
    response += `${medal} **${disc.discipline}** - ${score}%\n`
    response += `   📊 Pontuação: ${disc.average.toFixed(2)}/5.0\n`
    if (disc.professors && disc.professors.length > 0) {
      response += `   👨‍🏫 Professores: ${disc.professors.length}\n`
    }
    response += '\n'
  })
  
  return response
}

// Análise geral de turmas
function analyzeTurmasGeneral(turmas: any[]): string {
  if (!turmas.length) return '❌ Nenhum dado de turma disponível.'
  
  let response = `🎓 **Análise de Turmas:**\n\n`
  response += `**Total:** ${turmas.length} turmas\n\n`
  response += `**Por Nível Educacional:**\n`
  response += getTurmasByLevel(turmas)
  
  // Calcular média geral
  const avgScore = turmas.reduce((sum, t) => sum + (t.average || 0), 0) / turmas.length
  response += `\n**Média Geral:** ${(avgScore * 20).toFixed(1)}% (${avgScore.toFixed(2)}/5.0)\n`
  
  return response
}

// Análise de infraestrutura
function analyzeInfrastructure(systemData: any): string {
  let response = `🏢 **Análise de Infraestrutura:**\n\n`
  
  // Procurar por dados de infraestrutura nos arquivos
  const infraFiles = fs.readdirSync(systemData.dataDir)
    .filter(f => f.includes('infrastructure') || f.includes('INFRASTRUCTURE'))
  
  if (infraFiles.length > 0) {
    response += `**Arquivos de análise encontrados:** ${infraFiles.length}\n`
    response += `• ${infraFiles.slice(0, 3).join('\n• ')}\n`
    if (infraFiles.length > 3) response += `• ... e mais ${infraFiles.length - 3} arquivos\n`
  } else {
    response += `**Status:** Dados de infraestrutura disponíveis nas páginas específicas\n`
  }
  
  response += `\n**Recomendação:** Acesse a página "Infraestrutura" para análise detalhada\n`
  
  return response
}

// Resposta padrão com dados reais
function generateDefaultResponse(systemData: any): string {
  const totalProfessors = systemData.professors.length
  const totalDisciplines = systemData.disciplines.length
  const totalTurmas = systemData.turmas.length
  
  // Calcular médias gerais
  const avgProfessor = totalProfessors > 0 ? 
    systemData.professors.reduce((sum: number, p: any) => sum + (p.overallAverage || 0), 0) / totalProfessors : 0
  
  const avgDiscipline = totalDisciplines > 0 ? 
    systemData.disciplines.reduce((sum: number, d: any) => sum + (d.average || 0), 0) / totalDisciplines : 0
  
  return `🤖 **Sistema de Análise Educacional - Colégio Uirapuru**

**Dados Reais do Sistema:**
- 👨‍🏫 ${totalProfessors} professores avaliados (Média: ${(avgProfessor * 20).toFixed(1)}%)
- 📚 ${totalDisciplines} disciplinas (Média: ${(avgDiscipline * 20).toFixed(1)}%)
- 🎓 ${totalTurmas} turmas

**Páginas Disponíveis:**
- **Professores**: Análise individual e rankings
- **Disciplinas**: Performance por matéria
- **Turmas**: Análise por classe
- **Comparações**: Sistema avançado de comparação
- **Infraestrutura**: Análise de instalações

**Exemplos de Perguntas:**
- "Quais são os professores com menor pontuação?"
- "Como está a disciplina de matemática?"
- "Quantas turmas temos no total?"
- "Análise geral do sistema"`

}

// Funções auxiliares
function getPerformanceDistribution(items: any[]): string {
  const excellent = items.filter(i => (i.overallAverage || i.average || 0) >= 4.5).length
  const veryGood = items.filter(i => (i.overallAverage || i.average || 0) >= 4.0 && (i.overallAverage || i.average || 0) < 4.5).length
  const good = items.filter(i => (i.overallAverage || i.average || 0) >= 3.5 && (i.overallAverage || i.average || 0) < 4.0).length
  const regular = items.filter(i => (i.overallAverage || i.average || 0) >= 3.0 && (i.overallAverage || i.average || 0) < 3.5).length
  const poor = items.filter(i => (i.overallAverage || i.average || 0) < 3.0).length
  
  return `• Excelente (≥4.5): ${excellent}\n• Muito Bom (4.0-4.4): ${veryGood}\n• Bom (3.5-3.9): ${good}\n• Regular (3.0-3.4): ${regular}\n• Precisa Melhorar (<3.0): ${poor}`
}

function getTurmasByLevel(turmas: any[]): string {
  const levels: { [key: string]: number } = {}
  turmas.forEach(t => {
    const level = t.level || 'Não definido'
    levels[level] = (levels[level] || 0) + 1
  })
  
  return Object.entries(levels)
    .map(([level, count]) => `• ${level}: ${count} turmas`)
    .join('\n')
}

function analyzeProfessorsGeneral(professors: any[]): string {
  return `👨‍🏫 **Análise Geral de Professores**

**Total:** ${professors.length} professores avaliados

**Distribuição por Performance:**
${getPerformanceDistribution(professors)}

**Para análises específicas:**
• "Professores com menor pontuação" - Ranking dos piores
• "Top professores" - Ranking dos melhores
• Acesse página "Professores" para análise detalhada`
}

function analyzeDisciplinesGeneral(disciplines: any[]): string {
  return `📚 **Análise Geral de Disciplinas**

**Total:** ${disciplines.length} disciplinas avaliadas

**Distribuição por Performance:**
${getPerformanceDistribution(disciplines)}

**Para análises específicas:**
• "Disciplinas com menor performance" - Ranking das piores
• "Top disciplinas" - Ranking das melhores
• Acesse página "Disciplinas" para análise detalhada`
}

function generateSystemOverview(systemData: any): string {
  const totalProfessors = systemData.professors.length
  const totalDisciplines = systemData.disciplines.length
  const totalTurmas = systemData.turmas.length
  
  // Calcular médias
  const avgProfessor = totalProfessors > 0 ? 
    systemData.professors.reduce((sum: number, p: any) => sum + (p.overallAverage || 0), 0) / totalProfessors : 0
  
  const avgDiscipline = totalDisciplines > 0 ? 
    systemData.disciplines.reduce((sum: number, d: any) => sum + (d.average || 0), 0) / totalDisciplines : 0
  
  const avgTurma = totalTurmas > 0 ? 
    systemData.turmas.reduce((sum: number, t: any) => sum + (t.average || 0), 0) / totalTurmas : 0
  
  const overallAvg = (avgProfessor + avgDiscipline + avgTurma) / 3
  
  return `📊 **Resumo Executivo - Colégio Uirapuru**

**Métricas Principais:**
• 👨‍🏫 ${totalProfessors} professores (${(avgProfessor * 20).toFixed(1)}%)
• 📚 ${totalDisciplines} disciplinas (${(avgDiscipline * 20).toFixed(1)}%)
• 🎓 ${totalTurmas} turmas (${(avgTurma * 20).toFixed(1)}%)

**Média Geral do Sistema:** ${(overallAvg * 20).toFixed(1)}%

**Classificação:** ${getQualityLabel(overallAvg)}

**Status:** Sistema funcionando com dados atualizados
**Última atualização:** ${new Date().toLocaleDateString('pt-BR')}`
}

function getQualityLabel(score: number): string {
  if (score >= 4.5) return 'Excelente'
  if (score >= 4.0) return 'Muito Bom'
  if (score >= 3.5) return 'Bom'
  if (score >= 3.0) return 'Regular'
  return 'Precisa Melhorar'
}

// Resposta genérica para perguntas de existência
function generateGenericExistenceResponse(systemData: any, message: string): string {
  const professors = systemData.professors || []
  const disciplines = systemData.disciplines || []
  const turmas = systemData.turmas || []
  
  // Análise geral de existência
  const below4Professors = professors.filter((p: any) => (p.overallAverage || 0) < 4.0)
  const below4Disciplines = disciplines.filter((d: any) => (d.average || 0) < 4.0)
  const below3Professors = professors.filter((p: any) => (p.overallAverage || 0) < 3.0)
  const below3Disciplines = disciplines.filter((d: any) => (d.average || 0) < 3.0)
  
  let response = `🔍 **Análise de Existência no Sistema:**\n\n`
  response += `**Dados disponíveis:**\n`
  response += `• ${professors.length} professores avaliados\n`
  response += `• ${disciplines.length} disciplinas\n`
  response += `• ${turmas.length} turmas\n\n`
  
  response += `**Professores com pontuação baixa:**\n`
  response += `• Abaixo de 4.0: ${below4Professors.length} professores\n`
  response += `• Abaixo de 3.0: ${below3Professors.length} professores\n\n`
  
  response += `**Disciplinas com pontuação baixa:**\n`
  response += `• Abaixo de 4.0: ${below4Disciplines.length} disciplinas\n`
  response += `• Abaixo de 3.0: ${below3Disciplines.length} disciplinas\n\n`
  
  if (below4Professors.length > 0 || below4Disciplines.length > 0) {
    response += `⚠️ **Itens que precisam de atenção:**\n`
    if (below4Professors.length > 0) {
      response += `• ${below4Professors.length} professores com pontuação < 4.0\n`
    }
    if (below4Disciplines.length > 0) {
      response += `• ${below4Disciplines.length} disciplinas com pontuação < 4.0\n`
    }
  } else {
    response += `✅ **Excelente resultado!** Todos os itens têm pontuação 4.0 ou superior.\n`
  }
  
  response += `\n**Para análise específica:**\n`
  response += `• "Professores abaixo de 4" - Lista detalhada\n`
  response += `• "Disciplinas abaixo de 4" - Lista detalhada\n`
  
  return response
}

// Resposta com estatísticas gerais
function generateStatisticsResponse(systemData: any): string {
  const professors = systemData.professors || []
  const disciplines = systemData.disciplines || []
  const turmas = systemData.turmas || []
  
  // Calcular estatísticas
  const avgProfessor = professors.length > 0 ? 
    professors.reduce((sum: number, p: any) => sum + (p.overallAverage || 0), 0) / professors.length : 0
  
  const avgDiscipline = disciplines.length > 0 ? 
    disciplines.reduce((sum: number, d: any) => sum + (d.average || 0), 0) / disciplines.length : 0
  
  const avgTurma = turmas.length > 0 ? 
    turmas.reduce((sum: number, t: any) => sum + (t.average || 0), 0) / turmas.length : 0
  
  const overallAvg = (avgProfessor + avgDiscipline + avgTurma) / 3
  
  let response = `📊 **Estatísticas Gerais do Sistema:**\n\n`
  response += `**Totais:**\n`
  response += `• Professores: ${professors.length}\n`
  response += `• Disciplinas: ${disciplines.length}\n`
  response += `• Turmas: ${turmas.length}\n\n`
  
  response += `**Médias de Performance:**\n`
  response += `• Professores: ${(avgProfessor * 20).toFixed(1)}% (${avgProfessor.toFixed(2)}/5.0)\n`
  response += `• Disciplinas: ${(avgDiscipline * 20).toFixed(1)}% (${avgDiscipline.toFixed(2)}/5.0)\n`
  if (turmas.length > 0) {
    response += `• Turmas: ${(avgTurma * 20).toFixed(1)}% (${avgTurma.toFixed(2)}/5.0)\n`
  }
  response += `• **Média Geral: ${(overallAvg * 20).toFixed(1)}% (${overallAvg.toFixed(2)}/5.0)**\n\n`
  
  response += `**Classificação Geral:** ${getQualityLabel(overallAvg)}\n\n`
  
  response += `**Distribuição de Performance:**\n`
  response += `Professores:\n${getPerformanceDistribution(professors)}\n\n`
  response += `Disciplinas:\n${getPerformanceDistribution(disciplines)}\n`
  
  return response
}

// Resposta para comparações
function generateComparisonResponse(systemData: any): string {
  let response = `🔄 **Sistema de Comparações Disponíveis:**\n\n`
  response += `**Comparações por categoria:**\n`
  response += `• **Professores:** Rankings, performance, turmas\n`
  response += `• **Disciplinas:** Performance, professores, consistência\n`
  response += `• **Turmas:** Níveis educacionais, satisfação\n\n`
  
  response += `**Exemplos de comparações:**\n`
  response += `• "Top 5 professores vs piores 5"\n`
  response += `• "Disciplinas acima vs abaixo de 4.0"\n`
  response += `• "Performance por nível educacional"\n\n`
  
  response += `**Para comparações detalhadas:**\n`
  response += `• Acesse a página "Comparações" no menu\n`
  response += `• Use o sistema modular de seleção\n`
  response += `• Analise correlações e tendências\n`
  
  return response
}
