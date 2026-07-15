import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import CounterCard from '../components/CounterCard';
import QueueCard from '../components/QueueCard';

const AdminDashboard = () => {
    const [queues, setQueues] = useState([]);
    const [counters, setCounters] = useState([]);
    const [newQueue, setNewQueue] = useState('');
    const [newCounter, setNewCounter] = useState({ name: '', avg_service_time: 1 });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [qRes, cRes] = await Promise.all([
                api.get('/queues'),
                api.get('/counters')
            ]);
            setQueues(qRes.data);
            setCounters(cRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreateQueue = async (e) => {
        e.preventDefault();
        try {
            await api.post('/queues', { name: newQueue });
            setNewQueue('');
            fetchData();
        } catch (err) {
            alert('Failed to create queue');
        }
    };

    const handleCreateCounter = async (e) => {
        e.preventDefault();
        try {
            await api.post('/counters', newCounter);
            setNewCounter({ name: '', avg_service_time: 1 });
            fetchData();
        } catch (err) {
            alert('Failed to create counter');
        }
    };

    const handleDeleteCounter = async (id) => {
        if (!window.confirm('Are you sure you want to delete this counter?')) return;
        try {
            await api.delete(`/counters/${id}`);
            fetchData();
        } catch (err) {
            console.error("Failed to delete counter", err);
            alert('Failed to delete counter');
        }
    };

    return (
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Queues Management */}
                <div className="space-y-6">
                    <div className="bg-white shadow rounded-lg p-6">
                        <h2 className="text-xl font-semibold mb-4">Manage Queues</h2>
                        <form onSubmit={handleCreateQueue} className="flex gap-2 mb-4">
                            <input
                                type="text"
                                className="flex-1 appearance-none border rounded py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                placeholder="Queue Name"
                                value={newQueue}
                                onChange={(e) => setNewQueue(e.target.value)}
                                required
                            />
                            <button
                                type="submit"
                                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
                            >
                                Add
                            </button>
                        </form>
                        <div className="space-y-4">
                            {queues.map(q => (
                                <QueueCard key={q.id} queue={q} />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Counters Management */}
                <div className="space-y-6">
                    <div className="bg-white shadow rounded-lg p-6">
                        <h2 className="text-xl font-semibold mb-4">Manage Counters</h2>
                        <form onSubmit={handleCreateCounter} className="space-y-3 mb-4">
                            <input
                                type="text"
                                className="w-full appearance-none border rounded py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                placeholder="Counter Name"
                                value={newCounter.name}
                                onChange={(e) => setNewCounter({ ...newCounter, name: e.target.value })}
                                required
                            />
                            <div className="flex gap-2 items-center">
                                <label className="text-sm text-gray-600">Avg Service Time (min):</label>
                                <input
                                    type="number"
                                    className="w-20 appearance-none border rounded py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                                    value={newCounter.avg_service_time}
                                    onChange={(e) => setNewCounter({ ...newCounter, avg_service_time: parseFloat(e.target.value) })}
                                    required
                                />
                                <button
                                    type="submit"
                                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
                                >
                                    Add Counter
                                </button>
                            </div>
                        </form>
                        <div className="space-y-4">
                            {counters.map(c => (
                                <CounterCard key={c.id} counter={c} onDelete={handleDeleteCounter} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
