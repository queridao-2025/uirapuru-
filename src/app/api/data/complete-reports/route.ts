import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

// Cache simples para evitar ler arquivo repetidamente
let cachedData: any = null
let lastModified: number = 0

export async function GET() {
  try {
    const dataDir = path.join(process.cwd(), '01_data')

    // Verificar se diretório existe
    if (!fs.existsSync(dataDir)) {
      return NextResponse.json({
        error: 'Diretório de dados não encontrado'
      }, { status: 404 })
    }

    const files = fs.readdirSync(dataDir)
    const reportFiles = files
      .filter(file => file.startsWith('complete_reports_') && file.endsWith('.json'))
      .sort()
      .reverse()

    if (reportFiles.length === 0) {
      return NextResponse.json({
        error: 'Nenhum arquivo de relatórios encontrado'
      }, { status: 404 })
    }

    const latestFile = reportFiles[0]
    const filePath = path.join(dataDir, latestFile)
    
    console.log(`📁 Carregando arquivo: ${latestFile}`)
    
    // Ler arquivo sempre (sem cache para garantir dados atualizados)
    const fileContent = fs.readFileSync(filePath, 'utf-8')
    const data = JSON.parse(fileContent)
    
    // Log para debug
    console.log(`📊 Dados carregados:`, {
      professors: Object.keys(data.byProfessor || {}).length,
      disciplines: Object.keys(data.byDiscipline || {}).length,
      forms: Object.keys(data.byForm || {}).length,
      hasStrategic: !!data.strategic
    })

    // Headers para evitar cache
    const response = NextResponse.json(data)
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate')
    response.headers.set('Pragma', 'no-cache')
    response.headers.set('Expires', '0')
    
    return response
  } catch (error) {
    console.error('Erro ao carregar dados:', error)
    return NextResponse.json({
      error: 'Erro interno do servidor'
    }, { status: 500 })
  }
}
