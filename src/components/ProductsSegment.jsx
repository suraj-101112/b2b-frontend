import React, { useEffect, useState } from 'react';
import { api } from '../api';

const EMPTY_FORM = {
  productName: '',
  category: '',
  description: '',
  price: '',
  supplierId: '',
};

export default function ProductsSegment() {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [prodData, supData] = await Promise.all([api.getProducts(), api.getSuppliers()]);
      setProducts(prodData);
      setSuppliers(supData);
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
    const payload = {
      productName: form.productName.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      price: Number(form.price || 0),
      supplierId: form.supplierId ? Number(form.supplierId) : null,
    };

    try {
      if (editingId) {
        await api.updateProduct(editingId, payload);
        setMessage('Product updated successfully.');
      } else {
        await api.createProduct(payload);
        setMessage('Product added successfully.');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (product) => {
    setEditingId(product.productId);
    setForm({
      productName: product.productName || '',
      category: product.category || '',
      description: product.description || '',
      price: product.price ?? '',
      supplierId: product.supplierId ?? '',
    });
  };

  const handleDelete = async (id) => {
    setError('');
    setMessage('');
    try {
      await api.deleteProduct(id);
      setMessage('Product deleted.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const supplierName = (id) => {
    const match = suppliers.find((s) => s.supplierId === id);
    return match ? `${match.companyName} (#${id})` : id ? `#${id}` : '-';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Product Management</h2>
          <p>Catalog items, pricing, categories, and supplier links</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card">
        <h3 className="card-title">{editingId ? `Edit Product #${editingId}` : 'Add New Product'}</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label>Product Name</label>
            <input
              required
              value={form.productName}
              onChange={(e) => setForm({ ...form, productName: e.target.value })}
              placeholder="e.g. Barcode Scanner"
            />
          </div>
          <div className="field">
            <label>Category</label>
            <input
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="e.g. Hardware"
            />
          </div>
          <div className="field">
            <label>Price ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="0.00"
            />
          </div>
          <div className="field">
            <label>Supplier</label>
            <select
              value={form.supplierId}
              onChange={(e) => setForm({ ...form, supplierId: e.target.value })}
            >
              <option value="">-- Select Supplier --</option>
              {suppliers.map((s) => (
                <option key={s.supplierId} value={s.supplierId}>
                  {s.companyName} ({s.supplierName})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Description</label>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short description"
            />
          </div>
          <div className="actions-cell">
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Update Product' : 'Add Product'}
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
        <h3 className="card-title">Product List ({products.length})</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Supplier</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan="7">No products found.</td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.productId}>
                    <td>#{p.productId}</td>
                    <td><strong>{p.productName}</strong></td>
                    <td>{p.category}</td>
                    <td>${Number(p.price).toFixed(2)}</td>
                    <td>{supplierName(p.supplierId)}</td>
                    <td>{p.description || '-'}</td>
                    <td className="actions-cell">
                      <button className="btn btn-secondary btn-sm" onClick={() => startEdit(p)}>
                        Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.productId)}>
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
