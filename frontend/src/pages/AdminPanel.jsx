import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const AdminPanel = () => {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(false);

    const fetchAnalytics = async () => {
        try {
            const response = await api.get('/admin/analytics');
            setAnalytics(response.data);
        } catch (error) {
            console.error("Failed to fetch analytics", error);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const handleReset = async () => {
        if (!window.confirm("Are you sure you want to reset all queues? This cannot be undone.")) return;

        setLoading(true);
        try {
            await api.post('/admin/reset');
            alert("Queues reset successfully");
            fetchAnalytics();
        } catch (error) {
            console.error("Failed to reset queues", error);
            alert("Failed to reset queues");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Admin Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="p-6 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
                    <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Total Served Today</h5>
                    <p className="font-normal text-4xl text-gray-700 dark:text-gray-400">
                        {analytics ? analytics.servedToday : '...'}
                    </p>
                </div>

                <div className="p-6 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700 flex flex-col justify-center items-center">
                    <h5 className="mb-4 text-xl font-bold tracking-tight text-gray-900 dark:text-white">Emergency Zone</h5>
                    <button
                        onClick={handleReset}
                        disabled={loading}
                        className="px-5 py-2.5 text-sm font-medium text-white bg-red-700 hover:bg-red-800 focus:ring-4 focus:outline-none focus:ring-red-300 rounded-lg text-center dark:bg-red-600 dark:hover:bg-red-700 dark:focus:ring-red-900 disabled:opacity-50">
                        Reset All Queues
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminPanel;
