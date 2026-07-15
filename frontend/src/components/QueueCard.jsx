import React from 'react';

const QueueCard = ({ queue }) => {
    return (
        <div className="glass-card rounded-xl overflow-hidden p-6 relative group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <svg className="w-12 h-12 text-indigo-600" fill="currentColor" viewBox="0 0 20 20"><path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" /></svg>
            </div>
            <div>
                <dt className="text-sm font-medium text-gray-500 truncate uppercase tracking-wider">
                    {queue.name}
                </dt>

                {queue.now_serving && (
                    <div className="mb-2">
                        <dd className="mt-1 text-3xl font-extrabold text-green-600">
                            {queue.now_serving}
                        </dd>
                        <p className="text-xs text-green-500 font-bold uppercase">
                            Now Serving
                        </p>
                    </div>
                )}

                <dd className="mt-1 text-2xl font-bold text-gray-900">
                    {queue.tickets_waiting || 0}
                </dd>
                <p className="text-xs text-indigo-600 font-medium uppercase">
                    Waiting
                </p>
            </div>
        </div>
    );
};

export default QueueCard;
