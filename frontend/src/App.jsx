import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './routes/ProtectedRoute';
import Login from './pages/Login';
import CustomerDashboard from './pages/CustomerDashboard';
import OperatorDashboard from './pages/OperatorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { useAuth } from './context/AuthContext';

const HomeRedirect = () => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" />;

    if (user.role === 'admin') return <Navigate to="/admin" />;
    if (user.role === 'operator') return <Navigate to="/operator" />;
    return <Navigate to="/customer" />;
};

import { Toaster } from 'react-hot-toast';

function App() {
    return (
        <Router>
            <AuthProvider>
                <div className="min-h-screen bg-gray-50 flex flex-col">
                    <Toaster position="top-right" />
                    <Navbar />
                    <main className="flex-grow">
                        <Routes>
                            {/* Public Routes */}
                            <Route path="/login" element={<Login />} />

                            {/* Protected Routes */}
                            <Route element={<ProtectedRoute />}>
                                <Route path="/" element={<HomeRedirect />} />
                            </Route>

                            <Route element={<ProtectedRoute allowedRoles={['customer', 'admin']} />}>
                                <Route path="/customer" element={<CustomerDashboard />} />
                            </Route>

                            <Route element={<ProtectedRoute allowedRoles={['operator', 'admin']} />}>
                                <Route path="/operator" element={<OperatorDashboard />} />
                            </Route>

                            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                                <Route path="/admin" element={<AdminDashboard />} />
                            </Route>

                            {/* Catch all */}
                            <Route path="*" element={<Navigate to="/" />} />
                        </Routes>
                    </main>
                </div>
            </AuthProvider>
        </Router>
    );
}

export default App;
