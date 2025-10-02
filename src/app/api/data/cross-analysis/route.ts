import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function GET() {
  try {
    // Buscar arquivo de análise cruzada mais recente
    const dataDir = path.join(process.cwd(), '01_data')
    const files = fs.readdirSync(dataDir)
      .filter(f => f.startsWith('CROSS_ANALYSIS_DATA_') && f.endsWith('.json'))
      .sort()
      .reverse()

    if (files.length === 0) {
      return NextResponse.json({ error: 'Arquivo de análise cruzada não encontrado' }, { status: 404 })
    }

    const latestFile = files[0]
    const filePath = path.join(dataDir, latestFile)
    
    console.log(`📁 Carregando arquivo: ${latestFile}`)
    
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'))
    
    // Processar dados para o sistema de comparações
    const processedData = {
      professors: [],
      disciplines: [],
      turmas: [],
      metadata: {
        totalProfessors: data.professors?.all?.length || 0,
        totalDisciplines: data.disciplines?.all?.length || 0,
        professorsMultipleClasses: data.professors?.multipleClasses?.length || 0,
        professorsMultipleDisciplines: data.professors?.multipleDisciplines?.length || 0,
        disciplinesMultipleClasses: data.disciplines?.multipleClasses?.length || 0,
        generatedAt: data.metadata?.generatedAt || new Date().toISOString()
      }
    }

    // Processar professores
    if (data.professors?.all) {
      processedData.professors = data.professors.all.map((prof: any) => ({
        id: prof.professorId,
        name: prof.professor,
        type: 'professor',
        average: prof.overallAverage,
        totalClasses: prof.totalClasses,
        variation: prof.variation,
        quality: getQualityLabel(prof.overallAverage),
        classes: prof.classes || []
      }))
    }

    // Processar disciplinas
    if (data.disciplines?.all) {
      processedData.disciplines = data.disciplines.all.map((disc: any) => ({
        id: disc.disciplineId,
        name: disc.discipline,
        type: 'disciplina',
        average: disc.overallAverage,
        totalClasses: disc.totalClasses,
        variation: disc.variation,
        quality: getQualityLabel(disc.overallAverage),
        classes: disc.classes || []
      }))
    }

    // Processar turmas a partir dos dados dos professores
    const turmaMap = new Map()
    
    if (data.professors?.all) {
      data.professors.all.forEach((professor: any) => {
        professor.classes?.forEach((classData: any) => {
          const turmaId = `${classData.level.id}_${classData.level.grade.number}`
          
          if (!turmaMap.has(turmaId)) {
            turmaMap.set(turmaId, {
              id: turmaId,
              name: classData.level.fullDescription,
              type: 'turma',
              level: classData.level.name,
              grade: classData.level.grade.name,
              average: classData.average,
              totalQuestions: classData.questions,
              totalResponses: classData.responses,
              professors: new Set([professor.professor]),
              quality: getQualityLabel(classData.average)
            })
          } else {
            const existingTurma = turmaMap.get(turmaId)
            existingTurma.professors.add(professor.professor)
            // Recalculate average for this turma
            existingTurma.average = (existingTurma.average + classData.average) / 2
            existingTurma.totalQuestions += classData.questions
            existingTurma.totalResponses += classData.responses
          }
        })
      })
    }

    processedData.turmas = Array.from(turmaMap.values()).map(turma => ({
      ...turma,
      professors: Array.from(turma.professors),
      totalProfessors: turma.professors.size
    }))

    console.log(`📊 Dados processados: { professors: ${processedData.professors.length}, disciplines: ${processedData.disciplines.length}, turmas: ${processedData.turmas.length} }`)

    return NextResponse.json(processedData)

  } catch (error) {
    console.error('Erro ao carregar dados de análise cruzada:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

function getQualityLabel(average: number): string {
  if (average >= 4.5) return 'Excelente'
  if (average >= 4.0) return 'Muito Bom'
  if (average >= 3.5) return 'Bom'
  if (average >= 3.0) return 'Regular'
  return 'Crítico'
}
