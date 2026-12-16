import React, { useEffect, useState } from 'react';
import { api } from '../api';

const PAYMENT_STATUSES = ['Pending', 'Completed', 'Failed'];

export default function PaymentsSegment() {
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderId, setOrderId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [payData, orderData] = await Promise.all([api.getPayments(), api.getOrders()]);
      setPayments(payData);
      setOrders(orderData);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await api.createPayment({
        orderId: Number(orderId),
        amount: Number(amount),
        paymentMethod: paymentMethod.trim(),
        paymentStatus: 'Pending',
      });
      setMessage('Payment recorded successfully.');
      setAmount('');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (paymentId, status) => {
    setError('');
    setMessage('');
    try {
      await api.updatePaymentStatus(paymentId, status);
      setMessage(`Payment #${paymentId} status updated to ${status}.`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (paymentId) => {
    setError('');
    setMessage('');
    try {
      await api.deletePayment(paymentId);
      setMessage('Payment deleted.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Payment Management</h2>
          <p>Record B2B order payments and update settlement status</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card">
        <h3 className="card-title">Add New Payment</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label>Order</label>
            <select required value={orderId} onChange={(e) => setOrderId(e.target.value)}>
              <option value="">-- Select Order --</option>
              {orders.map((o) => (
                <option key={o.orderId} value={o.orderId}>
                  Order #{o.orderId} - {o.shopName} (${Number(o.totalAmount).toFixed(2)})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Payment Amount ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
            />
          </div>
          <div className="field">
            <label>Payment Method</label>
            <input
              required
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              placeholder="Bank Transfer, UPI, Card..."
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Add Payment
          </button>
        </form>
      </div>

      <div className="card">
        <h3 className="card-title">Payment List ({payments.length})</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Order ID</th>
                <th>Payment Date</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr>
                  <td colSpan="7">No payments found.</td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.paymentId}>
                    <td>#{p.paymentId}</td>
                    <td>Order #{p.orderId}</td>
                    <td>{p.paymentDate ? new Date(p.paymentDate).toLocaleString() : '-'}</td>
                    <td><strong>${Number(p.amount).toFixed(2)}</strong></td>
                    <td>{p.paymentMethod}</td>
                    <td>
                      <select
                        value={p.paymentStatus}
                        onChange={(e) => handleStatusChange(p.paymentId, e.target.value)}
                      >
                        {PAYMENT_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="actions-cell">
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.paymentId)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
