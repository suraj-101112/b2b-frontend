import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function ReportsSegment() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSummary = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getReportsSummary();
      setSummary(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  if (loading) return <div className="card">Loading reports...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!summary) return null;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Reports & Overview</h2>
          <p>Live summary across products, partners, stock levels, orders, and payments</p>
        </div>
        <button className="btn btn-secondary" onClick={loadSummary}>
          Refresh Report
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{summary.totalProducts}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Suppliers</div>
          <div className="stat-value">{summary.totalSuppliers}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Retailers</div>
          <div className="stat-value">{summary.totalRetailers}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{summary.totalOrders}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Collected Revenue</div>
          <div className="stat-value">${Number(summary.totalCollected || 0).toFixed(2)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Payments</div>
          <div className="stat-value">${Number(summary.totalPendingPayments || 0).toFixed(2)}</div>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <h3 className="card-title">Available Stock Report</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Available Stock</th>
                </tr>
              </thead>
              <tbody>
                {summary.availableStock.length === 0 ? (
                  <tr>
                    <td colSpan="3">No inventory records found.</td>
                  </tr>
                ) : (
                  summary.availableStock.map((item) => (
                    <tr key={item.productId}>
                      <td>{item.productName}</td>
                      <td>{item.category}</td>
                      <td>
                        <span className={`badge ${item.quantity <= 20 ? 'badge-warning' : 'badge-success'}`}>
                          {item.quantity} units
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Payment Report</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Order</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {summary.payments.length === 0 ? (
                  <tr>
                    <td colSpan="5">No payments recorded.</td>
                  </tr>
                ) : (
                  summary.payments.map((p) => (
                    <tr key={p.paymentId}>
                      <td>#{p.paymentId}</td>
                      <td>Order #{p.orderId}</td>
                      <td>${Number(p.amount).toFixed(2)}</td>
                      <td>{p.paymentMethod}</td>
                      <td>
                        <span
                          className={`badge ${
                            p.paymentStatus === 'Completed' || p.paymentStatus === 'Paid'
                              ? 'badge-success'
                              : p.paymentStatus === 'Failed'
                              ? 'badge-danger'
                              : 'badge-warning'
                          }`}
                        >
                          {p.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
