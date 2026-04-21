import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const AdminDashboard = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const user = localStorage.getItem("user");
        if (!user) {
            navigate('/login');
        }
    }, [navigate]);

    const users = [
        { id: 1, name: 'John Doe', role: 'Driver', status: 'Active' },
        { id: 2, name: 'Jane Smith', role: 'Passenger', status: 'Inactive' },
        { id: 3, name: 'Alice Johnson', role: 'Driver', status: 'Active' },
    ];

    const stats = [
        { title: 'Total Users', value: '1,234', change: '+12%' },
        { title: 'Active Rides', value: '56', change: '+5%' },
        { title: 'Revenue', value: '$12,345', change: '+8%' },
    ];

    return (
        <div className="flex h-screen bg-gray-100">
            <Sidebar role="ADMIN" />
            <div className="flex-1 flex flex-col ml-64">
                <Topbar />
                <main className="flex-1 p-8 mt-16 overflow-y-auto">
                    <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        {stats.map((stat, index) => (
                            <div key={index} className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                                <h3 className="text-gray-500 text-sm font-medium">{stat.title}</h3>
                                <div className="flex items-end justify-between mt-2">
                                    <span className="text-3xl font-bold text-gray-900">{stat.value}</span>
                                    <span className="text-green-500 text-sm font-medium">{stat.change}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Recent Users Table */}
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100">
                            <h2 className="text-lg font-semibold text-gray-800">Recent Users</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Name</th>
                                        <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Role</th>
                                        <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                                        <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {users.map((user) => (
                                        <tr key={user.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.name}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{user.role}</td>
                                            <td className="px-6 py-4 text-sm">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                                    }`}>
                                                    {user.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-blue-600 hover:text-blue-800 cursor-pointer">Edit</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;
