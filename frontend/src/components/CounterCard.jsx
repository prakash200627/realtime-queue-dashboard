import React from 'react';

const CounterCard = ({ counter, onUpdateStatus, onDelete }) => {
    return (
        <div className={`glass-card rounded-xl p-6 border-l-4 ${counter.is_available ? 'border-l-green-500' : 'border-l-red-500'} relative`}>
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">{counter.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">Avg Service: <span className="font-mono bg-gray-100 px-1 rounded">{counter.avg_service_time}m</span></p>
                </div>
                <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full ring-1 ring-inset ${counter.is_available ? 'bg-green-50 text-green-700 ring-green-600/20' : 'bg-red-50 text-red-700 ring-red-600/20'}`}>
                        {counter.is_available ? 'Available' : 'Busy'}
                    </span>
                    {onUpdateStatus && (
                        <button
                            onClick={() => onUpdateStatus(counter)}
                            className="text-xs text-blue-600 hover:text-blue-800 underline"
                        >
                            Toggle Status
                        </button>
                    )}
                    {onDelete && (
                        <button
                            onClick={() => onDelete(counter.id)}
                            className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 transition-colors"
                            title="Delete Counter"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CounterCard;
