import { useState, useEffect } from 'react'
import { invoices } from '../api/client'
import toast from 'react-hot-toast'

export default function Invoices() {
  const [invoiceList, setInvoiceList] = useState([])
  const [filteredInvoices, setFilteredInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  useEffect(() => {
    loadInvoices()
  }, [])

  useEffect(() => {
    filterInvoices()
  }, [invoiceList, searchTerm, statusFilter])

  const filterInvoices = () => {
    let filtered = [...invoiceList]

    // Apply status filter
    if (statusFilter !== 'All') {
      filtered = filtered.filter(inv => inv.status === statusFilter)
    }

    // Apply search filter
    if (searchTerm.trim() !== '') {
      const search = searchTerm.toLowerCase()
      filtered = filtered.filter(inv => 
        inv.id.toLowerCase().includes(search) ||
        inv.orderId.toLowerCase().includes(search) ||
        inv.clientName.toLowerCase().includes(search)
      )
    }

    setFilteredInvoices(filtered)
  }

  const loadInvoices = async () => {
    try {
      const response = await invoices.getAll(1, '')
      console.log('📄 Invoices Response:', response.data)
      const invoicesData = response.data.data || []
      console.log('📋 Invoices loaded:', invoicesData.length)
      setInvoiceList(invoicesData)
    } catch (error) {
      console.error('Failed to load invoices:', error)
      toast.error('Failed to load invoices')
      setInvoiceList([])
    } finally {
      setLoading(false)
    }
  }

  const handleMarkPaid = async (id) => {
    try {
      await invoices.markPaid(id)
      toast.success('Invoice marked as paid')
      loadInvoices()
    } catch (error) {
      console.error('Failed to mark as paid:', error)
      toast.error('Failed to mark invoice as paid')
    }
  }

  const handleDownload = async (id) => {
    try {
      const response = await invoices.downloadPdf(id)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${id}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      toast.success('Invoice downloaded successfully')
    } catch (error) {
      console.error('Failed to download PDF:', error)
      toast.error('Failed to download invoice PDF')
    }
  }

  const totalBilled = filteredInvoices.reduce((sum, inv) => sum + inv.amount, 0)
  const totalCollected = filteredInvoices.filter(inv => inv.status === 'Paid').reduce((sum, inv) => sum + inv.amount, 0)
  const totalPending = filteredInvoices.filter(inv => inv.status === 'Unpaid').reduce((sum, inv) => sum + inv.amount, 0)

  if (loading) {
    return <div className="text-center py-12 text-gray-400">Loading...</div>
  }

  return (
    <div>
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
          <div className="text-2xl font-bold text-yellow-500 mb-1">₹{totalBilled.toLocaleString()}</div>
          <div className="text-gray-400 text-xs">Total Billed</div>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
          <div className="text-2xl font-bold text-green-500 mb-1">₹{totalCollected.toLocaleString()}</div>
          <div className="text-gray-400 text-xs">Collected</div>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
          <div className="text-2xl font-bold text-red-500 mb-1">₹{totalPending.toLocaleString()}</div>
          <div className="text-gray-400 text-xs">Pending</div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3 mb-4">
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <span className="absolute left-3 top-2.5 text-gray-500">🔍</span>
            <input
              type="text"
              placeholder="Search by invoice ID, job ID, or client name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm placeholder-gray-500 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            {['All', 'Paid', 'Unpaid'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition ${
                  statusFilter === status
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

      {/* Invoices Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-x-auto">
        {filteredInvoices.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📄</div>
            {invoiceList.length === 0 ? (
              <>
                <p className="text-gray-400 text-lg mb-2">No invoices yet</p>
                <p className="text-gray-500 text-sm">Generate invoices from the Orders page</p>
              </>
            ) : (
              <>
                <p className="text-gray-400 text-lg mb-2">No invoices match your filters</p>
                <p className="text-gray-500 text-sm">Try adjusting your search or filters</p>
              </>
            )}
          </div>
        ) : (
          <table className="min-w-full">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Invoice ID</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Job ID</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Client</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Amount</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Issued</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Due Date</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Status</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-400 uppercase whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredInvoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-800 transition">
                  <td className="px-3 py-2 whitespace-nowrap text-sm font-medium text-yellow-500">
                    {invoice.id}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                    {invoice.orderId}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-white">
                    {invoice.clientName}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm font-semibold text-white">
                    ₹{invoice.amount.toLocaleString()}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                    {new Date(invoice.issuedAt).toLocaleDateString()}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-400">
                    {new Date(invoice.dueDate).toLocaleDateString()}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      invoice.status === 'Paid' ? 'bg-green-600' : 'bg-yellow-600'
                    } text-white`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-sm">
                    <div className="flex items-center gap-2">
                      {invoice.status === 'Unpaid' && (
                        <button
                          onClick={() => handleMarkPaid(invoice.id)}
                          className="text-green-400 hover:text-green-300 text-xs font-medium"
                        >
                          ✓ Mark Paid
                        </button>
                      )}
                      <button
                        onClick={() => handleDownload(invoice.id)}
                        className="text-blue-400 hover:text-blue-300 text-xs"
                      >
                        ⬇ Download
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
