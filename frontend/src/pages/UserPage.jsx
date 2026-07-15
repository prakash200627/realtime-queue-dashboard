import React, { useEffect, useState } from 'react';
import { api } from '../api.js';

export function UserPage() {
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState('');
  const [currentToken, setCurrentToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .listServices()
      .then((res) => setServices(res.data))
      .catch(() => setError('Failed to load services'));
  }, []);

  async function handleTakeToken() {
    if (!selectedService) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.createToken(selectedService);
      setCurrentToken(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create token');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <h2>User — Take a Token</h2>
      <div className="grid two">
        <div className="card">
          <h3>Select Service</h3>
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
          <button onClick={handleTakeToken} disabled={!selectedService || loading}>
            {loading ? 'Generating…' : 'Take Token'}
          </button>
          {error && <div className="error">{error}</div>}
        </div>
        <div className="card">
          <h3>Your Token</h3>
          {currentToken ? (
            <>
              <div className="big-token">{currentToken.tokenNumber}</div>
              <p className="muted">
                Status: <strong>{currentToken.status}</strong>
              </p>
              <p className="muted">
                Show this token number on the display screen.
              </p>
            </>
          ) : (
            <p className="muted">Take a token to see it here.</p>
          )}
        </div>
      </div>
    </div>
  );
}


