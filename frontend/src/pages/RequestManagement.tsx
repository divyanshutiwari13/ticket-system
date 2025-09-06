import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Filter, Check, X, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { ReplacementRequest } from '../types';
import { useAuth } from '../hooks/useAuth';
import api from '../lib/api';

const RequestManagement: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const queryClient = useQueryClient();

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['replacement-requests'],
    queryFn: async () => {
      const response = await api.get<{ requests: ReplacementRequest[] }>('/requests');
      return response.data.requests;
    },
  });

  const updateRequestMutation = useMutation({
    mutationFn: async ({ requestId, action, notes }: { requestId: string; action: 'approve' | 'reject'; notes?: string }) => {
      await api.patch(`/requests/${requestId}/${action}`, { notes });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['replacement-requests'] });
      toast.success(`Request ${variables.action}d successfully`);
    },
  });

  const filteredRequests = requests.filter(request => {
    const matchesSearch = 
      request.itemType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.requestedBy.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.reason.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || request.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleApprove = (requestId: string) => {
    const notes = prompt('Add approval notes (optional):');
    updateRequestMutation.mutate({ requestId, action: 'approve', notes: notes || undefined });
  };

  const handleReject = (requestId: string) => {
    const notes = prompt('Add rejection reason:');
    if (notes) {
      updateRequestMutation.mutate({ requestId, action: 'reject', notes });
    }
  };

  const getStatusBadgeColor = (status: string) => {
    const colors = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      APPROVED: 'bg-green-100 text-green-800',
      REJECTED: 'bg-red-100 text-red-800',
      FULFILLED: 'bg-blue-100 text-blue-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Replacement Requests</h1>
          <p className="text-gray-600 mt-1">Manage asset replacement requests</p>
        </div>
        <button className="btn btn-primary flex items-center">
          <Plus className="w-4 h-4 mr-2" />
          New Request
        </button>
      </div>

      <div className="card">
        <div className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search requests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input"
              >
                <option value="">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="FULFILLED">Fulfilled</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRequests.map((request) => (
              <div key={request._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{request.itemType}</h3>
                    <p className="text-sm text-gray-600">Qty: {request.quantity}</p>
                  </div>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(request.status)}`}>
                    {request.status}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="text-sm">
                    <span className="font-medium text-gray-700">Requested by:</span>
                    <div className="text-gray-900">{request.requestedBy.name}</div>
                    <div className="text-gray-500 text-xs">{request.requestedBy.email}</div>
                  </div>

                  <div className="text-sm">
                    <span className="font-medium text-gray-700">Reason:</span>
                    <p className="text-gray-900 mt-1">{request.reason}</p>
                  </div>

                  {request.assetRef && (
                    <div className="text-sm">
                      <span className="font-medium text-gray-700">Related Asset:</span>
                      <div className="text-blue-600">{request.assetRef.name}</div>
                    </div>
                  )}

                  <div className="text-xs text-gray-500">
                    Created: {new Date(request.createdAt).toLocaleDateString()}
                  </div>

                  {request.approvedBy && (
                    <div className="text-sm">
                      <span className="font-medium text-gray-700">Approved by:</span>
                      <div className="text-gray-900">{request.approvedBy.name}</div>
                      {request.approvedAt && (
                        <div className="text-xs text-gray-500">
                          {new Date(request.approvedAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  )}

                  {request.notes && (
                    <div className="text-sm">
                      <span className="font-medium text-gray-700">Notes:</span>
                      <p className="text-gray-900 mt-1 text-xs bg-gray-50 p-2 rounded">
                        {request.notes}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex space-x-2">
                  <button className="flex-1 btn btn-secondary text-sm py-1">
                    <Eye className="w-3 h-3 mr-1" />
                    View
                  </button>
                  
                  {user?.role === 'ADMIN' && request.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => handleApprove(request._id)}
                        className="flex-1 btn btn-success text-sm py-1"
                      >
                        <Check className="w-3 h-3 mr-1" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(request._id)}
                        className="flex-1 btn btn-danger text-sm py-1"
                      >
                        <X className="w-3 h-3 mr-1" />
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredRequests.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-500">No requests found</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestManagement;