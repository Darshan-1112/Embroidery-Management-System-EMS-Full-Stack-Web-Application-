import { useState, useEffect } from 'react'
import { employees } from '../api/client'

export default function EmployeeHistory({ user }) {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (user?.id) loadHistory()
  }, [user])

  const loadHistory = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await employees.getLogs(user.id)
      setLogs(response.data || [])
    } catch (err) {
      console.error('Failed to load history:', err)
      setError('Failed to load history. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-gray-400">Loading history...</div>
  }

  if (error) {
    return (
      <div className="bg-red-900 border border-red-800 rounded-lg p-6 text-center">
        <p className="text-red-300 text-sm">{error}</p>
        <button onClick={loadHistory} className="mt-3 text-xs text-yellow-400 hover:underline">
          Retry
        </button>
      </div>
    )
  }

  return (
    <div>
      {logs.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 text-center">
          <p className="text-gray-400 text-sm">No production logs yet</p>
          <p className="text-gray-500 text-xs mt-1">Submit your first log to see it here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => {
            const stitchesDone = log.stitchesDone ?? 0
            const startStitch = log.startStitch ?? 0
            const endStitch = log.endStitch ?? 0

            return (
              <div key={log.id} className="bg-gray-900 border border-gray-800 rounded-lg p-4 hover:border-gray-700 transition">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-yellow-500 font-bold text-sm">
                        {log.machineName || log.machineId || 'Unknown Machine'}
                      </span>
                      <span className="px-2 py-0.5 bg-gray-800 text-gray-300 text-xs rounded-full">
                        {log.shift}
                      </span>
                    </div>
                    <div className="text-gray-400 text-xs">
                      {log.logDate
                        ? new Date(log.logDate).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })
                        : 'N/A'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-green-500">
                      {(stitchesDone / 1000).toFixed(1)}K
                    </div>
                    <div className="text-gray-400 text-xs">Stitches</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-3">
                  <div>
                    <div className="text-gray-400 text-xs mb-0.5">START COUNT</div>
                    <div className="text-white font-medium text-sm">{startStitch.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-xs mb-0.5">END COUNT</div>
                    <div className="text-white font-medium text-sm">{endStitch.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-xs mb-0.5">TOTAL</div>
                    <div className="text-green-500 font-bold text-sm">{stitchesDone.toLocaleString()}</div>
                  </div>
                </div>

                {log.notes && (
                  <div className="mt-3 pt-3 border-t border-gray-800">
                    <div className="text-gray-400 text-xs mb-0.5">NOTES</div>
                    <div className="text-gray-300 text-xs">{log.notes}</div>
                  </div>
                )}

                <div className="mt-3 text-xs text-gray-500">
                  Submitted: {log.createdAt ? new Date(log.createdAt).toLocaleString() : 'N/A'}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
