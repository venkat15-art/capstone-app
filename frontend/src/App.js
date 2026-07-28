import React, { useState, useEffect } from 'react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

function App() {
  const [status, setStatus] = useState('Checking...');
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    checkBackend();
    fetchItems();
  }, []);

  const checkBackend = async () => {
    try {
      const res = await fetch(`${API_URL}/`);
      const data = await res.json();
      setStatus(`Connected! ${data.message}`);
    } catch (err) {
      setStatus('Cannot reach backend');
    }
  };

  const fetchItems = async () => {
    try {
      const res = await fetch(`${API_URL}/items`);
      const data = await res.json();
      setItems(data);
    } catch (err) {
      console.error('Failed to fetch items');
    }
  };

  const addItem = async () => {
    if (!name) return;
    try {
      await fetch(`${API_URL}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description })
      });
      setName('');
      setDescription('');
      fetchItems();
    } catch (err) {
      alert('Failed to add item');
    }
  };

  const deleteItem = async (id) => {
    try {
      await fetch(`${API_URL}/items/${id}`, { method: 'DELETE' });
      fetchItems();
    } catch (err) {
      alert('Failed to delete item');
    }
  };

  return (
    <div className="container">
      <h1>Capstone App</h1>
      <div className={`status ${status.includes('Connected') ? 'ok' : 'error'}`}>
        <strong>Backend Status:</strong> {status}
      </div>

      <h2>Add Item</h2>
      <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
      <input placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} />
      <button onClick={addItem}>Add</button>

      <h2>Items from Database</h2>
      <ul>
        {items.length === 0 && <li>No items yet</li>}
        {items.map(item => (
          <li key={item.id}>
            <span><strong>{item.name}</strong> — {item.description}</span>
            <button className="delete-btn" onClick={() => deleteItem(item.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
