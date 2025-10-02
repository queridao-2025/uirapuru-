'use client'

import { motion } from 'framer-motion'
import { LucideIcon } from 'lucide-react'

interface StatsCardProps {
  title: string
  value: string | number
  icon: React.ReactNode
  color?: 'blue' | 'green' | 'purple' | 'uirapuru' | 'yellow' | 'red'
  change?: string
  changeType?: 'positive' | 'negative' | 'neutral'
  trend?: 'up' | 'down' | 'neutral'
}

const colorClasses = {
  blue: {
    bg: 'bg-blue-50',
    icon: 'text-blue-600',
    border: 'border-blue-200'
  },
  green: {
    bg: 'bg-green-50',
    icon: 'text-green-600',
    border: 'border-green-200'
  },
  purple: {
    bg: 'bg-purple-50',
    icon: 'text-purple-600',
    border: 'border-purple-200'
  },
  uirapuru: {
    bg: 'bg-uirapuru-50',
    icon: 'text-uirapuru-600',
    border: 'border-uirapuru-200'
  },
  yellow: {
    bg: 'bg-yellow-50',
    icon: 'text-yellow-600',
    border: 'border-yellow-200'
  },
  red: {
    bg: 'bg-red-50',
    icon: 'text-red-600',
    border: 'border-red-200'
  }
}

export default function StatsCard({ 
  title, 
  value, 
  icon, 
  color = 'uirapuru', 
  change, 
  changeType = 'neutral',
  trend = 'neutral' 
}: StatsCardProps) {
  const colors = colorClasses[color]
  
  const changeColorClass = changeType === 'positive' 
    ? 'text-green-600' 
    : changeType === 'negative' 
    ? 'text-red-600' 
    : 'text-gray-500'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className={`bg-white p-6 rounded-lg shadow border-l-4 ${colors.border}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">
            {title}
          </p>
          <p className="text-2xl font-bold text-gray-900 mb-2">
            {value}
          </p>
          {change && (
            <p className={`text-xs ${changeColorClass}`}>
              {change}
            </p>
          )}
        </div>
        
        <div className={`p-3 rounded-lg ${colors.bg}`}>
          <div className={`w-6 h-6 ${colors.icon}`}>
            {icon}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
