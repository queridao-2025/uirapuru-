'use client'

import { useState, useEffect } from 'react'
import { dataService } from '@/lib/dataService'

export default function TestPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const result = await dataService.loadData()
        setData(result)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro desconhecido')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  if (loading) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-4">Teste de Dados</h1>
        <p>Carregando dados...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-4">Erro</h1>
        <p className="text-red-600">{error}</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-4">Sem Dados</h1>
        <p>Nenhum dado foi carregado.</p>
      </div>
    )
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Teste de Dados - Uirapuru Analytics</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-bold text-lg mb-2">Professores</h3>
          <p className="text-3xl font-bold text-uirapuru-800">
            {Object.keys(data.byProfessor || {}).length}
          </p>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-bold text-lg mb-2">Disciplinas</h3>
          <p className="text-3xl font-bold text-uirapuru-800">
            {Object.keys(data.byDiscipline || {}).length}
          </p>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-bold text-lg mb-2">Turmas</h3>
          <p className="text-3xl font-bold text-uirapuru-800">
            {Object.keys(data.byForm || {}).length}
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="font-bold text-lg mb-4">Dados Institucionais</h3>
        {data.institutional ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600">Total Professores</p>
              <p className="text-xl font-bold">{data.institutional.totalProfessors}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Disciplinas</p>
              <p className="text-xl font-bold">{data.institutional.totalDisciplines}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Média Institucional</p>
              <p className="text-xl font-bold">{data.institutional.institutionalAverage?.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Satisfação</p>
              <p className="text-xl font-bold">{data.institutional.institutionalSatisfaction?.toFixed(1)}%</p>
            </div>
          </div>
        ) : (
          <p className="text-gray-500">Dados institucionais não disponíveis</p>
        )}
      </div>

      <div className="mt-8">
        <h3 className="font-bold text-lg mb-4">Top Professores</h3>
        {data.institutional?.topProfessors ? (
          <div className="space-y-2">
            {data.institutional.topProfessors.slice(0, 5).map((prof: any, index: number) => (
              <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span>{prof.name}</span>
                <span className="font-bold">{prof.averageScore.toFixed(2)}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">Top professores não disponíveis</p>
        )}
      </div>
    </div>
  )
}
