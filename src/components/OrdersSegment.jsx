import React, { useEffect, useState } from 'react';
import { api } from '../api';

const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function OrdersSegment() {
  const [orders, setOrders] = useState([]);
  const [retailers, setRetailers] = useState([]);
  const [retailerId, setRetailerId] = useState('');
  const [totalAmount, setTotalAmount] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [ordersData, retailersData] = await Promise.all([api.getOrders(), api.getRetailers()]);
      setOrders(ordersData);
      setRetailers(retailersData);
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
      await api.createOrder({
        retailerId: Number(retailerId),
        totalAmount: Number(totalAmount),
        orderStatus: 'Pending',
      });
      setMessage('Order created successfully.');
      setTotalAmount('');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setError('');
    setMessage('');
    try {
      await api.updateOrderStatus(orderId, newStatus);
      setMessage(`Order #${orderId} status updated to ${newStatus}.`);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (orderId) => {
    setError('');
    setMessage('');
    try {
      await api.deleteOrder(orderId);
      setMessage('Order deleted.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Order Management</h2>
          <p>Create retailer orders and track fulfillment status</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card">
        <h3 className="card-title">Add New Order</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label>Retailer</label>
            <select required value={retailerId} onChange={(e) => setRetailerId(e.target.value)}>
              <option value="">-- Select Retailer --</option>
              {retailers.map((r) => (
                <option key={r.retailerId} value={r.retailerId}>
                  #{r.retailerId} - {r.shopName} ({r.retailerName})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Total Amount ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              placeholder="0.00"
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Create Order
          </button>
        </form>
      </div>

      <div className="card">
        <h3 className="card-title">Order List ({orders.length})</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Retailer</th>
                <th>Shop</th>
                <th>Order Date</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan="7">No orders found.</td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.orderId}>
                    <td>#{o.orderId}</td>
                    <td>{o.retailerName} (#{o.retailerId})</td>
                    <td>{o.shopName}</td>
                    <td>{o.orderDate ? new Date(o.orderDate).toLocaleString() : '-'}</td>
                    <td><strong>${Number(o.totalAmount).toFixed(2)}</strong></td>
                    <td>
                      <select
                        value={o.orderStatus}
                        onChange={(e) => handleStatusChange(o.orderId, e.target.value)}
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="actions-cell">
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(o.orderId)}>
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
