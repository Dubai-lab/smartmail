import { useState, useEffect } from 'react';
import { adminService } from '../../../services/admin';
import type { Payment } from '../../../services/payments';
import '../../../styles/payments.css';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [filteredPayments, setFilteredPayments] = useState<Payment[]>([]);
  const [methodFilter, setMethodFilter] = useState<string>('All Methods');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const allPayments = await adminService.getPayments();
        console.log('Fetched payments:', allPayments);
        setPayments(allPayments);
        setFilteredPayments(allPayments);
      } catch (error) {
        console.error('Failed to fetch payments:', error);
      }
    };
    fetchPayments();
  }, []);

  useEffect(() => {
    let filtered = payments;

    if (methodFilter !== 'All Methods') {
      filtered = filtered.filter(p => p.method === methodFilter);
    }

    if (statusFilter !== 'All Status') {
      filtered = filtered.filter(p => p.status === statusFilter);
    }

    setFilteredPayments(filtered);
  }, [payments, methodFilter, statusFilter]);

  const totalRevenue = filteredPayments.filter(p => p.status === 'SUCCESS').reduce((s, p) => s + p.amount, 0);
  const momoPayments = filteredPayments.filter(p => p.method === 'MOMO').length;
  const cardPayments = filteredPayments.filter(p => p.method === 'CARD').length;
  const pendingTransactions = filteredPayments.filter(p => p.status === 'PENDING').length;

  const exportToCSV = () => {
    const headers = ['User', 'Plan', 'Amount', 'Method', 'Status', 'Transaction ID', 'Date'];
    const csvContent = [
      headers.join(','),
      ...filteredPayments.map(p => [
        p.user?.email || 'N/A',
        p.plan?.name || 'N/A',
        p.amount,
        p.method,
        p.status,
        p.transactionId || 'N/A',
        new Date(p.createdAt).toLocaleDateString()
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'payments.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="admin-payments-page">
      <h2>Payments Management</h2>
      <p className="subtitle">Monitor and manage all user transactions.</p>

      {/* --- Overview Cards --- */}
      <div className="payments-summary">
        <div className="summary-card">
          <h3>Total Revenue</h3>
          <p>${totalRevenue.toFixed(2)}</p>
        </div>
        <div className="summary-card">
          <h3>MoMo Payments</h3>
          <p>{momoPayments}</p>
        </div>
        <div className="summary-card">
          <h3>Card Payments</h3>
          <p>{cardPayments}</p>
        </div>
        <div className="summary-card">
          <h3>Pending Transactions</h3>
          <p>{pendingTransactions}</p>
        </div>
      </div>

      {/* --- Filters --- */}
      <div className="filters-bar">
        <select
          className="filter-select"
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
        >
          <option>All Methods</option>
          <option>MOMO</option>
          <option>CARD</option>
        </select>
        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option>All Status</option>
          <option>SUCCESS</option>
          <option>PENDING</option>
          <option>FAILED</option>
        </select>
        <button className="btn-outline small" onClick={exportToCSV}>Export CSV</button>
      </div>

      {/* --- Transactions Table --- */}
      <div className="payments-table">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Plan</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Transaction ID</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {filteredPayments.map((p) => (
              <tr key={p.id}>
                <td>{p.user?.email || 'N/A'}</td>
                <td>{p.plan?.name || 'N/A'}</td>
                <td>${p.amount}</td>
                <td>{p.method}</td>
                <td>
                  <span
                    className={`status-badge ${
                      p.status === 'SUCCESS'
                        ? 'success'
                        : p.status === 'PENDING'
                        ? 'pending'
                        : 'failed'
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                <td>{p.transactionId || 'N/A'}</td>
                <td>{new Date(p.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
