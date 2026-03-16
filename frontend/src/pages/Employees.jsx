import { useState, useEffect } from 'react'
import { employees as employeesApi } from '../api/client'
import toast from 'react-hot-toast'

export default function Employees() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Operator',
    shift: 'Morning',
    status: 'active',
    passwordHash: ''
  })

  useEffect(() => {
    loadEmployees()
  }, [])

  const loadEmployees = async () => {
    try {
      const response = await employeesApi.getAll()
      // Filter out admin users - only show operators and supervisors
      const nonAdminEmployees = (response.data || []).filter(emp => 
        emp.role?.toLowerCase() !== 'admin'
      )
      setEmployees(nonAdminEmployees)
    } catch (error) {
      console.error('Failed to load employees:', error)
      if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.')
      } else {
        toast.error('Failed to load employees')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleToggleStatus = async (employee) => {
    try {
      const newStatus = employee.status === 'active' ? 'inactive' : 'active'
      const updateData = {
        name: employee.name,
        email: employee.email,
        phone: employee.phone || '',
        role: employee.role,
        shift: employee.shift,
        status: newStatus
      }
      console.log('Updating employee:', employee.id, updateData)
      await employeesApi.update(employee.id, updateData)
      toast.success(`Employee ${newStatus === 'active' ? 'activated' : 'deactivated'}!`)
      loadEmployees()
    } catch (error) {
      console.error('Failed to update status:', error)
      console.error('Error response:', error.response?.data)
      toast.error(error.response?.data?.message || 'Failed to update employee status')
    }
  }

  const handleDelete = async (id) => {
    try {
      await employeesApi.delete(id)
      toast.success('Employee deleted!')
      loadEmployees()
    } catch (error) {
      console.error('Failed to delete employee:', error)
      toast.error(error.response?.data?.message || 'Failed to delete employee')
    }
  }

  const handleEdit = (employee) => {
    setEditingEmployee(employee)
    setFormData({
      name: employee.name,
      email: employee.email,
      phone: employee.phone || '',
      role: employee.role,
      shift: employee.shift,
      status: employee.status,
      passwordHash: ''
    })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      console.log('Submitting employee data:', formData)
      
      if (editingEmployee) {
        const updateData = {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          role: formData.role,
          shift: formData.shift,
          status: formData.status
        }
        console.log('Update data:', updateData)
        await employeesApi.update(editingEmployee.id, updateData)
        toast.success('Employee updated!')
      } else {
        await employeesApi.create(formData)
        toast.success('Employee created!')
      }
      setShowModal(false)
      setEditingEmployee(null)
      setFormData({
        name: '',
        email: '',
        phone: '',
        role: 'Operator',
        shift: 'Morning',
        status: 'active',
        passwordHash: ''
      })
      loadEmployees()
    } catch (error) {
      console.error('Failed to save employee:', error)
      console.error('Error response:', error.response?.data)
      toast.error(error.response?.data?.message || 'Failed to save employee')
    }
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingEmployee(null)
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: 'Operator',
      shift: 'Morning',
      status: 'active',
      passwordHash: ''
    })
  }

  const getRoleColor = (role) => {
    const colors = {
      'Admin': 'bg-purple-600',
      'admin': 'bg-purple-600',
      'Supervisor': 'bg-blue-600',
      'supervisor': 'bg-blue-600',
      'Operator': 'bg-yellow-600',
      'operator': 'bg-yellow-600'
    }
    return colors[role] || 'bg-gray-600'
  }

  const getStatusColor = (status) => {
    return status === 'active' ? 'bg-green-600' : 'bg-gray-600'
  }

  if (loading) {
    return <div className="text-center py-12 text-gray-400">Loading...</div>
  }

  const activeCount = employees.filter(e => e.status === 'active').length

  return (
    <div>
      <div className="flex justify-end items-center mb-3">
        <button 
          onClick={() => setShowModal(true)}
          className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-4 py-2 rounded-lg transition text-sm"
        >
          + Add Employee
        </button>
      </div>

      {/* Search */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3 mb-4">
        <div className="relative">
          <span className="absolute left-3 top-2.5 text-gray-500">🔍</span>
          <input
            type="text"
            placeholder="Search employees..."
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Employees Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-800">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Employee</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Role</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Shift</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Phone</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Joined</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Status</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {employees.map((employee) => (
              <tr key={employee.id} className="hover:bg-gray-800 transition">
                <td className="px-3 py-2 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center text-black font-bold text-sm">
                      {employee.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">{employee.name}</div>
                      <div className="text-xs text-gray-400">{employee.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(employee.role)} text-white`}>
                    {employee.role}
                  </span>
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                  {employee.shift || '—'}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                  {employee.phone || '—'}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                  {employee.joinedAt ? new Date(employee.joinedAt).toLocaleDateString() : '—'}
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(employee.status)} text-white`}>
                    {employee.status}
                  </span>
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm">
                  <div className="flex gap-1">
                    <button 
                      onClick={() => handleEdit(employee)}
                      className="bg-gray-700 hover:bg-gray-600 text-white px-2 py-1 rounded text-xs"
                    >
                      Edit
                    </button>
                    {employee.status === 'active' ? (
                      <button 
                        onClick={() => handleToggleStatus(employee)}
                        className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded text-xs"
                      >
                        Deactivate
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleToggleStatus(employee)}
                        className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded text-xs"
                      >
                        Activate
                      </button>
                    )}
                    <button 
                      onClick={() => handleDelete(employee.id)}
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

      {/* Add/Edit Employee Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-lg max-w-2xl w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-yellow-500">
                  {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
                </h3>
                <button 
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      required
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500"
                      placeholder="Enter name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      required
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500"
                      placeholder="Enter email"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Phone
                    </label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500"
                      placeholder="Enter phone"
                    />
                  </div>

                  {!editingEmployee && (
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        Password *
                      </label>
                      <input
                        type="password"
                        value={formData.passwordHash}
                        onChange={(e) => setFormData({...formData, passwordHash: e.target.value})}
                        required={!editingEmployee}
                        className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500"
                        placeholder="Enter password"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Role *
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({...formData, role: e.target.value})}
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500"
                    >
                      <option value="Operator">Operator</option>
                      <option value="Supervisor">Supervisor</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Shift *
                    </label>
                    <select
                      value={formData.shift}
                      onChange={(e) => setFormData({...formData, shift: e.target.value})}
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500"
                    >
                      <option value="Morning">Morning</option>
                      <option value="Evening">Evening</option>
                      <option value="Night">Night</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-6 py-3 rounded-lg transition"
                  >
                    {editingEmployee ? 'Update Employee' : 'Add Employee'}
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
