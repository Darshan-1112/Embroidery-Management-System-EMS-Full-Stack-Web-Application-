import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import SupervisorDashboard from '../pages/SupervisorDashboard'

export default function SupervisorLayout({ user, onLogout }) {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('dashboard')

  const handleLogout = () => {
    onLogout()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-50">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center">
                <span className="text-2xl">🧵</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-yellow-500">EMS SUPERVISOR</h1>
                <p className="text-gray-400 text-sm">Production Management System</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-white font-medium">{user.name}</p>
                <p className="text-gray-400 text-sm">{user.role} • {user.shift} Shift</p>
              </div>
              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 border-t border-gray-800">
          <div className="flex space-x-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-6 py-3 text-sm font-medium transition ${
                activeTab === 'dashboard'
                  ? 'text-yellow-500 border-b-2 border-yellow-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              📊 Dashboard
            </button>
            <button
              onClick={() => setActiveTab('machines')}
              className={`px-6 py-3 text-sm font-medium transition ${
                activeTab === 'machines'
                  ? 'text-yellow-500 border-b-2 border-yellow-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              🏭 Machines
            </button>
            <button
              onClick={() => setActiveTab('operators')}
              className={`px-6 py-3 text-sm font-medium transition ${
                activeTab === 'operators'
                  ? 'text-yellow-500 border-b-2 border-yellow-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              👷 Operators
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`px-6 py-3 text-sm font-medium transition ${
                activeTab === 'logs'
                  ? 'text-yellow-500 border-b-2 border-yellow-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              📝 My Production Logs
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto">
        {activeTab === 'dashboard' && <SupervisorDashboard user={user} />}
        {activeTab === 'machines' && <MachinesView />}
        {activeTab === 'operators' && <OperatorsView />}
        {activeTab === 'logs' && <ProductionLogsView user={user} />}
      </main>
    </div>
  )
}

// Machines View Component
function MachinesView() {
  const [machineList, setMachineList] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMachines()
  }, [])

  const loadMachines = async () => {
    try {
      const { machines } = await import('../api/client')
      const response = await machines.getAll()
      setMachineList(response.data || [])
    } catch (error) {
      console.error('Failed to load machines:', error)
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
    return <div className="p-6 text-center text-gray-400">Loading machines...</div>
  }

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold text-yellow-500 mb-6">MACHINE MONITORING</h2>
      <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-800">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Machine ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Brand</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Heads</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Current Job</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">RPM</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Stitches Today</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {machineList.map((machine) => (
              <tr key={machine.id} className="hover:bg-gray-800 transition">
                <td className="px-6 py-4 text-sm font-medium text-white">{machine.id}</td>
                <td className="px-6 py-4 text-sm text-white">{machine.name}</td>
                <td className="px-6 py-4 text-sm text-gray-400">{machine.brand}</td>
                <td className="px-6 py-4 text-sm text-gray-400">{machine.headCount}</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(machine.status)} text-white`}>
                    {machine.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-400">{machine.assignedJob || '—'}</td>
                <td className="px-6 py-4 text-sm text-green-400">{machine.rpm > 0 ? machine.rpm : '—'}</td>
                <td className="px-6 py-4 text-sm text-gray-400">
                  {machine.stitchToday > 0 ? `${(machine.stitchToday / 1000).toFixed(1)}K` : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Operators View Component
function OperatorsView() {
  const [operators, setOperators] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOperators()
  }, [])

  const loadOperators = async () => {
    try {
      const { employees } = await import('../api/client')
      const response = await employees.getAll()
      console.log('All employees response:', response.data)
      
      const ops = (response.data || []).filter(emp => {
        console.log('Employee:', emp.name, 'Role:', emp.role, 'Status:', emp.status)
        return emp.role?.toLowerCase() === 'operator'
      })
      
      console.log('Filtered operators:', ops)
      setOperators(ops)
    } catch (error) {
      console.error('Failed to load operators:', error)
      const { default: toast } = await import('react-hot-toast')
      toast.error('Failed to load operators')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="p-6 text-center text-gray-400">Loading operators...</div>
  }

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold text-yellow-500 mb-6">OPERATOR MANAGEMENT</h2>
      {operators.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-12 text-center">
          <div className="text-6xl mb-4">👷</div>
          <p className="text-gray-400 text-lg">No operators found in the system</p>
          <p className="text-gray-500 text-sm mt-2">Operators will appear here once they are added to the database</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {operators.map((operator) => (
            <div key={operator.id} className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center text-3xl flex-shrink-0">
                  👤
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">{operator.name}</h3>
                  <div className="space-y-1 text-sm">
                    <p className="text-gray-400">📧 {operator.email}</p>
                    <p className="text-gray-400">📱 {operator.phone || 'N/A'}</p>
                    <p className="text-gray-400">🕐 {operator.shift} Shift</p>
                    <p className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                      operator.status?.toLowerCase() === 'active' ? 'bg-green-600' : 'bg-red-600'
                    } text-white mt-2`}>
                      {operator.status}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Production Logs View Component - Shows only supervisor's own logs with Edit/Delete
function ProductionLogsView({ user }) {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingLog, setEditingLog] = useState(null)
  const [machineList, setMachineList] = useState([])
  const [formData, setFormData] = useState({
    machineId: '',
    shift: 'Morning',
    startStitch: '',
    endStitch: '',
    notes: ''
  })

  useEffect(() => {
    loadLogs()
    loadMachines()
  }, [])

  const loadLogs = async () => {
    try {
      const { productionLogs } = await import('../api/client')
      const response = await productionLogs.getAll(1, '', '')
      const logsData = Array.isArray(response.data) ? response.data : (response.data?.items || [])
      
      // Filter to show only supervisor's own logs
      const myLogs = logsData.filter(log => log.employeeId === user.employeeId)
      setLogs(myLogs)
    } catch (error) {
      console.error('Failed to load logs:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadMachines = async () => {
    try {
      const { machines } = await import('../api/client')
      const response = await machines.getAll()
      setMachineList(response.data || [])
    } catch (error) {
      console.error('Failed to load machines:', error)
    }
  }

  const handleEdit = (log) => {
    setEditingLog(log)
    setFormData({
      machineId: log.machineId,
      shift: log.shift,
      startStitch: log.startStitch.toString(),
      endStitch: log.endStitch.toString(),
      notes: log.notes || ''
    })
    setShowModal(true)
  }

  const handleDelete = async (logId) => {
    try {
      const { productionLogs } = await import('../api/client')
      const { default: toast } = await import('react-hot-toast')
      
      await productionLogs.delete(logId)
      toast.success('Production log deleted successfully!')
      loadLogs()
    } catch (error) {
      const { default: toast } = await import('react-hot-toast')
      console.error('Failed to delete log:', error)
      toast.error('Failed to delete production log')
    }
  }

  const handleSubmitLog = async (e) => {
    e.preventDefault()
    
    try {
      const { productionLogs } = await import('../api/client')
      const { default: toast } = await import('react-hot-toast')

      const logData = {
        machineId: formData.machineId,
        employeeId: user.employeeId,
        shift: formData.shift,
        startStitch: parseInt(formData.startStitch),
        endStitch: parseInt(formData.endStitch),
        logDate: editingLog ? editingLog.logDate : new Date().toISOString(),
        notes: formData.notes
      }

      if (editingLog) {
        await productionLogs.update(editingLog.id, logData)
        toast.success('Production log updated successfully!')
      } else {
        await productionLogs.create(logData)
        toast.success('Production log submitted successfully!')
      }
      
      handleCloseModal()
      loadLogs()
    } catch (error) {
      const { default: toast } = await import('react-hot-toast')
      console.error('Failed to submit log:', error)
      toast.error('Failed to submit production log')
    }
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingLog(null)
    setFormData({
      machineId: '',
      shift: 'Morning',
      startStitch: '',
      endStitch: '',
      notes: ''
    })
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  if (loading) {
    return <div className="p-6 text-center text-gray-400">Loading production logs...</div>
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold text-yellow-500">MY PRODUCTION LOGS</h2>
          <p className="text-gray-400 text-sm mt-1">View and manage your production logs</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-6 py-3 rounded-lg transition"
        >
          + Add Log
        </button>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-gray-800">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Log ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Machine</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Shift</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Start</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">End</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Stitches</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Notes</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {logs.length === 0 ? (
              <tr>
                <td colSpan="9" className="px-6 py-8 text-center text-gray-500">
                  No production logs found. Click "Add Log" to submit your first log.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-800 transition">
                  <td className="px-6 py-4 text-sm font-medium text-yellow-400">
                    #{log.id}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    {new Date(log.logDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-white">{log.machineId}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">{log.shift}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">{log.startStitch?.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">{log.endStitch?.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-green-400 font-semibold">
                    {((log.endStitch - log.startStitch) / 1000).toFixed(1)}K
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">{log.notes || '—'}</td>
                  <td className="px-6 py-4 text-sm space-x-2">
                    <button
                      onClick={() => handleEdit(log)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(log.id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Log Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-yellow-500">
                  {editingLog ? 'Edit Production Log' : 'Submit Production Log'}
                </h3>
                <button 
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmitLog} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Machine *
                  </label>
                  <select
                    name="machineId"
                    value={formData.machineId}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  >
                    <option value="">Select Machine</option>
                    {machineList.map((machine) => (
                      <option key={machine.id} value={machine.id}>
                        {machine.id} - {machine.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Shift *
                  </label>
                  <select
                    name="shift"
                    value={formData.shift}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  >
                    <option value="Morning">Morning</option>
                    <option value="Evening">Evening</option>
                    <option value="Night">Night</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Start Stitch Count *
                    </label>
                    <input
                      type="number"
                      name="startStitch"
                      value={formData.startStitch}
                      onChange={handleInputChange}
                      required
                      min="0"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="e.g., 0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      End Stitch Count *
                    </label>
                    <input
                      type="number"
                      name="endStitch"
                      value={formData.endStitch}
                      onChange={handleInputChange}
                      required
                      min="0"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="e.g., 5000"
                    />
                  </div>
                </div>

                {formData.startStitch && formData.endStitch && parseInt(formData.endStitch) > parseInt(formData.startStitch) && (
                  <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
                    <p className="text-gray-400 text-sm">Total Stitches Produced:</p>
                    <p className="text-2xl font-bold text-green-400">
                      {((parseInt(formData.endStitch) - parseInt(formData.startStitch)) / 1000).toFixed(1)}K
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Notes (Optional)
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    placeholder="Any additional notes..."
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-6 py-3 rounded-lg transition"
                  >
                    {editingLog ? 'Update Log' : 'Submit Log'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-semibold px-6 py-3 rounded-lg transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
