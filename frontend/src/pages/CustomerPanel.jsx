import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import TicketCard from '../components/TicketCard';

const CustomerPanel = () => {
    const [services, setServices] = useState([]);
    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(false);
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const response = await api.get('/services/');
                setServices(response.data);
            } catch (error) {
                console.error("Failed to fetch services", error);
            }
        };

        fetchServices();

        // Polling for ticket updates (simple fallback if websockets not fully configured yet on frontend)
        const interval = setInterval(() => {
            if (ticket && ticket.status !== 'completed' && ticket.status !== 'cancelled') {
                // In a real app we'd fetch the specific ticket status here
                // For now relying on manual page refresh or if we implement websockets
            }
        }, 5000);

        return () => clearInterval(interval);

    }, [ticket]);

    const handleCreateTicket = async (serviceId) => {
        setLoading(true);
        try {
            const response = await api.post('/tickets/', { serviceId });
            setTicket(response.data);
        } catch (error) {
            console.error("Failed to create ticket", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Customer Panel</h1>

            {!ticket ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map(service => (
                        <div key={service.id} className="p-6 bg-white border border-gray-200 rounded-lg shadow dark:bg-gray-800 dark:border-gray-700">
                            <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">{service.name}</h5>
                            <button
                                onClick={() => handleCreateTicket(service.id)}
                                disabled={loading}
                                className="inline-flex items-center px-3 py-2 text-sm font-medium text-center text-white bg-blue-700 rounded-lg hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 disabled:opacity-50">
                                {loading ? 'Generating...' : 'Get Ticket'}
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center">
                    <TicketCard ticket={ticket} />
                    <button
                        onClick={() => setTicket(null)}
                        className="mt-4 px-4 py-2 text-sm font-medium text-white bg-gray-600 rounded-lg hover:bg-gray-700">
                        Get Another Ticket
                    </button>
                </div>
            )}
        </div>
    );
};

export default CustomerPanel;
