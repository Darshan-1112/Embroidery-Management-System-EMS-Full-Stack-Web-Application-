import { useState, useEffect } from 'react'
import { dashboard, machines, orders } from '../api/client'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [machinesList, setMachinesList] = useState([])
  const [ordersList, setOrdersList] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log('🎯 Dashboard component mounted!')
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      console.log('🔄 Loading dashboard data...')
      console.log('📍 API Base URL:', 'http://localhost:5000/api')
      
      const [statsRes, machinesRes, ordersRes] = await Promise.all([
        dashboard.getStats(),
        machines.getAll(),
        orders.getAll(1, '', '')
      ])
      
      console.log('📊 Stats Response:', statsRes)
      console.log('📊 Stats Data:', statsRes.data)
      console.log('⚙️ Machines Response:', machinesRes)
      console.log('⚙️ Machines Data:', machinesRes.data)
      console.log('📋 Orders Response:', ordersRes)
      console.log('📋 Orders Data:', ordersRes.data)
      
      setStats(statsRes.data)
      setMachinesList(machinesRes.data || [])
      setOrdersList(ordersRes.data?.items || ordersRes.data || [])
      
      console.log('✅ Dashboard data loaded successfully')
      console.log('✅ Stats set:', statsRes.data)
      console.log('✅ Machines count:', (machinesRes.data || []).length)
      console.log('✅ Orders count:', (ordersRes.data?.items || ordersRes.data || []).length)
    } catch (error) {
      console.error('❌ Failed to load dashboard data:', error)
      console.error('❌ Error details:', error.response?.data || error.message)
      console.error('❌ Full error:', error)
    } finally {
      setLoading(false)
      console.log('🏁 Loading finished')
    }
  }

  console.log('🔍 Current state:', { stats, machinesCount: machinesList.length, ordersCount: ordersList.length, loading })

  if (loading) {
    return <div className="text-center py-12 text-gray-400">Loading...</div>
  }

  return (
    <div className="space-y-4">
      {/* Primary Stats - Compact Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          value={`₹${(stats?.revenue?.total || 0).toLocaleString()}`}
          label="Total Revenue"
          color="yellow"
        />
        <StatCard
          value={`${stats?.machines?.running || 0}/${stats?.machines?.total || 0}`}
          label="Running Machines"
          color="green"
        />
        <StatCard
          value={stats?.orders?.active || 0}
          label="Active Jobs"
          color="blue"
        />
        <StatCard
          value={stats?.orders?.completed || 0}
          label="Completed"
          color="green"
        />
      </div>

      {/* Secondary Stats - Compact */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          value={stats?.inventory?.lowStock || 0}
          label="Low Stock Threads"
          sublabel="Needs reorder"
          color="red"
        />
        <StatCard
          value={`${(stats?.orders?.active || 0) * 222}K`}
          label="Stitches Today"
          color="blue"
        />
      </div>

      {/* Machine Status & Recent Orders - Compact */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Machine Status */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-800 rounded-xl p-4 hover:border-yellow-500/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white font-bold text-base flex items-center">
              <span className="text-xl mr-2">⚙️</span>
              Machine Status
            </h3>
            <span className="text-gray-500 text-xs">{machinesList.length} total</span>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto scrollbar-hide">
            {machinesList.length > 0 ? (
              machinesList.map(machine => (
                <MachineItem
                  key={machine.id}
                  name={machine.name}
                  specs={`${machine.headCount} heads · ${machine.brand || 'N/A'}`}
                  status={machine.status}
                  rpm={machine.rpm > 0 ? `${machine.rpm} RPM` : ''}
                />
              ))
            ) : (
              <div className="text-gray-500 text-center py-8 text-sm">No machines found</div>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-800 rounded-xl p-4 hover:border-yellow-500/30 transition-all">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-white font-bold text-base flex items-center">
              <span className="text-xl mr-2">📋</span>
              Recent Orders
            </h3>
            <span className="text-gray-500 text-xs">{ordersList.length} total</span>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto scrollbar-hide">
            {ordersList.length > 0 ? (
              ordersList.slice(0, 5).map(order => (
                <OrderItem
                  key={order.id}
                  client={order.clientName}
                  jobId={order.id}
                  quantity={`${order.completedQty}/${order.targetQty} pcs`}
                  status={order.status}
                  progress={Math.round((order.completedQty / order.targetQty) * 100)}
                />
              ))
            ) : (
              <div className="text-gray-500 text-center py-8 text-sm">No orders found</div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <QuickAction icon="📋" label="New Order" color="blue" />
        <QuickAction icon="⚙️" label="Add Machine" color="green" />
        <QuickAction icon="🧵" label="Inventory" color="yellow" />
        <QuickAction icon="📊" label="Analytics" color="purple" />
      </div>
    </div>
  )
}

function StatCard({ icon, value, label, sublabel, color, compact }) {
  const colors = {
    yellow: 'text-yellow-500',
    green: 'text-green-500',
    blue: 'text-blue-500',
    red: 'text-red-500'
  }

  const bgColors = {
    yellow: 'from-yellow-500/10 to-yellow-600/5',
    green: 'from-green-500/10 to-green-600/5',
    blue: 'from-blue-500/10 to-blue-600/5',
    red: 'from-red-500/10 to-red-600/5'
  }

  const borderColors = {
    yellow: 'border-yellow-500/20 hover:border-yellow-500/40',
    green: 'border-green-500/20 hover:border-green-500/40',
    blue: 'border-blue-500/20 hover:border-blue-500/40',
    red: 'border-red-500/20 hover:border-red-500/40'
  }

  return (
    <div className={`bg-gradient-to-br ${bgColors[color]} border ${borderColors[color]} rounded-xl p-3 transition-all hover:scale-105 hover:shadow-lg`}>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      <div className="text-gray-400 text-xs">{label}</div>
      {sublabel && <div className="text-red-400 text-xs mt-1">⚠️ {sublabel}</div>}
    </div>
  )
}

function MachineItem({ name, specs, status, rpm }) {
  const statusColors = {
    'Running': 'bg-green-500/20 text-green-400 border-green-500/30',
    'Idle': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    'Maintenance': 'bg-red-500/20 text-red-400 border-red-500/30'
  }

  const statusIcons = {
    'Running': '🟢',
    'Idle': '🟡',
    'Maintenance': '🔴'
  }

  return (
    <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700/50 hover:border-yellow-500/30 transition-all">
      <div className="flex items-center space-x-3">
        <div className="text-2xl">{statusIcons[status]}</div>
        <div>
          <div className="text-white font-medium text-sm">{name}</div>
          <div className="text-gray-500 text-xs">{specs}</div>
        </div>
      </div>
      <div className="text-right">
        <span className={`inline-block px-2 py-1 rounded-md text-xs font-semibold border ${statusColors[status]}`}>
          {status}
        </span>
        {rpm && <div className="text-green-400 text-xs mt-1 font-mono">{rpm}</div>}
      </div>
    </div>
  )
}

function OrderItem({ client, jobId, quantity, status, progress }) {
  const statusColors = {
    'In Production': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    'Completed': 'bg-green-500/20 text-green-400 border-green-500/30',
    'Pending': 'bg-gray-500/20 text-gray-400 border-gray-500/30',
    'Sampling': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
  }

  const progressColors = {
    'In Production': 'bg-blue-500',
    'Completed': 'bg-green-500',
    'Pending': 'bg-gray-500',
    'Sampling': 'bg-yellow-500'
  }

  return (
    <div className="p-3 bg-gray-800/50 rounded-lg border border-gray-700/50 hover:border-yellow-500/30 transition-all">
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="text-white font-medium text-sm">{client}</div>
          <div className="text-gray-500 text-xs">{jobId} · {quantity}</div>
        </div>
        <span className={`px-2 py-1 rounded-md text-xs font-semibold border ${statusColors[status]}`}>
          {status}
        </span>
      </div>
      <div className="w-full bg-gray-700/50 rounded-full h-1.5">
        <div
          className={`h-1.5 rounded-full ${progressColors[status]}`}
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    </div>
  )
}

function QuickAction({ icon, label, color }) {
  const colors = {
    blue: 'from-blue-500/10 to-blue-600/5 border-blue-500/20 hover:border-blue-500/40 text-blue-400',
    green: 'from-green-500/10 to-green-600/5 border-green-500/20 hover:border-green-500/40 text-green-400',
    yellow: 'from-yellow-500/10 to-yellow-600/5 border-yellow-500/20 hover:border-yellow-500/40 text-yellow-400',
    purple: 'from-purple-500/10 to-purple-600/5 border-purple-500/20 hover:border-purple-500/40 text-purple-400'
  }

  return (
    <button className={`bg-gradient-to-br ${colors[color]} border rounded-lg p-3 transition-all hover:scale-105 hover:shadow-lg text-left`}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-xs font-semibold">{label}</div>
    </button>
  )
}
