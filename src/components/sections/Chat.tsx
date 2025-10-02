'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Send, 
  Bot, 
  User, 
  RefreshCw,
  Download,
  Trash2,
  MessageCircle,
  TrendingUp,
  Users,
  BookOpen,
  Award
} from 'lucide-react'

interface Message {
  id: string
  type: 'user' | 'bot'
  content: string
  timestamp: Date
  suggestions?: string[]
  metadata?: {
    source: string
    queryAnalysis: {
      complexity: 'simple' | 'complex' | 'statistical'
      type: 'data_lookup' | 'analysis' | 'insights' | 'recommendations'
      needsExternalData: boolean
      confidence: number
    }
    timestamp: string
    dataPoints: {
      professors: number
      disciplines: number
      turmas: number
    }
  }
}

interface ChatSuggestion {
  id: string
  category: string
  icon: any
  questions: string[]
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const suggestions: ChatSuggestion[] = [
    {
      id: 'professores',
      category: 'Professores',
      icon: Users,
      questions: [
        'Qual professor tem menor pontuação?',
        'Qual professor tem maior pontuação?',
        'Quais professores dão aula em múltiplas turmas?',
        'Como está o desempenho do professor João Silva?'
      ]
    },
    {
      id: 'disciplinas',
      category: 'Disciplinas',
      icon: BookOpen,
      questions: [
        'Qual disciplina tem menor desempenho?',
        'Qual disciplina tem melhor desempenho?',
        'Como está a disciplina de Matemática?',
        'Como está a disciplina de Inglês no terceiro ano?'
      ]
    },
    {
      id: 'infraestrutura',
      category: 'Infraestrutura',
      icon: Award,
      questions: [
        'Por que a biblioteca está mal avaliada?',
        'Quais são as áreas críticas de infraestrutura?',
        'Como está a infraestrutura geral?'
      ]
    },
    {
      id: 'geral',
      category: 'Geral',
      icon: TrendingUp,
      questions: [
        'Me dê um resumo geral do sistema',
        'Quantos professores temos no total?',
        'Quantas disciplinas são avaliadas?',
        'Qual é a média geral de satisfação?'
      ]
    },
    {
      id: 'professores',
      category: 'Professores',
      icon: Users,
      questions: [
        'Quais são os top 5 professores?',
        'Quem tem a melhor didática?',
        'Qual professor precisa de mais atenção?'
      ]
    },
    {
      id: 'disciplinas',
      category: 'Disciplinas',
      icon: BookOpen,
      questions: [
        'Como está o desempenho em Matemática?',
        'Qual disciplina tem maior variação?',
        'Quais disciplinas são excelentes?'
      ]
    },
    {
      id: 'analytics',
      category: 'Analytics',
      icon: Award,
      questions: [
        'Mostre os insights mais importantes',
        'Quais são as principais recomendações?',
        'Como está nossa satisfação geral?'
      ]
    }
  ]

         useEffect(() => {
           // Mensagem de boas-vindas
           setMessages([{
             id: '1',
             type: 'bot',
             content: `🤖 **Olá! Sou o assistente híbrido inteligente do Colégio Uirapuru!**

         Combino o poder do **Gemma Local** (privacidade total) com **Google ADK** (análises avançadas) para oferecer:

         👨‍🏫 **Professores:** Rankings, performance, múltiplas turmas
         📚 **Disciplinas:** Desempenho, comparações, análises específicas  
         🏫 **Turmas:** Análise por nível educacional
         🏗️ **Infraestrutura:** Áreas críticas, melhorias necessárias
         📊 **Analytics:** Insights, recomendações, tendências

         **🔄 Sistema Inteligente:**
         • Consultas simples → **Gemma Local** (rápido e privado)
         • Análises complexas → **Google ADK** (estatísticas avançadas)

         **Exemplos de perguntas:**
         • "Qual professor tem menor pontuação?" (Gemma Local)
         • "Análise de correlação entre disciplina e performance" (Google ADK)

         Como posso ajudar você hoje?`,
             timestamp: new Date(),
             suggestions: ['Qual professor tem menor pontuação?', 'Análise de tendências de performance', 'Me dê um resumo geral do sistema']
           }])
         }, [])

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

