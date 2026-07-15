import React, { useEffect, useState } from 'react';
import { api } from '../api.js';
import { socket } from '../socket.js';

export function OperatorPage() {
  const [services, setServices] = useState([]);
  const [counters, setCounters] = useState([]);
  const [selectedService, setSelectedService] = useState('');
  const [selectedCounter, setSelectedCounter] = useState('');
  const [waiting, setWaiting] = useState([]);
  const [current, setCurrent] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.listServices().then((res) => setServices(res.data));
    api.listCounters().then((res) => setCounters(res.data));
  }, []);

  useEffect(() => {
    if (!selectedService) return;
    api
      .getWaitingTokens(selectedService)
      .then((res) => setWaiting(res.data))
      .catch(() => setError('Failed to load queue'));
  }, [selectedService]);

  useEffect(() => {
    function handleTokenEvents(token) {
      if (!selectedService || token.service?._id !== selectedService) return;
      api.getWaitingTokens(selectedService).then((res) => setWaiting(res.data));
    }

    socket.on('token:created', handleTokenEvents);
    socket.on('token:updated', handleTokenEvents);
    socket.on('queue:reset', () => {
      setWaiting([]);
      setCurrent(null);
    });

    socket.on('token:called', (token) => {
      if (token.service?._id === selectedService) {
        setCurrent(token);
        api.getWaitingTokens(selectedService).then((res) => setWaiting(res.data));
      }
    });

    return () => {
      socket.off('token:created', handleTokenEvents);
      socket.off('token:updated', handleTokenEvents);
      socket.off('queue:reset');
      socket.off('token:called');
    };
  }, [selectedService]);

  async function handleCallNext() {
    if (!selectedService || !selectedCounter) return;
    setError('');
    try {
      const res = await api.callNext(selectedService, selectedCounter);
      setCurrent(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to call next');
    }
  }

  async function handleComplete() {
    if (!current) return;
    try {
      await api.updateTokenStatus(current._id, 'completed');
      setCurrent(null);
    } catch {
      // ignore for now
    }
  }

  return (
    <div className="page">
      <h2>Operator Dashboard</h2>
      <div className="grid two">
        <div className="card">
          <h3>Controls</h3>
          <label>
            Service
            <select
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
            >
              <option value="">Choose a service</option>
              {services.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </label>
          <label>
            Counter
            <select
              value={selectedCounter}
              onChange={(e) => setSelectedCounter(e.target.value)}
            >
              <option value="">Choose a counter</option>
              {counters.map((c) => (
                <option key={c._id} value={c._id}>
                  #{c.number} — {c.name}
                </option>
              ))}
            </select>
          </label>
          <button
            onClick={handleCallNext}
            disabled={!selectedService || !selectedCounter}
          >
            Call Next Token
          </button>
          <button onClick={handleComplete} disabled={!current}>
            Mark Completed
          </button>
          {error && <div className="error">{error}</div>}
        </div>
        <div className="card">
          <h3>Current & Queue</h3>
          <p className="muted">Currently serving:</p>
          {current ? (
            <div className="current-token">
              <div className="big-token">{current.tokenNumber}</div>
              <div>
                Counter:{' '}
                <strong>
                  {current.counter?.number} — {current.counter?.name}
                </strong>
              </div>
            </div>
          ) : (
            <p className="muted">None.</p>
          )}
          <h4>Waiting Queue</h4>
          {waiting.length === 0 ? (
            <p className="muted">No waiting tokens.</p>
          ) : (
            <ul className="list">
              {waiting.map((t) => (
                <li key={t._id}>{t.tokenNumber}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}


