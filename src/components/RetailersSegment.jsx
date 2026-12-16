import React, { useEffect, useState } from 'react';
import { api } from '../api';

const EMPTY_FORM = {
  retailerName: '',
  shopName: '',
  phone: '',
  email: '',
  address: '',
};

export default function RetailersSegment() {
  const [retailers, setRetailers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadRetailers = async () => {
    try {
      setRetailers(await api.getRetailers());
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadRetailers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      if (editingId) {
        await api.updateRetailer(editingId, form);
        setMessage('Retailer updated successfully.');
      } else {
        await api.createRetailer(form);
        setMessage('Retailer added successfully.');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadRetailers();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (r) => {
    setEditingId(r.retailerId);
    setForm({
      retailerName: r.retailerName || '',
      shopName: r.shopName || '',
      phone: r.phone || '',
      email: r.email || '',
      address: r.address || '',
    });
  };

  const handleDelete = async (id) => {
    setError('');
    setMessage('');
    try {
      await api.deleteRetailer(id);
      setMessage('Retailer deleted.');
      await loadRetailers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Retailer Management</h2>
          <p>Manage B2B retailer accounts, shops, and delivery addresses</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card">
        <h3 className="card-title">{editingId ? `Edit Retailer #${editingId}` : 'Add New Retailer'}</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label>Retailer Name</label>
            <input
              required
              value={form.retailerName}
              onChange={(e) => setForm({ ...form, retailerName: e.target.value })}
              placeholder="Owner / buyer name"
            />
          </div>
          <div className="field">
            <label>Shop Name</label>
            <input
              required
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              placeholder="Retail shop name"
            />
          </div>
          <div className="field">
            <label>Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+1-555-0199"
            />
          </div>
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="buyer@shop.com"
            />
          </div>
          <div className="field">
            <label>Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Store address"
            />
          </div>
          <div className="actions-cell">
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Update Retailer' : 'Add Retailer'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <h3 className="card-title">Retailer List ({retailers.length})</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Retailer Name</th>
                <th>Shop Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {retailers.length === 0 ? (
                <tr>
                  <td colSpan="7">No retailers found.</td>
                </tr>
              ) : (
                retailers.map((r) => (
                  <tr key={r.retailerId}>
                    <td>#{r.retailerId}</td>
                    <td><strong>{r.retailerName}</strong></td>
                    <td>{r.shopName}</td>
                    <td>{r.phone || '-'}</td>
                    <td>{r.email || '-'}</td>
                    <td>{r.address || '-'}</td>
                    <td className="actions-cell">
                      <button className="btn btn-secondary btn-sm" onClick={() => startEdit(r)}>
                        Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.retailerId)}>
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
