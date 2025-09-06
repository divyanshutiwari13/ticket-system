import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Monitor, 
  Ticket, 
  Users, 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  XCircle,
  TrendingUp 
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import api from '../lib/api';

interface DashboardStats {
  tickets: {
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
    myTickets: number;
  };
  assets: {
    total: number;
    available: number;
    assigned: number;
    maintenance: number;
    myAssets: number;
  };
  users: {
    total: number;
    active: number;
  };
  recentActivity: Array<{
    id: string;
    type: 'ticket' | 'asset' | 'request';
    message: string;
    timestamp: string;
  }>;
}

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async (): Promise<DashboardStats> => {
      const response = await api.get('/dashboard/stats');
      return response.data;
    },
  });

  const StatCard: React.FC<{
    title: string;
    value: number;
    icon: React.ElementType;
    color: string;
    trend?: number;
  }> = ({ title, value, icon: Icon, color, trend }) => (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {trend !== undefined && (
            <div className="flex items-center mt-2">
              <TrendingUp className={`w-4 h-4 mr-1 ${trend >= 0 ? 'text-green-500' : 'text-red-500'}`} />
              <span className={`text-sm ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {trend >= 0 ? '+' : ''}{trend}% from last month
              </span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-8 h-8 text-white" />
        </div>
      </div>
    </div>
  );

  const ActivityItem: React.FC<{
    activity: DashboardStats['recentActivity'][0];
  }> = ({ activity }) => {
    const getIcon = () => {
      switch (activity.type) {
        case 'ticket':
          return <Ticket className="w-5 h-5 text-blue-500" />;
        case 'asset':
          return <Monitor className="w-5 h-5 text-green-500" />;
        case 'request':
          return <AlertTriangle className="w-5 h-5 text-orange-500" />;
        default:
          return <Clock className="w-5 h-5 text-gray-500" />;
      }
    };

    return (
      <div className="flex items-start space-x-3 py-3">
        <div className="flex-shrink-0 mt-1">
          {getIcon()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-900">{activity.message}</p>
          <p className="text-xs text-gray-500">{new Date(activity.timestamp).toLocaleString()}</p>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600 mt-1">
          Here's what's happening with your IT assets and tickets today.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="My Tickets"
          value={stats?.tickets.myTickets || 0}
          icon={Ticket}
          color="bg-blue-600"
          trend={5}
        />
        <StatCard
          title="My Assets"
          value={stats?.assets.myAssets || 0}
          icon={Monitor}
          color="bg-green-600"
          trend={2}
        />
        <StatCard
          title="Open Tickets"
          value={stats?.tickets.open || 0}
          icon={AlertTriangle}
          color="bg-orange-600"
          trend={-3}
        />
        <StatCard
          title="Available Assets"
          value={stats?.assets.available || 0}
          icon={CheckCircle}
          color="bg-purple-600"
          trend={8}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ticket Overview */}
        <div className="card">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Ticket Overview</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                  <span className="text-sm text-gray-600">Open</span>
                </div>
                <span className="font-medium">{stats?.tickets.open || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full mr-3"></div>
                  <span className="text-sm text-gray-600">In Progress</span>
                </div>
                <span className="font-medium">{stats?.tickets.inProgress || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                  <span className="text-sm text-gray-600">Resolved</span>
                </div>
                <span className="font-medium">{stats?.tickets.resolved || 0}</span>
              </div>
              <div className="pt-2 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">Total</span>
                  <span className="font-bold text-lg">{stats?.tickets.total || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Asset Overview */}
        <div className="card">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Asset Overview</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                  <span className="text-sm text-gray-600">Available</span>
                </div>
                <span className="font-medium">{stats?.assets.available || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                  <span className="text-sm text-gray-600">Assigned</span>
                </div>
                <span className="font-medium">{stats?.assets.assigned || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-orange-500 rounded-full mr-3"></div>
                  <span className="text-sm text-gray-600">Maintenance</span>
                </div>
                <span className="font-medium">{stats?.assets.maintenance || 0}</span>
              </div>
              <div className="pt-2 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">Total</span>
                  <span className="font-bold text-lg">{stats?.assets.total || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="divide-y divide-gray-200">
            {stats?.recentActivity.length ? (
              stats.recentActivity.map((activity) => (
                <ActivityItem key={activity.id} activity={activity} />
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                No recent activity
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="flex items-center justify-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              <Ticket className="w-5 h-5 mr-2 text-blue-600" />
              <span className="font-medium">Create Ticket</span>
            </button>
            <button className="flex items-center justify-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              <Monitor className="w-5 h-5 mr-2 text-green-600" />
              <span className="font-medium">Request Asset</span>
            </button>
            <button className="flex items-center justify-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              <Users className="w-5 h-5 mr-2 text-purple-600" />
              <span className="font-medium">View Profile</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;