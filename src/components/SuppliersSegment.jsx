import React, { useEffect, useState } from 'react';
import { api } from '../api';

const EMPTY_FORM = {
  supplierName: '',
  companyName: '',
  phone: '',
  email: '',
  address: '',
};

export default function SuppliersSegment() {
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadSuppliers = async () => {
    try {
      setSuppliers(await api.getSuppliers());
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      if (editingId) {
        await api.updateSupplier(editingId, form);
        setMessage('Supplier updated successfully.');
      } else {
        await api.createSupplier(form);
        setMessage('Supplier added successfully.');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadSuppliers();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (s) => {
    setEditingId(s.supplierId);
    setForm({
      supplierName: s.supplierName || '',
      companyName: s.companyName || '',
      phone: s.phone || '',
      email: s.email || '',
      address: s.address || '',
    });
  };

  const handleDelete = async (id) => {
    setError('');
    setMessage('');
    try {
      await api.deleteSupplier(id);
      setMessage('Supplier deleted.');
      await loadSuppliers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Supplier Management</h2>
          <p>Manage B2B suppliers, company contacts, and addresses</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card">
        <h3 className="card-title">{editingId ? `Edit Supplier #${editingId}` : 'Add New Supplier'}</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label>Supplier Name</label>
            <input
              required
              value={form.supplierName}
              onChange={(e) => setForm({ ...form, supplierName: e.target.value })}
              placeholder="Contact person"
            />
          </div>
          <div className="field">
            <label>Company Name</label>
            <input
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              placeholder="Company name"
            />
          </div>
          <div className="field">
            <label>Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+1-555-0100"
            />
          </div>
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="contact@company.com"
            />
          </div>
          <div className="field">
            <label>Address</label>
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Warehouse / office address"
            />
          </div>
          <div className="actions-cell">
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Update Supplier' : 'Add Supplier'}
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
        <h3 className="card-title">Supplier List ({suppliers.length})</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Supplier Name</th>
                <th>Company</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.length === 0 ? (
                <tr>
                  <td colSpan="7">No suppliers found.</td>
                </tr>
              ) : (
                suppliers.map((s) => (
                  <tr key={s.supplierId}>
                    <td>#{s.supplierId}</td>
                    <td><strong>{s.supplierName}</strong></td>
                    <td>{s.companyName}</td>
                    <td>{s.phone || '-'}</td>
                    <td>{s.email || '-'}</td>
                    <td>{s.address || '-'}</td>
                    <td className="actions-cell">
                      <button className="btn btn-secondary btn-sm" onClick={() => startEdit(s)}>
                        Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.supplierId)}>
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
