import { useState, useEffect } from 'react'
import axios from 'axios'

export default function EmployeeDashboard({ user, onLogout }) {
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    try {
      const token = localStorage.getItem('ems_token')
      const response = await axios.get(
        `http://localhost:5000/api/employees/${user.id}/dashboard`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      )
      setDashboardData(response.data)
    } catch (error) {
      console.error('Failed to load dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12">
      <div className="text-gray-400">Loading dashboard...</div>
    </div>
  }

  if (!dashboardData) {
    return <div className="text-center py-12">
      <div className="text-gray-400">Failed to load dashboard data</div>
    </div>
  }

  const { employee, machine, currentJob, todayStitches, logsSubmitted, shift } = dashboardData

  return (
    <div>
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
            <div className="text-2xl font-bold text-blue-500 mb-1">
              {machine?.id || 'Not Assigned'}
            </div>
            <div className="text-gray-400 text-xs">My Machine</div>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
            <div className="text-2xl font-bold text-yellow-500 mb-1">{logsSubmitted}</div>
            <div className="text-gray-400 text-xs">Logs Submitted Today</div>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
            <div className="text-2xl font-bold text-blue-500 mb-1">{shift}</div>
            <div className="text-gray-400 text-xs">My Shift</div>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-lg p-3">
            <div className="text-2xl font-bold text-green-500 mb-1">
              {todayStitches > 0 ? `${(todayStitches / 1000).toFixed(0)}K` : '0'}
            </div>
            <div className="text-gray-400 text-xs">Today's Stitches</div>
          </div>
        </div>

        {/* Machine Info */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 mb-4">
          <h3 className="text-white font-semibold mb-3 text-sm">Machine Assignment</h3>
          {machine ? (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div>
                <div className="text-gray-400 text-xs mb-1">NAME</div>
                <div className="text-white font-medium text-sm">{machine.name}</div>
              </div>
              <div>
                <div className="text-gray-400 text-xs mb-1">BRAND</div>
                <div className="text-white font-medium text-sm">{machine.brand}</div>
              </div>
              <div>
                <div className="text-gray-400 text-xs mb-1">HEADS</div>
                <div className="text-white font-medium text-sm">{machine.headCount}</div>
              </div>
              <div>
                <div className="text-gray-400 text-xs mb-1">STATUS</div>
                <div className={`font-medium text-sm ${machine.status === 'Running' ? 'text-green-500' : 'text-yellow-500'}`}>
                  {machine.status}
                </div>
              </div>
              <div>
                <div className="text-gray-400 text-xs mb-1">RPM</div>
                <div className="text-white font-medium text-sm">{machine.rpm}</div>
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-gray-400 text-sm mb-1">No machine assigned yet</p>
              <p className="text-gray-500 text-xs">Contact your supervisor to get a machine assignment</p>
            </div>
          )}
        </div>

        {/* Current Job Assignment */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
          <h3 className="text-white font-semibold mb-3 text-sm">Current Job Assignment</h3>
          {currentJob ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="space-y-2">
                    <div>
                      <div className="text-gray-400 text-xs mb-1">JOB ID</div>
                      <div className="text-white font-medium text-sm">{currentJob.id}</div>
                    </div>
                    <div>
                      <div className="text-gray-400 text-xs mb-1">CLIENT</div>
                      <div className="text-white font-medium text-sm">{currentJob.clientName}</div>
                    </div>
                    <div>
                      <div className="text-gray-400 text-xs mb-1">DESIGN</div>
                      <div className="text-white font-medium text-sm">{currentJob.design}</div>
                    </div>
                  </div>
                </div>
                <div>
                  <div className="space-y-2">
                    <div>
                      <div className="text-gray-400 text-xs mb-1">TARGET</div>
                      <div className="text-white font-medium text-sm">{currentJob.targetQty} pcs</div>
                    </div>
                    <div>
                      <div className="text-gray-400 text-xs mb-1">COMPLETED</div>
                      <div className="text-white font-medium text-sm">{currentJob.completedQty} pcs</div>
                    </div>
                    <div>
                      <div className="text-gray-400 text-xs mb-1">DEADLINE</div>
                      <div className="text-white font-medium text-sm">
                        {currentJob.deadline ? new Date(currentJob.deadline).toLocaleDateString() : 'N/A'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-6">
              <p className="text-gray-400 text-sm mb-1">No active job assignment</p>
              <p className="text-gray-500 text-xs">Your machine will be assigned a job soon</p>
            </div>
          )}
        </div>
      </div>
  )
}
