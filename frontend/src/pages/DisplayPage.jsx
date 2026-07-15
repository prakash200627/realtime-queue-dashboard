import React, { useEffect, useState } from 'react';
import { api } from '../api.js';
import { socket } from '../socket.js';

export function DisplayPage() {
  const [serving, setServing] = useState([]);

  async function refreshServing() {
    const res = await api.getServingTokens();
    setServing(res.data);
  }

  useEffect(() => {
    refreshServing();

    function handleAnyChange() {
      refreshServing();
    }

    socket.on('token:called', handleAnyChange);
    socket.on('token:updated', handleAnyChange);
    socket.on('queue:reset', handleAnyChange);

    return () => {
      socket.off('token:called', handleAnyChange);
      socket.off('token:updated', handleAnyChange);
      socket.off('queue:reset', handleAnyChange);
    };
  }, []);

  return (
    <div className="display-page">
      <h1>Now Serving</h1>
      <div className="display-grid">
        {serving.length === 0 ? (
          <div className="display-card">
            <div className="display-token">--</div>
            <div className="display-counter">No tokens</div>
          </div>
        ) : (
          serving.map((t) => (
            <div key={t._id} className="display-card">
              <div className="display-token">{t.tokenNumber}</div>
              <div className="display-counter">
                Counter {t.counter?.number} — {t.counter?.name}
              </div>
              <div className="display-service">{t.service?.name}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}


