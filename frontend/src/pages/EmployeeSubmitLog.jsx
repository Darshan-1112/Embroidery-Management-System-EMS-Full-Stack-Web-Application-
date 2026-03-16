import { useState, useEffect } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function EmployeeSubmitLog({ user }) {
  const [machines, setMachines] = useState([])
  const [formData, setFormData] = useState({
    machineId: '',
    shift: user.shift || 'Morning',
    logDate: new Date().toISOString().split('T')[0],
    startStitch: '',
    endStitch: '',
    notes: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadMachines()
  }, [])

  const loadMachines = async () => {
    try {
      const token = localStorage.getItem('ems_token')
      const response = await axios.get('http://localhost:5000/api/machines', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setMachines(response.data)
    } catch (error) {
      console.error('Failed to load machines:', error)
      toast.error('Failed to load machines')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (parseInt(formData.endStitch) <= parseInt(formData.startStitch)) {
      toast.error('End stitch must be greater than start stitch')
      return
    }

    setLoading(true)
    try {
      const token = localStorage.getItem('ems_token')
      await axios.post('http://localhost:5000/api/productionlogs', {
        machineId: formData.machineId,
        employeeId: user.id,
        shift: formData.shift,
        logDate: formData.logDate,
        startStitch: parseInt(formData.startStitch),
        endStitch: parseInt(formData.endStitch),
        notes: formData.notes
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })

      toast.success('Production log submitted successfully')
      
      // Reset form
      setFormData({
        machineId: '',
        shift: user.shift || 'Morning',
        logDate: new Date().toISOString().split('T')[0],
        startStitch: '',
        endStitch: '',
        notes: ''
      })
    } catch (error) {
      console.error('Failed to submit log:', error)
      toast.error(error.response?.data?.message || 'Failed to submit log')
    } finally {
      setLoading(false)
    }
  }

  const totalStitches = formData.startStitch && formData.endStitch 
    ? Math.max(0, parseInt(formData.endStitch) - parseInt(formData.startStitch))
    : 0

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">
                Machine <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.machineId}
                onChange={(e) => setFormData({ ...formData, machineId: e.target.value })}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                required
              >
                <option value="">Select Machine</option>
                {machines.map(machine => (
                  <option key={machine.id} value={machine.id}>
                    {machine.id} - {machine.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">
                Shift <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.shift}
                onChange={(e) => setFormData({ ...formData, shift: e.target.value })}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                required
              >
                <option value="Morning">Morning</option>
                <option value="Evening">Evening</option>
                <option value="Night">Night</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.logDate}
                onChange={(e) => setFormData({ ...formData, logDate: e.target.value })}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">
                Start Stitch Count <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={formData.startStitch}
                onChange={(e) => setFormData({ ...formData, startStitch: e.target.value })}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                placeholder="0"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">
                End Stitch Count <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={formData.endStitch}
                onChange={(e) => setFormData({ ...formData, endStitch: e.target.value })}
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                placeholder="0"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">
                Total Stitches
              </label>
              <div className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-green-500 font-bold text-sm">
                {totalStitches.toLocaleString()}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">
              Notes (Optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              rows="3"
              placeholder="Any issues, observations, or comments..."
            />
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={() => setFormData({
                machineId: '',
                shift: user.shift || 'Morning',
                logDate: new Date().toISOString().split('T')[0],
                startStitch: '',
                endStitch: '',
                notes: ''
              })}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white text-sm rounded-lg transition"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold text-sm rounded-lg transition disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Log'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
