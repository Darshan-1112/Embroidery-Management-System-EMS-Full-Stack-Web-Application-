import { useState, useEffect } from 'react'
import { machines, employees as employeesApi, orders, productionLogs } from '../api/client'
import toast from 'react-hot-toast'

export default function SupervisorDashboard({ user }) {
  const [stats, setStats] = useState({
    totalMachines: 0,
    runningMachines: 0,
    totalOperators: 0,
    activeOperators: 0,
    todayProduction: 0,
    activeJobs: 0
  })
  const [machineList, setMachineList] = useState([])
  const [operatorList, setOperatorList] = useState([])
  const [recentLogs, setRecentLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Load machines
      const machinesRes = await machines.getAll()
      const machinesData = machinesRes.data || []
      setMachineList(machinesData)
      
      // Load operators (filter only operators, not supervisors or admins)
      const employeesRes = await employeesApi.getAll()
      const operators = (employeesRes.data || []).filter(emp => 
        emp.role?.toLowerCase() === 'operator' && emp.status?.toLowerCase() === 'active'
      )
      setOperatorList(operators)
      
      // Load recent production logs
      const logsRes = await productionLogs.getAll(1, '', '')
      // API returns array directly, not paginated
      const logs = Array.isArray(logsRes.data) ? logsRes.data : (logsRes.data?.items || [])
      setRecentLogs(logs.slice(0, 10))
      
      // Load orders
      const ordersRes = await orders.getAll(1, '', '')
      const ordersData = ordersRes.data?.items || []
      
      // Calculate stats
      const runningMachines = machinesData.filter(m => m.status === 'Running').length
      const activeJobs = ordersData.filter(o => o.status !== 'Completed').length
      
      // Calculate today's production
      const today = new Date().toISOString().split('T')[0]
      const todayLogs = logs.filter(log => {
        const logDate = new Date(log.logDate).toISOString().split('T')[0]
        return logDate === today
      })
      const todayStitches = todayLogs.reduce((sum, log) => sum + (log.endStitch - log.startStitch), 0)
      
      setStats({
        totalMachines: machinesData.length,
        runningMachines,
        totalOperators: operators.length,
        activeOperators: operators.length,
        todayProduction: todayStitches,
        activeJobs
      })
      
    } catch (error) {
      console.error('Failed to load dashboard:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      'Running': 'bg-green-600',
      'Idle': 'bg-yellow-600',
      'Maintenance': 'bg-red-600'
    }
    return colors[status] || 'bg-gray-600'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-6xl mb-4">⚙️</div>
          <p className="text-gray-400 text-xl">Loading Supervisor Dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
          <p className="text-gray-400 text-xs mb-1">Machines Running</p>
          <p className="text-2xl font-bold text-green-400">
            {stats.runningMachines}/{stats.totalMachines}
          </p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
          <p className="text-gray-400 text-xs mb-1">Active Operators</p>
          <p className="text-2xl font-bold text-blue-400">{stats.activeOperators}</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
          <p className="text-gray-400 text-xs mb-1">Today's Production</p>
          <p className="text-2xl font-bold text-yellow-400">
            {(stats.todayProduction / 1000).toFixed(1)}K
          </p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
          <p className="text-gray-400 text-xs mb-1">Active Jobs</p>
          <p className="text-2xl font-bold text-purple-400">{stats.activeJobs}</p>
        </div>
      </div>

      {/* Machines Status */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
        <h2 className="text-base font-bold text-white mb-3">Machine Status</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Machine</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Status</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Current Job</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">RPM</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Stitches Today</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {machineList.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-3 py-6 text-center text-gray-500 text-sm">
                    No machines found
                  </td>
                </tr>
              ) : (
                machineList.map((machine) => (
                  <tr key={machine.id} className="hover:bg-gray-800 transition">
                    <td className="px-3 py-2 text-sm text-white font-medium">
                      {machine.id} - {machine.name}
                    </td>
                    <td className="px-3 py-2">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(machine.status)} text-white`}>
                        {machine.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-sm text-gray-400">
                      {machine.assignedJob || '—'}
                    </td>
                    <td className="px-3 py-2 text-sm text-green-400">
                      {machine.rpm > 0 ? machine.rpm : '—'}
                    </td>
                    <td className="px-3 py-2 text-sm text-gray-400">
                      {machine.stitchToday > 0 ? `${(machine.stitchToday / 1000).toFixed(1)}K` : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Operators List */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
        <h2 className="text-base font-bold text-white mb-3">Active Operators</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {operatorList.length === 0 ? (
            <div className="col-span-full text-center py-6 text-gray-500 text-sm">
              No active operators found
            </div>
          ) : (
            operatorList.map((operator) => (
              <div key={operator.id} className="bg-gray-800 border border-gray-700 rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center text-black font-bold text-sm">
                    {operator.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-medium text-sm">{operator.name}</p>
                    <p className="text-gray-400 text-xs">{operator.shift} Shift</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recent Production Logs */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
        <h2 className="text-base font-bold text-white mb-3">Recent Production Logs</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Date</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Machine</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Operator</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Shift</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Stitches</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {recentLogs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-3 py-6 text-center text-gray-500 text-sm">
                    No production logs found
                  </td>
                </tr>
              ) : (
                recentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-800 transition">
                    <td className="px-3 py-2 text-sm text-gray-400">
                      {new Date(log.logDate).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-2 text-sm text-white">
                      {log.machineId}
                    </td>
                    <td className="px-3 py-2 text-sm text-gray-400">
                      {log.employeeId}
                    </td>
                    <td className="px-3 py-2 text-sm text-gray-400">
                      {log.shift}
                    </td>
                    <td className="px-3 py-2 text-sm text-green-400">
                      {((log.endStitch - log.startStitch) / 1000).toFixed(1)}K
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
