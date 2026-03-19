import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { designs } from '../api/client'

export default function Designs() {
  const [designList, setDesignList] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingDesign, setEditingDesign] = useState(null)
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    category: 'Floral',
    totalStitches: '',
    numColors: '',
    thumbEmoji: '🎨'
  })

  const categoryIcons = {
    'Floral': '🌸',
    'Logo': '🏢',
    'Border': '💠',
    'Geometric': '⬡',
    'Other': '🎨'
  }

  useEffect(() => {
    loadDesigns()
  }, [])

  const loadDesigns = async () => {
    try {
      setLoading(true)
      const response = await designs.getAll()
      setDesignList(response.data || [])
    } catch (error) {
      console.error('Failed to load designs:', error)
      toast.error('Failed to load designs')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await designs.delete(id)
      toast.success('Design deleted successfully!')
      loadDesigns()
    } catch (error) {
      console.error('Failed to delete design:', error)
      const errorMsg = error.response?.data?.message || 'Failed to delete design'
      toast.error(errorMsg)
    }
  }

  const handleEdit = (design) => {
    setEditingDesign(design)
    setFormData({
      id: design.id,
      name: design.name,
      category: design.category || 'Floral',
      totalStitches: design.totalStitches,
      numColors: design.numColors,
      thumbEmoji: design.thumbEmoji || '🎨'
    })
    setShowModal(true)
  }

  const handleSaveDesign = async (e) => {
    e.preventDefault()
    try {
      const designData = {
        id: formData.id,
        name: formData.name,
        category: formData.category,
        totalStitches: parseInt(formData.totalStitches),
        numColors: parseInt(formData.numColors),
        thumbEmoji: formData.thumbEmoji
      }

      if (editingDesign) {
        await designs.update(editingDesign.id, designData)
        toast.success('Design updated successfully!')
      } else {
        await designs.create(designData)
        toast.success('Design created successfully!')
      }
      
      setShowModal(false)
      setEditingDesign(null)
      setFormData({
        id: '',
        name: '',
        category: 'Floral',
        totalStitches: '',
        numColors: '',
        thumbEmoji: '🎨'
      })
      loadDesigns()
    } catch (error) {
      console.error('Failed to save design:', error)
      const errorMsg = error.response?.data?.message || 'Failed to save design'
      toast.error(errorMsg)
    }
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingDesign(null)
    setFormData({
      id: '',
      name: '',
      category: 'Floral',
      totalStitches: '',
      numColors: '',
      thumbEmoji: '🎨'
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
    return <div className="text-center py-12 text-gray-400">Loading...</div>
  }

  return (
    <div>
      <div className="flex justify-end items-center mb-3">
        <button 
          onClick={() => setShowModal(true)}
          className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-4 py-2 rounded-lg transition text-sm"
        >
          + Add Design
        </button>
      </div>

      {/* Search */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3 mb-4">
        <div className="relative">
          <span className="absolute left-3 top-2.5 text-gray-500">🔍</span>
          <input
            type="text"
            placeholder="Search designs..."
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Designs Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-800">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Design ID</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Name</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Category</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Stitches</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Colors</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Added</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {designList.map((design) => (
              <tr key={design.id} className="hover:bg-gray-800 transition">
                <td className="px-3 py-2 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{design.thumbEmoji || categoryIcons[design.category] || '🎨'}</span>
                    <span className="text-sm font-medium text-white">{design.id}</span>
                  </div>
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-white">
                  {design.name}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                  {design.category}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                  {(design.totalStitches ?? 0).toLocaleString()}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                  {design.numColors}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                  {design.createdAt ? new Date(design.createdAt).toLocaleDateString() : 'N/A'}
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-sm">
                  <div className="flex gap-1">
                    <button 
                      onClick={() => handleEdit(design)}
                      className="bg-gray-700 hover:bg-gray-600 text-white px-2 py-1 rounded text-xs"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(design.id)}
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

      {/* Add/Edit Design Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-yellow-500">
                  {editingDesign ? 'Edit Design' : 'Add New Design'}
                </h3>
                <button 
                  onClick={handleCloseModal}
                  className="text-gray-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSaveDesign} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Design ID *
                    </label>
                    <input
                      type="text"
                      name="id"
                      value={formData.id}
                      onChange={handleInputChange}
                      required
                      disabled={!!editingDesign}
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent disabled:opacity-50"
                      placeholder="e.g., DSN-001"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Design Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter design name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Category *
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                    >
                      <option value="Floral">Floral</option>
                      <option value="Logo">Logo</option>
                      <option value="Border">Border</option>
                      <option value="Geometric">Geometric</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Total Stitches *
                    </label>
                    <input
                      type="number"
                      name="totalStitches"
                      value={formData.totalStitches}
                      onChange={handleInputChange}
                      required
                      min="1"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter total stitches"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Number of Colors *
                    </label>
                    <input
                      type="number"
                      name="numColors"
                      value={formData.numColors}
                      onChange={handleInputChange}
                      required
                      min="1"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="Enter number of colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Emoji Icon
                    </label>
                    <input
                      type="text"
                      name="thumbEmoji"
                      value={formData.thumbEmoji}
                      onChange={handleInputChange}
                      maxLength="10"
                      className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                      placeholder="e.g., 🌸"
                    />
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold px-6 py-3 rounded-lg transition"
                  >
                    {editingDesign ? 'Update Design' : 'Add Design'}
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
