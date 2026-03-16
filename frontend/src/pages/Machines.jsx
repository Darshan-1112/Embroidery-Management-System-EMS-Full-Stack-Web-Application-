import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { machines, orders } from '../api/client'

export default function Machines() {
  const [machineList, setMachineList] = useState([])
  const [availableJobs, setAvailableJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingMachine, setEditingMachine] = useState(null)
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    brand: '',
    headCount: '',
    status: 'Idle',
    assignedJob: '',
    rpm: 0,
    stitchToday: 0
  })

  useEffect(() => {
    loadMachines()
    loadAvailableJobs()
  }, [])

  const loadMachines = async () => {
    try {
      setLoading(true)
      const response = await machines.getAll()
      setMachineList(response.data || [])
    } catch (error) {
      console.error('Failed to load machines:', error)
      toast.error('Failed to load machines')
    } finally {
      setLoading(false)
    }
  }

  const loadAvailableJobs = async () => {
    try {
      const response = await orders.getAll(1, '', '')
      // Filter to show only jobs that are not completed
      const openJobs = (response.data?.items || []).filter(
        job => job.status !== 'Completed'
      )
      setAvailableJobs(openJobs)
    } catch (error) {
      console.error('Failed to load jobs:', error)
    }
  }

  const handleDelete = async (id) => {
    try {
      await machines.delete(id)
      toast.success('Machine deleted successfully!')
      loadMachines()
    } catch (error) {
      console.error('Failed to delete machine:', error)
      toast.error('Failed to delete machine')
    }
  }

  const handleEdit = (machine) => {
    setEditingMachine(machine)
    setFormData({
      id: machine.id,
      name: machine.name,
      brand: machine.brand || '',
      headCount: machine.headCount,
      status: machine.status,
      assignedJob: machine.assignedJob || '',
      rpm: machine.rpm || 0,
      stitchToday: machine.stitchToday || 0
    })
    loadAvailableJobs()
    setShowModal(true)
  }

  const handleSaveMachine = async (e) => {
    e.preventDefault()
    try {
      if (editingMachine) {
        await machines.update(editingMachine.id, formData)
        toast.success('Machine updated successfully!')
      } else {
        await machines.create(formData)
        toast.success('Machine created successfully!')
      }
      
      setShowModal(false)
      setEditingMachine(null)
      setFormData({
        id: '',
        name: '',
        brand: '',
        headCount: '',
        status: 'Idle',
        assignedJob: '',
        rpm: 0,
        stitchToday: 0
      })
      loadMachines()
    } catch (error) {
      console.error('Failed to save machine:', error)
      toast.error('Failed to save machine')
    }
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingMachine(null)
    setFormData({
      id: '',
      name: '',
      brand: '',
      headCount: '',
      status: 'Idle',
      assignedJob: '',
      rpm: 0,
      stitchToday: 0
    })
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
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
    return <div className="text-center py-12 text-gray-400">Loading...</div>
  }

  return (
    <div>
      <div className="flex justify-end items-center mb-3">
        <button 
          onClick={() => {
            loadAvailableJobs()
            setShowModal(true)
          }}
          className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-4 py-2 rounded-lg transition text-sm"
        >
          + Add Machine
        </button>
      </div>

      {/* Search */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3 mb-4">
        <div className="relative">
          <span className="absolute left-3 top-2.5 text-gray-500">🔍</span>
          <input
            type="text"
            placeholder="Search machines..."
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Machines Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-800">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Machine ID</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Name</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Brand</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Heads</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Status</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Current Job</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">RPM</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Stitches Today</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {machineList.map((machine) => (
              <tr key={machine.id} className="hover:bg-gray-800 transition">
                <td className="px-3 py-2 whitespace-nowrap text-sm font-medium text-white">
                  {machine.id}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-white">
                  {machine.name}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                  {machine.brand}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                  {machine.headCount}
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(machine.status)} text-white`}>
                    {machine.status}
                  </span>
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                  {machine.assignedJob || '—'}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-green-400">
                  {machine.rpm > 0 ? `${machine.rpm}` : '—'}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                  {machine.stitchToday > 0 ? `${(machine.stitchToday / 1000).toFixed(1)}K` : '—'}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm">
                  <div className="flex gap-1">
                    <button 
                      onClick={() => handleEdit(machine)}
                      className="bg-gray-700 hover:bg-gray-600 text-white px-2 py-1 rounded text-xs"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(machine.id)}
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

      {/* Add/Edit Machine Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto scrollbar-hide">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-yellow-500">
                  {editingMachine ? 'Edit Machine' : 'Add New Machine'}
                </h3>
                <button 
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSaveMachine} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Machine ID *
                    </label>
                    <input
                      type="text"
                      name="id"
                      value={formData.id}
                      onChange={handleInputChange}
                      required
                      disabled={!!editingMachine}
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent disabled:opacity-50"
                      placeholder="e.g., M001"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Machine Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter machine name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Brand
                    </label>
                    <input
                      type="text"
                      name="brand"
                      value={formData.brand}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter brand"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Number of Heads *
                    </label>
                    <input
                      type="number"
                      name="headCount"
                      value={formData.headCount}
                      onChange={handleInputChange}
                      required
                      min="1"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter number of heads"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Status
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    >
                      <option value="Idle">Idle</option>
                      <option value="Running">Running</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Assigned Job
                    </label>
                    <select
                      name="assignedJob"
                      value={formData.assignedJob}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    >
                      <option value="">No Job Assigned</option>
                      {availableJobs.map((job) => (
                        <option key={job.id} value={job.id}>
                          {job.id} - {job.clientName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      RPM
                    </label>
                    <input
                      type="number"
                      name="rpm"
                      value={formData.rpm}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Current RPM"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Stitches Today
                    </label>
                    <input
                      type="number"
                      name="stitchToday"
                      value={formData.stitchToday}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Total stitches today"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-6 py-3 rounded-lg transition"
                  >
                    {editingMachine ? 'Update Machine' : 'Add Machine'}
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
