import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import QueueCard from '../components/QueueCard';
import TicketCard from '../components/TicketCard';
import CounterCard from '../components/CounterCard';
import { socket } from '../socket';

const CustomerDashboard = () => {
    const [queues, setQueues] = useState([]);
    const [counters, setCounters] = useState([]);
    const [myTicket, setMyTicket] = useState(null);
    const [selectedQueue, setSelectedQueue] = useState('');
    const [priority, setPriority] = useState('NORMAL');
    // const [socket, setSocket] = useState(null);

    useEffect(() => {
        fetchQueues();
        fetchMyTicket();
        fetchCounters();

        const handleQueueUpdate = () => {
            fetchQueues();
            fetchMyTicket();
        };

        const handleTicketUpdate = (ticket) => {
            // Using functional update to avoid dependency on myTicket state for this check if possible, 
            // or just let it re-run.
            // But simpler: just update ticket if it matches or is new.
            setMyTicket((prevTicket) => {
                if (prevTicket && ticket.id === prevTicket.id) {
                    return ticket;
                }
                return prevTicket;
            });
            fetchQueues(); // Also update queues as counts change
        };

        const handleCounterUpdate = () => {
            fetchCounters();
        };

        socket.on('queue_update', handleQueueUpdate);
        socket.on('ticket_update', handleTicketUpdate);
        socket.on('counter_update', handleCounterUpdate);

        return () => {
            socket.off('queue_update', handleQueueUpdate);
            socket.off('ticket_update', handleTicketUpdate);
            socket.off('counter_update', handleCounterUpdate);
        };
    }, []); // Removed myTicket dependency to avoid re-binding constantly. logic updated to use functional state updates.

    const fetchQueues = async () => {
        try {
            const res = await api.get('/queues');
            setQueues(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchCounters = async () => {
        try {
            const res = await api.get('/counters');
            setCounters(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchMyTicket = async () => {
        try {
            const res = await api.get('/tickets/me');
            setMyTicket(res.data);
        } catch (err) {
            setMyTicket(null);
        }
    };

    const handleGenerateTicket = async (e) => {
        e.preventDefault();
        if (!selectedQueue) return;
        try {
            const res = await api.post('/tickets', {
                queue_id: selectedQueue,
                priority: priority
            });
            setMyTicket(res.data);
            fetchQueues();
        } catch (err) {
            alert('Failed to generate ticket');
        }
    };

    return (
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Customer Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Generate Ticket Section */}
                {!myTicket ? (
                    <div className="bg-white shadow rounded-lg p-6">
                        <h2 className="text-xl font-semibold mb-4">Join a Queue</h2>
                        <form onSubmit={handleGenerateTicket}>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">Select Service</label>
                                <select
                                    className="block w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                    value={selectedQueue}
                                    onChange={(e) => setSelectedQueue(e.target.value)}
                                    required
                                >
                                    <option value="">-- Select --</option>
                                    {queues.map(q => (
                                        <option key={q.id} value={q.id}>{q.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">Priority</label>
                                <select
                                    className="block w-full bg-gray-200 border border-gray-200 text-gray-700 py-3 px-4 pr-8 rounded leading-tight focus:outline-none focus:bg-white focus:border-gray-500"
                                    value={priority}
                                    onChange={(e) => setPriority(e.target.value)}
                                >
                                    <option value="NORMAL">Normal</option>
                                    <option value="VIP">VIP</option>
                                </select>
                            </div>
                            <button
                                type="submit"
                                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                            >
                                Generate Ticket
                            </button>
                        </form>
                    </div>
                ) : (
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Your Ticket</h2>
                        <TicketCard ticket={myTicket} />
                    </div>
                )}

                {/* Queue Status Section */}
                <div>
                    <h2 className="text-xl font-semibold mb-4">Current Queue Status</h2>
                    <div className="space-y-4 mb-8">
                        {queues.map(queue => (
                            <QueueCard key={queue.id} queue={queue} />
                        ))}
                    </div>

                    <h2 className="text-xl font-semibold mb-4">Active Counters</h2>
                    <div className="space-y-4">
                        {counters.map(counter => (
                            <CounterCard key={counter.id} counter={counter} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerDashboard;
