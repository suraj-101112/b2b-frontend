import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function InventorySegment() {
  const [inventory, setInventory] = useState([]);
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [mode, setMode] = useState('add');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [invData, prodData] = await Promise.all([api.getInventory(), api.getProducts()]);
      setInventory(invData);
      setProducts(prodData);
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
      if (mode === 'add') {
        await api.addStock(productId, quantity);
        setMessage('Stock added successfully.');
      } else {
        await api.updateStock(productId, quantity);
        setMessage('Stock quantity updated.');
      }
      setQuantity('');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (inventoryId) => {
    setError('');
    setMessage('');
    try {
      await api.deleteInventory(inventoryId);
      setMessage('Inventory record deleted.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Inventory Management</h2>
          <p>Monitor stock levels, add incoming stock, or set exact quantities</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card">
        <h3 className="card-title">{mode === 'add' ? 'Add Stock to Product' : 'Set Exact Stock Quantity'}</h3>
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label>Operation</label>
            <select value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value="add">Add Stock (+)</option>
              <option value="set">Set Exact Stock (=)</option>
            </select>
          </div>
          <div className="field">
            <label>Product</label>
            <select required value={productId} onChange={(e) => setProductId(e.target.value)}>
              <option value="">-- Select Product --</option>
              {products.map((p) => (
                <option key={p.productId} value={p.productId}>
                  #{p.productId} - {p.productName}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>{mode === 'add' ? 'Quantity to Add' : 'New Stock Quantity'}</label>
            <input
              type="number"
              min="0"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 25"
            />
          </div>
          <button type="submit" className="btn btn-primary">
            {mode === 'add' ? 'Add Stock' : 'Update Stock'}
          </button>
        </form>
      </div>

      <div className="card">
        <h3 className="card-title">Inventory List ({inventory.length})</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Inventory ID</th>
                <th>Product ID</th>
                <th>Product Name</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Last Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventory.length === 0 ? (
                <tr>
                  <td colSpan="7">No inventory records found.</td>
                </tr>
              ) : (
                inventory.map((inv) => (
                  <tr key={inv.inventoryId}>
                    <td>#{inv.inventoryId}</td>
                    <td>#{inv.productId}</td>
                    <td><strong>{inv.productName}</strong></td>
                    <td>{inv.category}</td>
                    <td>
                      <span className={`badge ${inv.quantity <= 20 ? 'badge-warning' : 'badge-success'}`}>
                        {inv.quantity}
                      </span>
                    </td>
                    <td>{inv.lastUpdated ? new Date(inv.lastUpdated).toLocaleString() : '-'}</td>
                    <td className="actions-cell">
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(inv.inventoryId)}
                      >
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
