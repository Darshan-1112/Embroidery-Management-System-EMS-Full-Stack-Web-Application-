import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { productionLogs, machines as machinesApi } from '../api/client'

export default function ProductionLogs() {
  const [logList, setLogList] = useState([])
  const [machines, setMachines] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingLog, setEditingLog] = useState(null)
  const [formData, setFormData] = useState({
    machineId: '',
    employeeId: '',
    shift: 'Morning',
    logDate: new Date().toISOString().split('T')[0],
    startStitch: 0,
    endStitch: '',
    notes: ''
  })

  useEffect(() => {
    loadLogs()
    loadMachines()
  }, [])

  const loadLogs = async () => {
    try {
      setLoading(true)
      const response = await productionLogs.getAll()
      setLogList(response.data || [])
    } catch (error) {
      console.error('Failed to load production logs:', error)
      toast.error('Failed to load production logs')
    } finally {
      setLoading(false)
    }
  }

  const loadMachines = async () => {
    try {
      const response = await machinesApi.getAll()
      setMachines(response.data || [])
    } catch (error) {
      console.error('Failed to load machines:', error)
    }
  }

  const handleDelete = async (id) => {
    try {
      await productionLogs.delete(id)
      toast.success('Production log deleted successfully!')
      loadLogs()
    } catch (error) {
      console.error('Failed to delete log:', error)
      toast.error('Failed to delete log')
    }
  }

  const handleEdit = (log) => {
    setEditingLog(log)
    setFormData({
      machineId: log.machineId,
      employeeId: log.employeeId,
      shift: log.shift,
      logDate: log.logDate ? log.logDate.split('T')[0] : new Date().toISOString().split('T')[0],
      startStitch: log.startStitch,
      endStitch: log.endStitch,
      notes: log.notes || ''
    })
    setShowModal(true)
  }

  const handleSaveLog = async (e) => {
    e.preventDefault()
    try {
      const logData = {
        machineId: formData.machineId,
        employeeId: parseInt(formData.employeeId),
        shift: formData.shift,
        logDate: new Date(formData.logDate).toISOString(),
        startStitch: parseInt(formData.startStitch),
        endStitch: parseInt(formData.endStitch),
        notes: formData.notes
      }

      if (editingLog) {
        await productionLogs.update(editingLog.id, logData)
        toast.success('Production log updated successfully!')
      } else {
        await productionLogs.create(logData)
        toast.success('Production log created successfully!')
      }
      
      setShowModal(false)
      setEditingLog(null)
      setFormData({
        machineId: '',
        employeeId: '',
        shift: 'Morning',
        logDate: new Date().toISOString().split('T')[0],
        startStitch: 0,
        endStitch: '',
        notes: ''
      })
      loadLogs()
    } catch (error) {
      console.error('Failed to save log:', error)
      toast.error('Failed to save log')
    }
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingLog(null)
    setFormData({
      machineId: '',
      employeeId: '',
      shift: 'Morning',
      logDate: new Date().toISOString().split('T')[0],
      startStitch: 0,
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

  const getShiftColor = (shift) => {
    const colors = {
      'Morning': 'bg-blue-600',
      'Evening': 'bg-yellow-600',
      'Night': 'bg-purple-600'
    }
    return colors[shift] || 'bg-gray-600'
  }

  if (loading) {
    return <div className="text-center py-12 text-gray-400">Loading...</div>
  }

  return (
    <div>
      <div className="flex justify-end items-center mb-3">
        <button 
          onClick={() => setShowModal(true)}
          className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-4 py-2 rounded-lg transition text-sm"
        >
          + Add Log
        </button>
      </div>

      {/* Search */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3 mb-4">
        <div className="relative">
          <span className="absolute left-3 top-2.5 text-gray-500">🔍</span>
          <input
            type="text"
            placeholder="Search by machine or employee..."
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-800">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Date</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Machine</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Employee</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Shift</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Start Count</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">End Count</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Total Stitches</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {logList.map((log) => (
              <tr key={log.id} className="hover:bg-gray-800 transition">
                <td className="px-3 py-2 whitespace-nowrap text-sm text-white">
                  {log.logDate ? new Date(log.logDate).toLocaleDateString() : 'N/A'}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-white">
                  {log.machineName || log.machineId}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                  {log.employeeName || `Employee #${log.employeeId}`}
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getShiftColor(log.shift)} text-white`}>
                    {log.shift}
                  </span>
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                  {(log.startStitch ?? 0).toLocaleString()}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                  {(log.endStitch ?? 0).toLocaleString()}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm font-semibold text-green-400">
                  {(log.totalStitches ?? 0).toLocaleString()}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm">
                  <div className="flex gap-1">
                    <button 
                      onClick={() => handleEdit(log)}
                      className="bg-gray-700 hover:bg-gray-600 text-white px-2 py-1 rounded text-xs"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(log.id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded text-xs"
                    >
                      Del
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Log Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-bold text-white">
                  {editingLog ? 'Edit Production Log' : 'Add New Production Log'}
                </h3>
                <button 
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSaveLog} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">
                      Machine *
                    </label>
                    <select
                      name="machineId"
                      value={formData.machineId}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    >
                      <option value="">Select machine</option>
                      {machines.map(machine => (
                        <option key={machine.id} value={machine.id}>{machine.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">
                      Employee ID *
                    </label>
                    <input
                      type="number"
                      name="employeeId"
                      value={formData.employeeId}
                      onChange={handleInputChange}
                      required
                      min="1"
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter employee ID"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">
                      Shift *
                    </label>
                    <select
                      name="shift"
                      value={formData.shift}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    >
                      <option value="Morning">Morning</option>
                      <option value="Evening">Evening</option>
                      <option value="Night">Night</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">
                      Log Date *
                    </label>
                    <input
                      type="date"
                      name="logDate"
                      value={formData.logDate}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">
                      Start Stitch Count *
                    </label>
                    <input
                      type="number"
                      name="startStitch"
                      value={formData.startStitch}
                      onChange={handleInputChange}
                      required
                      min="0"
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter start count"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">
                      End Stitch Count *
                    </label>
                    <input
                      type="number"
                      name="endStitch"
                      value={formData.endStitch}
                      onChange={handleInputChange}
                      required
                      min="0"
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter end count"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">
                    Notes
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows="2"
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    placeholder="Enter any notes"
                  ></textarea>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-4 py-2 rounded-lg transition text-sm"
                  >
                    {editingLog ? 'Update Log' : 'Add Log'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-semibold px-4 py-2 rounded-lg transition text-sm"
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
