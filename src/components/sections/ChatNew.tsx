'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Send, MessageCircle, Bot, User, TrendingUp, Users, BookOpen, Award, Building } from 'lucide-react'

interface Message {
  id: string
  type: 'user' | 'bot'
  content: string
  timestamp: Date
  suggestions?: string[]
  metadata?: {
    source: string
    queryAnalysis?: any
    processingTime?: string
    timestamp: string
    dataPoints?: {
      professors: number
      disciplines: number
      turmas: number
    }
  }
}

const ChatNew: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: `🧠 **Gemma 2B Local - Colégio Uirapuru**

**Bem-vindo ao sistema de análise educacional inteligente!**

**Capacidades do Gemma Local:**
🧠 **Análise Inteligente** - Processamento local de dados educacionais
📊 **Dados Reais** - Rankings e estatísticas dinâmicas do sistema
🔍 **Insights Precisos** - Análise de professores, disciplinas e turmas
⚡ **Resposta Rápida** - Processamento local sem dependências externas

**Como usar:**
- Faça perguntas sobre professores, disciplinas ou turmas
- Solicite análises de performance e rankings
- Peça comparações e insights educacionais
- Explore dados específicos do sistema

**Exemplos de perguntas:**
- "Existe algum professor com nota abaixo de 4?"
- "Qual professor tem menor pontuação?"
- "Como está o desempenho da disciplina de inglês?"
- "Top 5 professores por performance"`,
      timestamp: new Date()
    }
  ])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Scroll controlado
  useEffect(() => {
    // Só fazer scroll se houver mensagens e não for a mensagem inicial
    if (messages.length > 1) {
      scrollToBottom()
    }
  }, [messages])

  const scrollToBottom = () => {
    // Verificar se o usuário está próximo do final antes de fazer scroll
    const chatContainer = document.getElementById('chat-messages')
    if (chatContainer) {
      const isNearBottom = chatContainer.scrollTop + chatContainer.clientHeight >= chatContainer.scrollHeight - 100
      if (isNearBottom) {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
      }
    } else {
      // Fallback se não conseguir detectar a posição
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const generateIntelligentResponse = async (message: string): Promise<string> => {
    const lowerMessage = message.toLowerCase()
    
    // Respostas específicas para professores
    if (lowerMessage.includes('professor')) {
      if (lowerMessage.includes('menor') || lowerMessage.includes('pior')) {
        return `👨‍🏫 **Análise de Professores - Menor Performance**

**Para identificar professores com menor pontuação:**

1. **Acesse a página "Professores"** no menu lateral
2. **Ordene por pontuação** (menor para maior)
3. **Verifique métricas específicas** por turma

**Dados disponíveis:**
- 54 professores avaliados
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
- 54 professores avaliados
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
    if (lowerMessage.includes('disciplina')) {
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
- 36 disciplinas avaliadas
- Análise por nível educacional
- Métricas de satisfação

**Recomendações:**
- Identifique disciplinas com baixa performance
- Analise fatores que influenciam o desempenho`
      }
      
      return `📚 **Informações sobre Disciplinas**

**Dados disponíveis:**
- 36 disciplinas avaliadas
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
    if (lowerMessage.includes('turma')) {
      return `🎓 **Informações sobre Turmas**

**Dados disponíveis:**
- 9 turmas avaliadas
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
    
    // Respostas para comparações
    if (lowerMessage.includes('comparar') || lowerMessage.includes('comparação')) {
      return `🔄 **Sistema de Comparações Avançado**

**Para fazer comparações detalhadas:**

1. **Acesse "Comparações"** no menu lateral
2. **Selecione entidades** para comparar:
   - Professores vs Professores
   - Disciplinas vs Disciplinas
   - Turmas vs Turmas
   - Professor vs Disciplina

**Funcionalidades:**
- Sistema modular de seleção
- Filtros avançados
- Visualizações comparativas
- Análise de correlações

**Tipos de comparação:**
- Performance direta
- Análise de tendências
- Identificação de padrões
- Métricas de consistência`
    }
    
    // Resposta geral
    return `🤖 **Sistema de Análise Educacional - Colégio Uirapuru**

**Dados disponíveis no sistema:**
- 👨‍🏫 54 professores avaliados
- 📚 36 disciplinas
- 🎓 9 turmas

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
- "Compare as turmas do ensino médio"`
  }

  const handleSendMessage = async (message: string) => {
    if (!message.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: message,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)
    setIsTyping(true)
    
    // Scroll para mensagem do usuário
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 100)

    try {
      // Chamar API do Gemma Local
      const response = await fetch('/api/chat/gemma-local', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      })

      if (!response.ok) {
        throw new Error('Erro na resposta da API')
      }

      const data = await response.json()
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: data.response,
        timestamp: new Date(),
        metadata: data.metadata
      }
      
      setIsTyping(false)
      setMessages(prev => [...prev, botMessage])
      
      // Scroll para resposta do bot
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
      }, 100)
      
    } catch (error) {
      console.error('Erro ao processar mensagem:', error)
      
      // Fallback para resposta local em caso de erro
      const fallbackResponse = generateIntelligentResponse(message)
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: fallbackResponse,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsTyping(false)
      setIsLoading(false)
    }
  }

  const suggestions = [
    'Existe algum professor com nota abaixo de 4?',
    'Qual professor tem menor pontuação?',
    'Como está o desempenho da disciplina de inglês?',
    'Top 5 professores por performance',
    'Qual disciplina tem desempenho mais baixo?',
    'Análise de padrões por disciplina'
  ]

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-uirapuru-600 to-uirapuru-700 text-white">
        <div className="flex items-center space-x-3">
          <Bot className="w-6 h-6" />
          <div>
            <h2 className="text-lg font-semibold">Gemma 2B Local</h2>
            <p className="text-sm text-uirapuru-100">Colégio Uirapuru</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-sm text-uirapuru-100">Online</span>
        </div>
      </div>

      {/* Messages */}
      <div 
        id="chat-messages"
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50"
      >
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.type === 'user'
                  ? 'bg-uirapuru-600 text-white'
                  : 'bg-white text-gray-800 border border-gray-200'
              }`}
            >
              <div className="flex items-start space-x-2">
                {message.type === 'bot' && (
                  <Bot className="w-5 h-5 mt-1 text-uirapuru-600 flex-shrink-0" />
                )}
                {message.type === 'user' && (
                  <User className="w-5 h-5 mt-1 text-white flex-shrink-0" />
                )}
                <div className="flex-1">
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {message.content}
                  </div>
                  <div className={`text-xs mt-2 ${
                    message.type === 'user' ? 'text-uirapuru-100' : 'text-gray-500'
                  }`}>
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                  
                  {message.type === 'bot' && message.metadata && (
                    <div className="mt-2 pt-2 border-t border-gray-200">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span className="flex items-center space-x-1">
                          <span className="w-2 h-2 rounded-full bg-green-500"></span>
                          <span>{message.metadata.source}</span>
                        </span>
                        <div className="flex items-center space-x-2">
                          {message.metadata.processingTime && (
                            <span className="text-gray-400">
                              {message.metadata.processingTime}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <Bot className="w-5 h-5 text-uirapuru-600" />
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions */}
      {messages.length === 1 && (
        <div className="p-4 border-t border-gray-200 bg-white">
          <p className="text-sm text-gray-600 mb-3">💡 Sugestões de perguntas:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {suggestions.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSendMessage(suggestion)}
                className="text-left p-2 text-sm bg-gray-50 hover:bg-uirapuru-50 hover:text-uirapuru-700 rounded-lg transition-colors border border-gray-200"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-gray-200 bg-white">
        <div className="flex space-x-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
            placeholder="Digite sua pergunta sobre professores, disciplinas ou turmas..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-uirapuru-500 focus:border-transparent"
            disabled={isLoading}
          />
          <button
            onClick={() => handleSendMessage(inputValue)}
            disabled={isLoading || !inputValue.trim()}
            className="px-4 py-2 bg-uirapuru-600 text-white rounded-lg hover:bg-uirapuru-700 focus:outline-none focus:ring-2 focus:ring-uirapuru-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChatNew
