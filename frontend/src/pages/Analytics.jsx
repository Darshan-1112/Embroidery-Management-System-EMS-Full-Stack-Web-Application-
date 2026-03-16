import { useState, useEffect } from 'react'
import { dashboard, machines as machinesApi, orders, inventory } from '../api/client'

export default function Analytics() {
  const [stats, setStats] = useState(null)
  const [machinePerformance, setMachinePerformance] = useState([])
  const [orderPipeline, setOrderPipeline] = useState({})
  const [threadStock, setThreadStock] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAnalytics()
  }, [])

  const loadAnalytics = async () => {
    try {
      setLoading(true)
      const [statsRes, machinesRes, ordersRes, threadsRes] = await Promise.all([
        dashboard.getStats(),
        machinesApi.getAll(),
        orders.getAll(),
        inventory.getAll()
      ])

      setStats(statsRes.data)
      setMachinePerformance(machinesRes.data || [])
      
      // Calculate order pipeline
      const allOrders = ordersRes.data.data || ordersRes.data.items || ordersRes.data || []
      const pipeline = {
        Pending: allOrders.filter(o => o.status === 'Pending').length,
        Sampling: allOrders.filter(o => o.status === 'Sampling').length,
        'In Production': allOrders.filter(o => o.status === 'In Production').length,
        Completed: allOrders.filter(o => o.status === 'Completed').length
      }
      setOrderPipeline(pipeline)
      
      setThreadStock(threadsRes.data || [])
    } catch (error) {
      console.error('Failed to load analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-gray-400">Loading analytics...</div>
  }

  const totalStitches = machinePerformance.reduce((sum, m) => sum + (m.stitchToday || 0), 0)
  const avgStitches = machinePerformance.length > 0 ? Math.round(totalStitches / machinePerformance.length) : 0
  const completionRate = stats ? Math.round((stats.completedOrders / stats.totalOrders) * 100) : 0
  const topMachine = machinePerformance.reduce((top, m) => 
    (m.stitchToday || 0) > (top.stitchToday || 0) ? m : top
  , machinePerformance[0] || {})

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-4xl font-bold text-yellow-500 mb-2">ANALYTICS & INSIGHTS</h2>
        <p className="text-gray-500 text-sm">Factory performance overview</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="text-3xl mb-3">🔧</div>
          <div className="text-4xl font-bold text-blue-500 mb-2">{(totalStitches / 1000).toFixed(0)}K</div>
          <div className="text-gray-400 text-sm">Total Stitches Today</div>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="text-3xl mb-3">📊</div>
          <div className="text-4xl font-bold text-yellow-500 mb-2">{(avgStitches / 1000).toFixed(0)}K</div>
          <div className="text-gray-400 text-sm">Average per Machine</div>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="text-3xl mb-3">✅</div>
          <div className="text-4xl font-bold text-green-500 mb-2">{completionRate}%</div>
          <div className="text-gray-400 text-sm">Completion Rate</div>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="text-3xl mb-3">🏆</div>
          <div className="text-4xl font-bold text-yellow-500 mb-2">{topMachine.name || 'N/A'}</div>
          <div className="text-gray-400 text-sm">Top Machine</div>
          <div className="text-xs text-gray-500 mt-1">{((topMachine.stitchToday || 0) / 1000).toFixed(0)}K today</div>
        </div>
      </div>

      {/* Machine Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h3 className="text-white font-semibold mb-4 flex items-center">
            <span className="text-xl mr-2">⚙️</span>
            Machine Performance Today
          </h3>
          <div className="space-y-4">
            {machinePerformance.map(machine => (
              <PerformanceBar 
                key={machine.id}
                label={machine.name} 
                value={machine.stitchToday || 0} 
                max={150000}
                colorType={machine.stitchToday > 0 ? 'green' : 'gray'}
              />
            ))}
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h3 className="text-white font-semibold mb-4 flex items-center">
            <span className="text-xl mr-2">📋</span>
            Order Pipeline
          </h3>
          <div className="space-y-4">
            <PipelineBar label="Pending" value={orderPipeline.Pending || 0} colorType="gray" />
            <PipelineBar label="Sampling" value={orderPipeline.Sampling || 0} colorType="yellow" />
            <PipelineBar label="In Production" value={orderPipeline['In Production'] || 0} colorType="blue" />
            <PipelineBar label="Completed" value={orderPipeline.Completed || 0} colorType="green" />
          </div>
        </div>
      </div>

      {/* Thread Stock */}
      <div className="grid grid-cols-1 gap-6">
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h3 className="text-white font-semibold mb-4 flex items-center">
            <span className="text-xl mr-2">🧵</span>
            Thread Stock Status
            <span className="ml-auto text-sm text-red-500">
              {threadStock.filter(t => t.conesInStock < t.minStock).length} Low Stock
            </span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {threadStock.map(thread => (
              <StockBar 
                key={thread.id}
                label={thread.colorName} 
                current={thread.conesInStock} 
                min={thread.minStock}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function PerformanceBar({ label, value, max, colorType }) {
  const percentage = Math.min(100, (value / max) * 100)
  const colors = {
    green: 'bg-green-500',
    gray: 'bg-gray-600'
  }

  return (
    <div>
      <div className="flex justify-between text-sm mb-2">
        <span className="text-gray-400">{label}</span>
        <span className="text-white font-medium">{(value / 1000).toFixed(1)}K</span>
      </div>
      <div className="w-full bg-gray-800 rounded-full h-3">
        <div className={`${colors[colorType]} h-3 rounded-full`} style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  )
}

function PipelineBar({ label, value, colorType }) {
  const colors = {
    gray: 'bg-gray-600',
    yellow: 'bg-yellow-600',
    blue: 'bg-blue-600',
    green: 'bg-green-600'
  }

  const maxValue = 10
  const percentage = Math.min(100, (value / maxValue) * 100)

  return (
    <div>
      <div className="flex justify-between text-sm mb-2">
        <span className="text-gray-400">{label}</span>
        <span className="text-white font-medium">{value}</span>
      </div>
      <div className="w-full bg-gray-800 rounded-full h-3">
        <div className={`${colors[colorType]} h-3 rounded-full`} style={{ width: `${percentage}%` }}></div>
      </div>
    </div>
  )
}

function StockBar({ label, current, min }) {
  const max = min * 3 // Show bar up to 3x minimum stock
  const percentage = Math.min(100, (current / max) * 100)
  const isLow = current < min
  const colorClass = isLow ? 'bg-red-500' : current < min * 1.5 ? 'bg-yellow-500' : 'bg-green-500'

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-400">{label}</span>
        <span className={`text-xs font-medium ${isLow ? 'text-red-500' : 'text-gray-400'}`}>
          {current} / {min} min
        </span>
      </div>
      <div className="w-full bg-gray-800 rounded-full h-3">
        <div className={`${colorClass} h-3 rounded-full transition-all`} style={{ width: `${percentage}%` }}></div>
      </div>
      {isLow && (
        <div className="text-xs text-red-500 mt-1">⚠️ Low Stock</div>
      )}
    </div>
  )
}