          // Enviar para API híbrida inteligente
          try {
            const response = await fetch('/api/chat/test', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ message }),
            })

            if (response.ok) {
              const data = await response.json()
              const botMessage: Message = {
                id: (Date.now() + 1).toString(),
                type: 'bot',
                content: data.response,
                timestamp: new Date(),
                suggestions: getSuggestions(message),
                metadata: data.metadata
              }

              setIsTyping(false)
              setMessages(prev => [...prev, botMessage])
              // Forçar scroll para nova mensagem do bot
              setTimeout(() => {
                messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
              }, 100)
            } else {
              throw new Error('Erro na API')
            }
          } catch (error) {
            console.error('Erro ao enviar mensagem:', error)
            const errorMessage: Message = {
              id: (Date.now() + 1).toString(),
              type: 'bot',
              content: 'Desculpe, ocorreu um erro ao processar sua pergunta. Tente novamente.',
              timestamp: new Date()
            }
            setMessages(prev => [...prev, errorMessage])
          } finally {
            setIsTyping(false)
            setIsLoading(false)
          }
  }

  const generateBotResponse = (input: string): string => {
    const lowerInput = input.toLowerCase()
    
    if (lowerInput.includes('média') || lowerInput.includes('geral')) {
      return `A média institucional do Colégio Uirapuru é **4.46**, com 89.2% de satisfação. Este é um excelente resultado que demonstra a qualidade do nosso ensino!\n\n📊 **Detalhes:**\n• 58 professores avaliados\n• 36 disciplinas ativas\n• 9 turmas analisadas\n• Classificação: Muito Bom`
    }
    
    if (lowerInput.includes('top') && lowerInput.includes('professor')) {
      return `Aqui estão os **top 5 professores** por performance:\n\n🏆 **Ranking:**\n1. **Rafael Corrêa Vallin Marques** - 4.51\n2. **Adriana Stefani Pacheco** - 4.46\n3. **Ana Carolina Alecrim Benzoni** - 4.37\n4. **Carlos Eduardo Santos** - 4.32\n5. **Maria Fernanda Silva** - 4.28\n\nTodos apresentam classificação "Excelente" ou "Muito Bom"!`
    }
    
    if (lowerInput.includes('disciplina') && (lowerInput.includes('melhor') || lowerInput.includes('top'))) {
      return `As **top 5 disciplinas** por desempenho são:\n\n📚 **Ranking:**\n1. **Música** - 4.51 (Excelente)\n2. **Filosofia na História** - 4.42 (Excelente)\n3. **Língua e Produção** - 4.39 (Muito Bom)\n4. **Matemática** - 4.35 (Muito Bom)\n5. **Física** - 4.31 (Muito Bom)\n\nA disciplina de Música se destaca com performance excepcional!`
    }
    
    if (lowerInput.includes('satisfação')) {
      return `Nossa **satisfação geral** está em **89.2%**, um resultado excepcional! 🎉\n\n📈 **Breakdown por categoria:**\n• Domínio do Conteúdo: 89.6%\n• Relacionamento com Alunos: 88.4%\n• Didática: 87.6%\n• Material Didático: 87.0%\n\nEste resultado supera significativamente os benchmarks educacionais!`
    }
    
    if (lowerInput.includes('insight') || lowerInput.includes('recomendação')) {
      return `Aqui estão os **insights mais importantes**:\n\n💡 **Principais descobertas:**\n• **Excelência em Música** - Melhor disciplina (4.51)\n• **Performance consistente** - 86.2% dos professores são "Muito Bom+"\n• **Variação em Matemática** - Necessita padronização metodológica\n• **Satisfação elevada** - 89.2% supera benchmarks\n\n🎯 **Recomendações prioritárias:**\n• Workshop de alinhamento em Matemática\n• Compartilhar práticas de Música\n• Manter programas de desenvolvimento`
    }
    
    return `Entendi sua pergunta sobre "${input}". Baseado nos dados atuais do Colégio Uirapuru:\n\n📊 **Informações gerais:**\n• Sistema com 2242 perguntas analisadas\n• 58 professores mapeados\n• 36 disciplinas catalogadas\n• Média institucional: 4.46\n• Satisfação: 89.2%\n\nPosso ajudar com análises mais específicas. Que tipo de informação você gostaria de ver?`
  }

  const getSuggestions = (input: string): string[] => {
    const lowerInput = input.toLowerCase()
    
    if (lowerInput.includes('professor')) {
      return ['Mostre ranking completo', 'Quem tem melhor didática?', 'Análise por disciplina']
    }
    
    if (lowerInput.includes('disciplina')) {
      return ['Compare com outras disciplinas', 'Mostre variações', 'Análise de professores']
    }
    
    return ['Qual é a média geral?', 'Mostre insights importantes', 'Como está nossa qualidade?']
  }

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion)
    handleSendMessage(suggestion)
  }

  const handleClearChat = () => {
    setMessages([{
      id: '1',
      type: 'bot',
      content: 'Chat limpo! Como posso ajudar você agora?',
      timestamp: new Date(),
      suggestions: ['Qual é a média institucional?', 'Mostre os top 5 professores', 'Como está nossa satisfação?']
    }])
  }

  const handleExportChat = () => {
    const chatData = {
      timestamp: new Date().toISOString(),
      messages: messages.map(msg => ({
        type: msg.type,
        content: msg.content,
        timestamp: msg.timestamp.toISOString()
      }))
    }
    
    const blob = new Blob([JSON.stringify(chatData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `chat-uirapuru-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-uirapuru-800 mb-2">
              Chat Analytics
            </h1>
            <p className="text-uirapuru-600">
              Consultas inteligentes sobre dados educacionais
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <button 
              onClick={handleClearChat}
              className="btn-secondary flex items-center space-x-2"
            >
              <Trash2 className="w-4 h-4" />
              <span>Limpar</span>
            </button>
            
            <button 
              onClick={handleExportChat}
              className="btn-primary flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Exportar</span>
            </button>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Chat Interface */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="lg:col-span-3"
        >
          <div className="card h-[600px] flex flex-col">
            {/* Messages */}
            <div id="chat-messages" className="flex-1 overflow-y-auto p-4 space-y-4">
              <AnimatePresence>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex items-start space-x-3 max-w-[80%] ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${message.type === 'user' ? 'bg-uirapuru-600' : 'bg-uirapuru-100'}`}>
                        {message.type === 'user' ? (
                          <User className="w-4 h-4 text-white" />
                        ) : (
                          <Bot className="w-4 h-4 text-uirapuru-800" />
                        )}
                      </div>
                      
                      <div className={`rounded-lg p-3 ${message.type === 'user' ? 'bg-uirapuru-600 text-white' : 'bg-gray-100 text-gray-900'}`}>
                        <p className="whitespace-pre-wrap">{message.content}</p>
                        
                        {/* Metadata para mensagens do bot */}
                        {message.type === 'bot' && message.metadata && (
                          <div className="mt-2 pt-2 border-t border-gray-200">
                            <div className="flex items-center justify-between text-xs text-gray-500">
                              <span className="flex items-center space-x-1">
                                <span className={`w-2 h-2 rounded-full ${
                                  message.metadata.source.includes('Gemma') ? 'bg-green-500' : 'bg-blue-500'
                                }`}></span>
                                <span>{message.metadata.source}</span>
                              </span>
                              <span className="capitalize">
                                {message.metadata.queryAnalysis.complexity === 'simple' ? 'Simples' : 'Complexa'}
                              </span>
                            </div>
                          </div>
                        )}
                        
                        <p className={`text-xs mt-2 ${message.type === 'user' ? 'text-uirapuru-100' : 'text-gray-500'}`}>
                          {message.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {/* Typing Indicator */}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-full bg-uirapuru-100 flex items-center justify-center">
                      <Bot className="w-4 h-4 text-uirapuru-800" />
                    </div>
                    <div className="bg-gray-100 rounded-lg p-3">
                      <div className="flex space-x-1">
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            className="w-2 h-2 bg-gray-400 rounded-full"
                            animate={{
                              scale: [1, 1.2, 1],
                              opacity: [0.5, 1, 0.5],
                            }}
                            transition={{
                              duration: 1.5,
                              repeat: Infinity,
                              delay: i * 0.2,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            {messages.length > 0 && messages[messages.length - 1].suggestions && (
              <div className="border-t border-gray-200 p-4">
                <p className="text-sm text-gray-600 mb-2">Sugestões:</p>
                <div className="flex flex-wrap gap-2">
                  {messages[messages.length - 1].suggestions?.map((suggestion, i) => (
                    <button
                      key={i}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="text-xs bg-uirapuru-100 hover:bg-uirapuru-200 text-uirapuru-800 px-3 py-1 rounded-full transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="border-t border-gray-200 p-4">
              <div className="flex space-x-3">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
                  placeholder="Digite sua pergunta sobre os dados..."
                  className="flex-1 input"
                  disabled={isLoading}
                />
                <button
                  onClick={() => handleSendMessage(inputValue)}
                  disabled={isLoading || !inputValue.trim()}
                  className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Suggestions Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-4"
        >
          <div className="card">
            <h3 className="text-lg font-semibold text-uirapuru-800 mb-4">
              Sugestões de Perguntas
            </h3>
            
            <div className="space-y-4">
              {suggestions.map((suggestion) => {
                const Icon = suggestion.icon
                return (
                  <div key={suggestion.id}>
                    <div className="flex items-center space-x-2 mb-2">
                      <Icon className="w-4 h-4 text-uirapuru-600" />
                      <h4 className="text-sm font-medium text-gray-700">
                        {suggestion.category}
                      </h4>
                    </div>
                    <div className="space-y-2">
                      {suggestion.questions.map((question, i) => (
                        <button
                          key={i}
                          onClick={() => handleSuggestionClick(question)}
                          className="block w-full text-left text-xs text-gray-600 hover:text-uirapuru-800 hover:bg-uirapuru-50 p-2 rounded transition-colors"
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Stats */}
          <div className="card">
            <h3 className="text-lg font-semibold text-uirapuru-800 mb-4">
              Estatísticas do Chat
            </h3>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Mensagens</span>
                <span className="text-sm font-medium">{messages.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Perguntas</span>
                <span className="text-sm font-medium">
                  {messages.filter(m => m.type === 'user').length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Respostas</span>
                <span className="text-sm font-medium">
                  {messages.filter(m => m.type === 'bot').length}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
