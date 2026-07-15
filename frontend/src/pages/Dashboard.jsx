import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import QueueCard from '../components/QueueCard';

const Dashboard = () => {
    const [queues, setQueues] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchQueues = async () => {
            try {
                const response = await api.get('/services/');
                setQueues(response.data);
            } catch (error) {
                console.error("Failed to fetch queues", error);
                setError("Failed to load services. Please try again later.");
            }
        };

        fetchQueues();
    }, []);

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Available Services</h1>
            {error && <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400">{error}</div>}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {queues.map(queue => (
                    <QueueCard key={queue.id} queue={queue} />
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
