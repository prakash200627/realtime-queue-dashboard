import React, { useEffect, useState } from 'react';
import { api } from '../api.js';

export function AdminPage() {
  const [services, setServices] = useState([]);
  const [counters, setCounters] = useState([]);
  const [serviceForm, setServiceForm] = useState({ name: '', code: '' });
  const [counterForm, setCounterForm] = useState({ name: '', number: '' });
  const [analytics, setAnalytics] = useState({ servedToday: 0 });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function refreshAll() {
    api.listServices().then((res) => setServices(res.data));
    api.listCounters().then((res) => setCounters(res.data));
    api.analytics().then((res) => setAnalytics(res.data));
  }

  useEffect(() => {
    refreshAll();
  }, []);

  async function handleCreateService(e) {
    e.preventDefault();
    setError('');
    try {
      await api.createService(serviceForm);
      setServiceForm({ name: '', code: '' });
      refreshAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create service');
    }
  }

  async function handleCreateCounter(e) {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        name: counterForm.name,
        number: Number(counterForm.number)
      };
      await api.createCounter(payload);
      setCounterForm({ name: '', number: '' });
      refreshAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create counter');
    }
  }

  async function handleResetQueues() {
    await api.resetQueues();
    setMessage('Queues reset for today');
    refreshAll();
  }

  return (
    <div className="page">
      <h2>Admin Panel</h2>
      {message && <div className="notice">{message}</div>}
      {error && <div className="error">{error}</div>}
      <div className="grid three">
        <div className="card">
          <h3>Create Service</h3>
          <form onSubmit={handleCreateService} className="form">
            <label>
              Name
              <input
                value={serviceForm.name}
                onChange={(e) =>
                  setServiceForm({ ...serviceForm, name: e.target.value })
                }
              />
            </label>
            <label>
              Code
              <input
                value={serviceForm.code}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    code: e.target.value.toUpperCase()
                  })
                }
              />
            </label>
            <button type="submit" disabled={!serviceForm.name || !serviceForm.code}>
              Create
            </button>
          </form>
          <h4>Existing</h4>
          <ul className="list">
            {services.map((s) => (
              <li key={s._id}>
                {s.name} ({s.code})
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3>Create Counter</h3>
          <form onSubmit={handleCreateCounter} className="form">
            <label>
              Name
              <input
                value={counterForm.name}
                onChange={(e) =>
                  setCounterForm({ ...counterForm, name: e.target.value })
                }
              />
            </label>
            <label>
              Number
              <input
                type="number"
                value={counterForm.number}
                onChange={(e) =>
                  setCounterForm({ ...counterForm, number: e.target.value })
                }
              />
            </label>
            <button
              type="submit"
              disabled={!counterForm.name || !counterForm.number}
            >
              Create
            </button>
          </form>
          <h4>Existing</h4>
          <ul className="list">
            {counters.map((c) => (
              <li key={c._id}>
                #{c.number} — {c.name}
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3>Analytics & Maintenance</h3>
          <p>
            Tokens served today:{' '}
            <strong>{analytics.servedToday ?? 0}</strong>
          </p>
          <button onClick={handleResetQueues}>Reset Queues (Today)</button>
        </div>
      </div>
    </div>
  );
}


