import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { orders, designs as designsApi, machines as machinesApi } from '../api/client'

export default function Orders() {
  const [orderList, setOrderList] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingOrder, setEditingOrder] = useState(null)
  const [designs, setDesigns] = useState([])
  const [machines, setMachines] = useState([])
  const [formData, setFormData] = useState({
    clientName: '',
    designId: '',
    machineId: '',
    targetQty: '',
    completedQty: 0,
    ratePer1k: '',
    status: 'Pending',
    priority: 'Medium',
    deadline: '',
    notes: ''
  })

  useEffect(() => {
    loadOrders()
    loadDesignsAndMachines()
  }, [page, search, statusFilter])

  const loadDesignsAndMachines = async () => {
    try {
      const [designsResponse, machinesResponse] = await Promise.all([
        designsApi.getAll(),
        machinesApi.getAll()
      ])
      
      setDesigns(designsResponse.data || [])
      setMachines(machinesResponse.data || [])
    } catch (error) {
      console.error('Failed to load designs/machines:', error)
      toast.error('Failed to load designs/machines')
    }
  }

  const loadOrders = async () => {
    try {
      setLoading(true)
      console.log('🔄 Loading orders...')
      const response = await orders.getAll(page, search, statusFilter)
      console.log('📦 Orders API Response:', response)
      console.log('📦 Response.data:', response.data)
      
      // Handle different response structures
      const ordersData = response.data.data || response.data.items || response.data || []
      console.log('📋 Extracted orders:', ordersData)
      
      setOrderList(ordersData)
      setTotalPages(response.data.totalPages || 1)
      console.log('✅ Orders loaded:', ordersData.length, 'orders')
    } catch (error) {
      console.error('❌ Failed to load orders:', error)
      console.error('❌ Error response:', error.response)
      setOrderList([])
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await orders.delete(id)
      toast.success('Order deleted successfully!')
      loadOrders()
    } catch (error) {
      console.error('Failed to delete order:', error)
      toast.error('Failed to delete order: ' + (error.response?.data?.message || error.message))
    }
  }

  const handleGenerateInvoice = async (id) => {
    try {
      console.log('🧾 Generating invoice for order:', id)
      const response = await orders.generateInvoice(id)
      console.log('✅ Invoice generated:', response.data)
      
      const invoiceId = response.data.invoice.id
      toast.success(`Invoice ${invoiceId} generated successfully!`)
      
      // Download the PDF
      const pdfUrl = `http://localhost:5000/api/invoices/${invoiceId}/pdf`
      const token = localStorage.getItem('ems_token')
      
      if (token) {
        const pdfResponse = await fetch(pdfUrl, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        const blob = await pdfResponse.blob()
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${invoiceId}.pdf`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
        
        toast.success('PDF downloaded! Check Billing page for invoice.')
      }
      
      loadOrders()
    } catch (error) {
      console.error('❌ Failed to generate invoice:', error)
      console.error('Error response:', error.response?.data)
      toast.error('Failed to generate invoice: ' + (error.response?.data?.message || error.message))
    }
  }

  const handleCreateOrder = async (e) => {
    e.preventDefault()
    try {
      if (editingOrder) {
        await orders.update(editingOrder.id, formData)
        toast.success('Order updated successfully!')
      } else {
        await orders.create(formData)
        toast.success('Order created successfully!')
      }
      
      setShowModal(false)
      setEditingOrder(null)
      setFormData({
        clientName: '',
        designId: '',
        machineId: '',
        targetQty: '',
        completedQty: 0,
        ratePer1k: '',
        status: 'Pending',
        priority: 'Medium',
        deadline: '',
        notes: ''
      })
      loadOrders()
    } catch (error) {
      console.error('Failed to save order:', error)
      toast.error('Failed to save order: ' + (error.response?.data?.message || error.message))
    }
  }

  const handleEdit = (order) => {
    setEditingOrder(order)
    setFormData({
      clientName: order.clientName,
      designId: order.designId || '',
      machineId: order.machineId || '',
      targetQty: order.targetQty,
      completedQty: order.completedQty,
      ratePer1k: order.ratePer1k,
      status: order.status,
      priority: order.priority,
      deadline: order.deadline ? order.deadline.split('T')[0] : '',
      notes: order.notes || ''
    })
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingOrder(null)
    setFormData({
      clientName: '',
      designId: '',
      machineId: '',
      targetQty: '',
      completedQty: 0,
      ratePer1k: '',
      status: 'Pending',
      priority: 'Medium',
      deadline: '',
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

  const getStatusColor = (status) => {
    const colors = {
      'Pending': 'bg-gray-600',
      'Sampling': 'bg-yellow-600',
      'In Production': 'bg-blue-600',
      'Completed': 'bg-green-600',
      'Cancelled': 'bg-red-600'
    }
    return colors[status] || 'bg-gray-600'
  }

  const getPriorityColor = (priority) => {
    const colors = {
      'High': 'bg-red-600',
      'Medium': 'bg-yellow-600',
      'Low': 'bg-gray-600'
    }
    return colors[priority] || 'bg-gray-600'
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
          + New Order
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3 mb-4">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <span className="absolute left-3 top-2.5 text-gray-500">🔍</span>
            <input
              type="text"
              placeholder="Search orders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            {['All', 'Pending', 'Sampling', 'In Production', 'Completed'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status === 'All' ? '' : status)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition ${
                  (status === 'All' && !statusFilter) || statusFilter === status
                    ? 'bg-yellow-500 text-black'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-800">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Job ID</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Client</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Design</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Qty</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Status</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Priority</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Deadline</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {orderList.map((order) => {
              const completedQty = order.completedQty || 0
              const targetQty = order.targetQty || 1

              return (
                <tr key={order.id} className="hover:bg-gray-800 transition">
                  <td className="px-3 py-2 whitespace-nowrap text-sm font-medium text-white">
                    {order.id}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-white">
                    {order.clientName}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                    {order.design?.name || 'N/A'}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                    {completedQty}/{targetQty}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)} text-white`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(order.priority)} text-white`}>
                      {order.priority}
                    </span>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                    {order.deadline ? new Date(order.deadline).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm">
                    <div className="flex gap-1">
                      <button 
                        onClick={() => handleEdit(order)}
                        className="bg-gray-700 hover:bg-gray-600 text-white px-2 py-1 rounded text-xs"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleGenerateInvoice(order.id)}
                        className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded text-xs"
                      >
                        Invoice
                      </button>
                      <button 
                        onClick={() => handleDelete(order.id)}
                        className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded text-xs"
                      >
                        Del
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 bg-gray-800 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700"
          >
            Previous
          </button>
          
          <div className="flex gap-2">
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i + 1}
                onClick={() => setPage(i + 1)}
                className={`px-4 py-2 rounded-lg ${
                  page === i + 1
                    ? 'bg-yellow-500 text-black font-semibold'
                    : 'bg-gray-800 text-white hover:bg-gray-700'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 bg-gray-800 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700"
          >
            Next
          </button>
        </div>
      )}

      {/* Create Order Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-yellow-500">
                  {editingOrder ? 'Edit Order' : 'Create New Order'}
                </h3>
                <button 
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleCreateOrder} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Client Name *
                    </label>
                    <input
                      type="text"
                      name="clientName"
                      value={formData.clientName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter client name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Design *
                    </label>
                    <select
                      name="designId"
                      value={formData.designId}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    >
                      <option value="">Select design</option>
                      {designs.map(design => (
                        <option key={design.id} value={design.id}>{design.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Machine (Optional)
                    </label>
                    <select
                      name="machineId"
                      value={formData.machineId}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    >
                      <option value="">No machine assigned</option>
                      {machines.map(machine => (
                        <option key={machine.id} value={machine.id}>{machine.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Target Quantity *
                    </label>
                    <input
                      type="number"
                      name="targetQty"
                      value={formData.targetQty}
                      onChange={handleInputChange}
                      required
                      min="1"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter quantity"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Completed Quantity
                    </label>
                    <input
                      type="number"
                      name="completedQty"
                      value={formData.completedQty}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter completed quantity"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Rate per 1000 stitches *
                    </label>
                    <input
                      type="number"
                      name="ratePer1k"
                      value={formData.ratePer1k}
                      onChange={handleInputChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter rate"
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
                      <option value="Pending">Pending</option>
                      <option value="Sampling">Sampling</option>
                      <option value="In Production">In Production</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Priority
                    </label>
                    <select
                      name="priority"
                      value={formData.priority}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Deadline
                    </label>
                    <input
                      type="date"
                      name="deadline"
                      value={formData.deadline}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Notes
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    placeholder="Enter any additional notes"
                  ></textarea>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-6 py-3 rounded-lg transition"
                  >
                    {editingOrder ? 'Update Order' : 'Create Order'}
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
