// Mock API Client - Use this temporarily if backend is not running
// This simulates API responses so you can test the frontend

const mockDelay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

const mockUser = {
  employeeId: 1,
  name: 'Administrator',
  email: 'admin@ems.in',
  role: 'Admin',
  shift: 'Morning'
};

const mockStats = {
  orders: { total: 15, active: 5, completed: 10 },
  machines: { total: 3, running: 2, idle: 1 },
  employees: 8,
  inventory: { lowStock: 2 },
  revenue: { total: 125000, pending: 35000 }
};

const mockOrders = [
  {
    id: 'JOB-0001',
    clientName: 'Zara Fashion',
    design: { name: 'Rose Floral Pattern' },
    targetQty: 100,
    completedQty: 75,
    status: 'InProduction',
    deadline: '2025-03-15'
  },
  {
    id: 'JOB-0002',
    clientName: 'H&M Store',
    design: { name: 'Company Logo' },
    targetQty: 50,
    completedQty: 50,
    status: 'Completed',
    deadline: '2025-03-10'
  },
  {
    id: 'JOB-0003',
    clientName: 'Nike Sports',
    design: { name: 'Decorative Border' },
    targetQty: 200,
    completedQty: 0,
    status: 'Pending',
    deadline: '2025-03-20'
  }
];

const mockInvoices = [
  {
    id: 'INV-0001',
    orderId: 'JOB-0001',
    clientName: 'Zara Fashion',
    amount: 45000,
    status: 'Unpaid',
    issuedAt: '2025-03-01',
    dueDate: '2025-03-31'
  },
  {
    id: 'INV-0002',
    orderId: 'JOB-0002',
    clientName: 'H&M Store',
    amount: 25000,
    status: 'Paid',
    issuedAt: '2025-02-15',
    dueDate: '2025-03-15'
  }
];

const mockMachines = [
  {
    id: 'M001',
    name: 'Tajima TFMX-C1501',
    brand: 'Tajima',
    headCount: 15,
    status: 'Running',
    assignedJob: 'JOB-0001',
    rpm: 850,
    stitchToday: 125000
  },
  {
    id: 'M002',
    name: 'Barudan BEVT-Z1501',
    brand: 'Barudan',
    headCount: 15,
    status: 'Running',
    assignedJob: 'JOB-0003',
    rpm: 900,
    stitchToday: 98000
  },
  {
    id: 'M003',
    name: 'ZSK Racer',
    brand: 'ZSK',
    headCount: 12,
    status: 'Idle',
    assignedJob: null,
    rpm: 0,
    stitchToday: 45000
  }
];

const mockThreads = [
  {
    id: 'T001',
    colorCode: 'RAL-3020',
    colorName: 'Traffic Red',
    colorHex: '#CC0605',
    brand: 'Madeira',
    conesInStock: 25,
    minStock: 10,
    pricePerCone: 150.00
  },
  {
    id: 'T002',
    colorCode: 'RAL-5015',
    colorName: 'Sky Blue',
    colorHex: '#2271B3',
    brand: 'Madeira',
    conesInStock: 30,
    minStock: 10,
    pricePerCone: 150.00
  },
  {
    id: 'T003',
    colorCode: 'RAL-1018',
    colorName: 'Zinc Yellow',
    colorHex: '#F8F32B',
    brand: 'Madeira',
    conesInStock: 8,
    minStock: 10,
    pricePerCone: 150.00
  },
  {
    id: 'T004',
    colorCode: 'RAL-9010',
    colorName: 'Pure White',
    colorHex: '#F4F4F4',
    brand: 'Madeira',
    conesInStock: 50,
    minStock: 20,
    pricePerCone: 140.00
  },
  {
    id: 'T005',
    colorCode: 'RAL-9005',
    colorName: 'Jet Black',
    colorHex: '#0A0A0A',
    brand: 'Madeira',
    conesInStock: 40,
    minStock: 20,
    pricePerCone: 140.00
  },
  {
    id: 'T006',
    colorCode: 'RAL-6018',
    colorName: 'Yellow Green',
    colorHex: '#57A639',
    brand: 'Madeira',
    conesInStock: 5,
    minStock: 10,
    pricePerCone: 150.00
  },
  {
    id: 'T007',
    colorCode: 'RAL-4006',
    colorName: 'Traffic Purple',
    colorHex: '#A03472',
    brand: 'Madeira',
    conesInStock: 18,
    minStock: 10,
    pricePerCone: 155.00
  },
  {
    id: 'T008',
    colorCode: 'RAL-2004',
    colorName: 'Pure Orange',
    colorHex: '#F44611',
    brand: 'Madeira',
    conesInStock: 22,
    minStock: 10,
    pricePerCone: 150.00
  }
];

export const mockAuth = {
  login: async (email, password) => {
    await mockDelay();
    if (email === 'admin@ems.in' && password === 'admin123') {
      return { data: { token: 'mock-jwt-token', ...mockUser } };
    }
    throw { response: { data: { message: 'Invalid credentials' } } };
  }
};

export const mockDashboard = {
  getStats: async () => {
    await mockDelay();
    return { data: mockStats };
  }
};

export const mockOrdersApi = {
  getAll: async (page = 1, q = '', status = '') => {
    await mockDelay();
    let filtered = [...mockOrders];
    
    if (q) {
      filtered = filtered.filter(o => 
        o.clientName.toLowerCase().includes(q.toLowerCase()) ||
        o.id.toLowerCase().includes(q.toLowerCase())
      );
    }
    
    if (status) {
      filtered = filtered.filter(o => o.status === status);
    }
    
    return {
      data: {
        data: filtered,
        total: filtered.length,
        page: page,
        perPage: 10,
        totalPages: Math.ceil(filtered.length / 10)
      }
    };
  }
};

export const mockInvoicesApi = {
  getAll: async (page = 1, status = '') => {
    await mockDelay();
    let filtered = [...mockInvoices];
    
    if (status) {
      filtered = filtered.filter(i => i.status === status);
    }
    
    return {
      data: {
        data: filtered,
        total: filtered.length,
        page: page,
        perPage: 10,
        totalPages: Math.ceil(filtered.length / 10)
      }
    };
  },
  
  markPaid: async (id) => {
    await mockDelay();
    const invoice = mockInvoices.find(i => i.id === id);
    if (invoice) {
      invoice.status = 'Paid';
    }
    return { data: invoice };
  },
  
  downloadPdf: async (id) => {
    await mockDelay();
    const blob = new Blob(['Mock PDF Content'], { type: 'application/pdf' });
    return { data: blob };
  }
};

export const mockMachinesApi = {
  getAll: async () => {
    await mockDelay();
    return { data: mockMachines };
  },
  
  updateStatus: async (id, status) => {
    await mockDelay();
    const machine = mockMachines.find(m => m.id === id);
    if (machine) {
      machine.status = status;
      if (status === 'Idle') {
        machine.rpm = 0;
        machine.assignedJob = null;
      }
    }
    return { data: machine };
  }
};

export const mockInventoryApi = {
  getAll: async () => {
    await mockDelay();
    return { data: mockThreads };
  },
  
  adjustStock: async (id, change) => {
    await mockDelay();
    const thread = mockThreads.find(t => t.id === id);
    if (thread) {
      thread.conesInStock = Math.max(0, thread.conesInStock + change);
    }
    return { data: thread };
  }
};
