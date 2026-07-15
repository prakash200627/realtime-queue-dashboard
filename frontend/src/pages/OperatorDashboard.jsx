import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import TicketCard from '../components/TicketCard';
import { socket } from '../socket';

const OperatorDashboard = () => {
    const [counters, setCounters] = useState([]);
    const [selectedCounter, setSelectedCounter] = useState(null);
    const [currentTicket, setCurrentTicket] = useState(null);
    // const [socket, setSocket] = useState(null); // Removed local socket state

    useEffect(() => {
        fetchCounters();

        const handleTicketUpdate = (ticket) => {
            // If ticket is assigned to my counter, update current ticket
            // We need to use the latest state, so we might need refs if we don't want to re-bind
            // But re-binding is fine for now if dependencies are correct.

            // Note: In a real app we might use a ref for selectedCounter to avoid re-binding
            // but here we just rely on the effect dependency.

            if (selectedCounter && ticket.counter && ticket.counter.id === selectedCounter.id) {
                if (ticket.status === 'ASSIGNED' || ticket.status === 'IN_PROGRESS') {
                    setCurrentTicket(ticket);
                } else if (ticket.status === 'COMPLETED') {
                    // Check if the completed ticket was ours
                    // modifying logic slightly to be robust: if we have a ticket and it matches the completed one
                    setCurrentTicket((prevTicket) => {
                        if (prevTicket && prevTicket.id === ticket.id) {
                            return null;
                        }
                        return prevTicket;
                    });
                }
            }
        };

        socket.on('ticket_update', handleTicketUpdate);

        return () => {
            socket.off('ticket_update', handleTicketUpdate);
        };
    }, [selectedCounter]); // We depend on selectedCounter. active ticket updates uses functional state update for safety.

    const fetchCounters = async () => {
        try {
            const res = await api.get('/counters');
            setCounters(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSelectCounter = async (counterId) => {
        const counter = counters.find(c => c.id === parseInt(counterId));
        setSelectedCounter(counter);
        // Fetch active ticket for this counter
        try {
            const res = await api.get(`/tickets/active?counter_id=${counterId}`);
            if (res.data) {
                setCurrentTicket(res.data);
            } else {
                setCurrentTicket(null);
            }
        } catch (err) {
            console.error("Failed to fetch active ticket", err);
            setCurrentTicket(null);
        }
    };

    const handleUpdateStatus = async (status) => {
        if (!currentTicket) return;

        // Optimistic UI Update
        const previousTicket = currentTicket;
        const optimisticTicket = { ...currentTicket, status };

        if (status === 'COMPLETED') {
            setCurrentTicket(null);
        } else {
            setCurrentTicket(optimisticTicket);
        }

        try {
            const res = await api.patch(`/tickets/${previousTicket.id}/status`, { status });
            // If we didn't complete it, update with server data
            if (status !== 'COMPLETED') {
                setCurrentTicket(res.data);
            }
        } catch (err) {
            console.error("Failed to update status", err);
            // Revert changes on error
            setCurrentTicket(previousTicket);
            alert("Failed to update status. Please try again.");
        }
    };

    return (
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Operator Dashboard</h1>

            {!selectedCounter ? (
                <div className="bg-white shadow rounded-lg p-6">
                    <h2 className="text-xl font-semibold mb-4">Select Your Counter</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {counters.map(counter => (
                            <button
                                key={counter.id}
                                onClick={() => handleSelectCounter(counter.id)}
                                className="p-4 border rounded-lg hover:bg-indigo-50 hover:border-indigo-500 focus:outline-none transition-colors"
                            >
                                <span className="block text-lg font-medium">{counter.name}</span>
                                <span className="block text-sm text-gray-500">Service Time: {counter.avg_service_time}m</span>
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="bg-white shadow rounded-lg p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold">Counter: {selectedCounter.name}</h2>
                        <button
                            onClick={() => setSelectedCounter(null)}
                            className="text-sm text-gray-500 hover:text-gray-700"
                        >
                            Change Counter
                        </button>
                    </div>

                    {currentTicket ? (
                        <div>
                            <div className="mb-6">
                                <h3 className="text-lg font-medium mb-2">Current Customer</h3>
                                <TicketCard ticket={currentTicket} />
                            </div>

                            <div className="flex space-x-4">
                                {currentTicket.status === 'ASSIGNED' && (
                                    <button
                                        onClick={() => handleUpdateStatus('IN_PROGRESS')}
                                        className="flex-1 bg-indigo-600 text-white font-bold py-3 px-4 rounded hover:bg-indigo-700 focus:outline-none"
                                    >
                                        Start Service
                                    </button>
                                )}
                                {currentTicket.status === 'IN_PROGRESS' && (
                                    <button
                                        onClick={() => handleUpdateStatus('COMPLETED')}
                                        className="flex-1 bg-green-600 text-white font-bold py-3 px-4 rounded hover:bg-green-700 focus:outline-none"
                                    >
                                        Complete Service
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg">Waiting for assignments...</p>
                            <p className="text-sm text-gray-400 mt-2">The AI agent will automatically assign the next ticket.</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default OperatorDashboard;
