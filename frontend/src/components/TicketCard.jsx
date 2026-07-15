import React from 'react';

const TicketCard = ({ ticket }) => {
    const getStatusColor = (status) => {
        switch (status) {
            case 'WAITING': return 'bg-yellow-100 text-yellow-800';
            case 'ASSIGNED': return 'bg-blue-100 text-blue-800';
            case 'IN_PROGRESS': return 'bg-purple-100 text-purple-800';
            case 'COMPLETED': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="bg-white shadow rounded-lg p-6 mb-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Ticket #{ticket.token_number}</h3>
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(ticket.status)}`}>
                    {ticket.status}
                </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                    <p className="text-gray-500">Service:</p>
                    <p className="font-semibold">{ticket.queue?.name || 'N/A'}</p>
                </div>
                <div>
                    <p className="text-gray-500">Counter:</p>
                    <p className="font-semibold">{ticket.counter?.name || 'Pending'}</p>
                </div>
                {ticket.predicted_wait_time !== undefined && (
                    <div className="col-span-2 mt-2 p-2 bg-indigo-50 rounded">
                        <p className="text-indigo-700 text-center">
                            Estimated Wait: <span className="font-bold">{Math.ceil(ticket.predicted_wait_time)} mins</span>
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TicketCard;
