import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import TicketCard from '../components/TicketCard';

const OperatorPanel = () => {
    const [counters, setCounters] = useState([]);
    const [selectedCounterId, setSelectedCounterId] = useState(null);
    const [currentTicket, setCurrentTicket] = useState(null);
    const [waitingTickets, setWaitingTickets] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchCounters = async () => {
            try {
                const response = await api.get('/counters/');
                setCounters(response.data);
                if (response.data.length > 0) {
                    setSelectedCounterId(response.data[0].id);
                }
            } catch (error) {
                console.error("Failed to fetch counters", error);
            }
        };

        fetchCounters();
    }, []);

    const callNext = async () => {
        if (!selectedCounterId) return;
        setLoading(true);
        try {
            // Assuming the operator serves the service associated with the counter
            // For simplicity, we'll just pick the first service of the counter
            const counter = counters.find(c => c.id === parseInt(selectedCounterId));
            if (!counter || !counter.services || counter.services.length === 0) {
                alert("No services assigned to this counter");
                return;
            }

            const serviceId = counter.services[0].id; // Simplification

            const response = await api.post('/tickets/call-next', {
                serviceId,
                counterId: selectedCounterId
            });
            setCurrentTicket(response.data);
        } catch (error) {
            console.error("Failed to call next ticket", error);
            alert(error.response?.data?.message || "Failed to call next ticket");
        } finally {
            setLoading(false);
        }
    };

    const completeTicket = async () => {
        if (!currentTicket) return;
        setLoading(true);
        try {
            const response = await api.patch(`/tickets/${currentTicket.id}/status`, {
                status: 'completed'
            });
            setCurrentTicket(null); // Clear current ticket after completion
            // Automatically try to call next? Or wait for manual trigger?
            // For now, manual.
        } catch (error) {
            console.error("Failed to complete ticket", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Operator Panel</h1>

            <div className="mb-6">
                <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Select Counter</label>
                <select
                    value={selectedCounterId || ''}
                    onChange={(e) => setSelectedCounterId(e.target.value)}
                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white">
                    {counters.map(counter => (
                        <option key={counter.id} value={counter.id}>{counter.name}</option>
                    ))}
                </select>
            </div>

            <div className="flex flex-col items-center justify-center p-6 bg-gray-100 rounded-lg dark:bg-gray-700">
                {currentTicket ? (
                    <div className="w-full max-w-md">
                        <TicketCard ticket={currentTicket} />
                        <button
                            onClick={completeTicket}
                            disabled={loading}
                            className="mt-4 w-full px-5 py-3 text-base font-medium text-center text-white bg-green-700 rounded-lg hover:bg-green-800 focus:ring-4 focus:outline-none focus:ring-green-300 dark:bg-green-600 dark:hover:bg-green-700 dark:focus:ring-green-800">
                            Mark as Completed
                        </button>
                    </div>
                ) : (
                    <div className="text-center">
                        <p className="mb-4 text-gray-600 dark:text-gray-300">No ticket currently being served</p>
                        <button
                            onClick={callNext}
                            disabled={loading || !selectedCounterId}
                            className="px-5 py-3 text-base font-medium text-center text-white bg-blue-700 rounded-lg hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 disabled:opacity-50">
                            Call Next Ticket
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OperatorPanel;
