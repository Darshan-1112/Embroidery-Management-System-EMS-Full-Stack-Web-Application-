import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { inventory } from '../api/client'

export default function Inventory() {
  const [threadList, setThreadList] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingThread, setEditingThread] = useState(null)
  const [formData, setFormData] = useState({
    id: '',
    colorCode: '',
    colorName: '',
    brand: '',
    conesInStock: '',
    minStock: '',
    pricePerCone: ''
  })

  useEffect(() => {
    loadInventory()
  }, [])

  const loadInventory = async () => {
    try {
      setLoading(true)
      const response = await inventory.getAll()
      setThreadList(response.data || [])
    } catch (error) {
      console.error('Failed to load inventory:', error)
      toast.error('Failed to load inventory')
    } finally {
      setLoading(false)
    }
  }

  const handleAdjustStock = async (id, change) => {
    try {
      await inventory.adjustStock(id, change)
      toast.success('Stock adjusted successfully!')
      loadInventory()
    } catch (error) {
      console.error('Failed to adjust stock:', error)
      toast.error('Failed to adjust stock')
    }
  }

  const handleDelete = async (id) => {
    try {
      await inventory.delete(id)
      toast.success('Thread deleted successfully!')
      loadInventory()
    } catch (error) {
      console.error('Failed to delete thread:', error)
      toast.error('Failed to delete thread')
    }
  }

  const handleEdit = (thread) => {
    setEditingThread(thread)
    setFormData({
      id: thread.id,
      colorCode: thread.colorCode,
      colorName: thread.colorName,
      brand: thread.brand || '',
      conesInStock: thread.conesInStock,
      minStock: thread.minStock,
      pricePerCone: thread.pricePerCone
    })
    setShowModal(true)
  }

  const handleSaveThread = async (e) => {
    e.preventDefault()
    try {
      const threadData = {
        id: formData.id,
        colorCode: formData.colorCode,
        colorName: formData.colorName,
        brand: formData.brand,
        conesInStock: parseInt(formData.conesInStock),
        minStock: parseInt(formData.minStock),
        pricePerCone: parseFloat(formData.pricePerCone)
      }

      if (editingThread) {
        await inventory.update(editingThread.id, threadData)
        toast.success('Thread updated successfully!')
      } else {
        await inventory.create(threadData)
        toast.success('Thread created successfully!')
      }
      
      setShowModal(false)
      setEditingThread(null)
      setFormData({
        id: '',
        colorCode: '',
        colorName: '',
        brand: '',
        conesInStock: '',
        minStock: '',
        pricePerCone: ''
      })
      loadInventory()
    } catch (error) {
      console.error('Failed to save thread:', error)
      toast.error('Failed to save thread')
    }
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingThread(null)
    setFormData({
      id: '',
      colorCode: '',
      colorName: '',
      brand: '',
      conesInStock: '',
      minStock: '',
      pricePerCone: ''
    })
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const totalValue = threadList.reduce((sum, t) => sum + (t.conesInStock * t.pricePerCone), 0)
  const lowStockItems = threadList.filter(t => t.conesInStock <= t.minStock)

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
          + Add Thread
        </button>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div className="bg-red-900 border border-red-800 rounded-lg p-3 mb-3 flex items-center gap-2">
          <span className="text-lg">⚠️</span>
          <div>
            <p className="text-red-200 text-sm font-semibold">Low stock: {lowStockItems.map(t => t.colorName).join(', ')}</p>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3 mb-4">
        <div className="relative">
          <span className="absolute left-3 top-2.5 text-gray-500">🔍</span>
          <input
            type="text"
            placeholder="Search threads..."
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-800">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Color Code</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Color Name</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Brand</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Stock</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Min Stock</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Alert</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Price/Cone</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Total Value</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Adjust</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {threadList.map((thread) => {
              const isLowStock = thread.conesInStock <= thread.minStock
              const totalValue = thread.conesInStock * thread.pricePerCone

              return (
                <tr key={thread.id} className={`hover:bg-gray-800 transition ${isLowStock ? 'bg-red-900 bg-opacity-20' : ''}`}>
                  <td className="px-3 py-2 whitespace-nowrap text-sm font-medium text-white">
                    {thread.colorCode}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-white">
                    {thread.colorName}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                    {thread.brand}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span className={`text-sm font-semibold ${
                      isLowStock ? 'text-red-400' : 'text-green-400'
                    }`}>
                      {thread.conesInStock} cones
                    </span>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                    {thread.minStock}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {isLowStock ? (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-600 text-white">
                        Low Stock
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-600 text-white">
                        OK
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                    ₹{thread.pricePerCone}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm font-medium text-white">
                    ₹{totalValue.toLocaleString()}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm">
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleAdjustStock(thread.id, -10)}
                        className="bg-red-600 hover:bg-red-700 text-white w-7 h-7 rounded text-xs"
                        title="Remove 10"
                      >
                        -
                      </button>
                      <button
                        onClick={() => handleAdjustStock(thread.id, 10)}
                        className="bg-green-600 hover:bg-green-700 text-white w-7 h-7 rounded text-xs"
                        title="Add 10"
                      >
                        +10
                      </button>
                    </div>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm">
                    <div className="flex gap-1">
                      <button 
                        onClick={() => handleEdit(thread)}
                        className="bg-gray-700 hover:bg-gray-600 text-white px-2 py-1 rounded text-xs"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDelete(thread.id)}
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

      {/* Add/Edit Thread Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-yellow-500">
                  {editingThread ? 'Edit Thread' : 'Add New Thread'}
                </h3>
                <button 
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSaveThread} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Thread ID *
                    </label>
                    <input
                      type="text"
                      name="id"
                      value={formData.id}
                      onChange={handleInputChange}
                      required
                      disabled={!!editingThread}
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent disabled:opacity-50"
                      placeholder="e.g., THR-001"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Color Code *
                    </label>
                    <input
                      type="text"
                      name="colorCode"
                      value={formData.colorCode}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="e.g., #FF5733"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Color Name *
                    </label>
                    <input
                      type="text"
                      name="colorName"
                      value={formData.colorName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter color name"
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
                      Cones in Stock *
                    </label>
                    <input
                      type="number"
                      name="conesInStock"
                      value={formData.conesInStock}
                      onChange={handleInputChange}
                      required
                      min="0"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter quantity"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Minimum Stock *
                    </label>
                    <input
                      type="number"
                      name="minStock"
                      value={formData.minStock}
                      onChange={handleInputChange}
                      required
                      min="0"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter minimum stock"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Price per Cone *
                    </label>
                    <input
                      type="number"
                      name="pricePerCone"
                      value={formData.pricePerCone}
                      onChange={handleInputChange}
                      required
                      min="0"
                      step="0.01"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter price"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-6 py-3 rounded-lg transition"
                  >
                    {editingThread ? 'Update Thread' : 'Add Thread'}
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
