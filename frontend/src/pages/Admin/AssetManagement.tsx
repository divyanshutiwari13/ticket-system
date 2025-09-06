import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, UserPlus, UserMinus, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { Asset } from '../../types';
import api from '../../lib/api';
import CreateAssetModal from '../../components/Modals/CreateAssetModal';
import EditAssetModal from '../../components/Modals/EditAssetModal';
import AssignAssetModal from '../../components/Modals/AssignAssetModal';

const AssetManagement: React.FC = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [assigningAsset, setAssigningAsset] = useState<Asset | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const queryClient = useQueryClient();

  const { data: assets = [], isLoading } = useQuery({
    queryKey: ['assets'],
    queryFn: async () => {
      const response = await api.get<{ assets: Asset[] }>('/assets');
      return response.data.assets;
    },
  });

  const deleteAssetMutation = useMutation({
    mutationFn: async (assetId: string) => {
      await api.delete(`/assets/${assetId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('Asset deleted successfully');
    },
  });

  const unassignAssetMutation = useMutation({
    mutationFn: async (assetId: string) => {
      await api.patch(`/assets/${assetId}/unassign`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('Asset unassigned successfully');
    },
  });

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = 
      asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.serialNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      asset.assignedTo?.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || asset.status === statusFilter;
    const matchesType = !typeFilter || asset.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleDeleteAsset = (assetId: string) => {
    if (window.confirm('Are you sure you want to delete this asset?')) {
      deleteAssetMutation.mutate(assetId);
    }
  };

  const handleUnassignAsset = (assetId: string) => {
    if (window.confirm('Are you sure you want to unassign this asset?')) {
      unassignAssetMutation.mutate(assetId);
    }
  };

  const getStatusBadgeColor = (status: string) => {
    const colors = {
      AVAILABLE: 'bg-green-100 text-green-800',
      ASSIGNED: 'bg-blue-100 text-blue-800',
      MAINTENANCE: 'bg-yellow-100 text-yellow-800',
      RETIRED: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getTypeBadgeColor = (type: string) => {
    const colors = {
      Laptop: 'bg-purple-100 text-purple-800',
      Monitor: 'bg-blue-100 text-blue-800',
      RAM: 'bg-green-100 text-green-800',
      SSD: 'bg-orange-100 text-orange-800',
      HDD: 'bg-gray-100 text-gray-800',
      Keyboard: 'bg-pink-100 text-pink-800',
      Mouse: 'bg-indigo-100 text-indigo-800',
      Other: 'bg-yellow-100 text-yellow-800',
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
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
          <h1 className="text-2xl font-bold text-gray-900">Asset Management</h1>
          <p className="text-gray-600 mt-1">Manage IT assets and assignments</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn btn-primary flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Asset
        </button>
      </div>

      <div className="card">
        <div className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search assets..."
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
                <option value="AVAILABLE">Available</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="MAINTENANCE">Maintenance</option>
                <option value="RETIRED">Retired</option>
              </select>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="input"
              >
                <option value="">All Types</option>
                <option value="Laptop">Laptop</option>
                <option value="Monitor">Monitor</option>
                <option value="RAM">RAM</option>
                <option value="SSD">SSD</option>
                <option value="HDD">HDD</option>
                <option value="Keyboard">Keyboard</option>
                <option value="Mouse">Mouse</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAssets.map((asset) => (
              <div key={asset._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{asset.name}</h3>
                    <p className="text-sm text-gray-600">{asset.serialNumber || 'No S/N'}</p>
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => setEditingAsset(asset)}
                      className="text-blue-600 hover:text-blue-900"
                      title="Edit asset"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteAsset(asset._id)}
                      className="text-red-600 hover:text-red-900"
                      title="Delete asset"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between items-center">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getTypeBadgeColor(asset.type)}`}>
                      {asset.type}
                    </span>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(asset.status)}`}>
                      {asset.status}
                    </span>
                  </div>

                  <div className="text-sm text-gray-600">
                    <div>Quantity: {asset.quantity}</div>
                    {asset.purchaseDate && (
                      <div>Purchased: {new Date(asset.purchaseDate).toLocaleDateString()}</div>
                    )}
                  </div>

                  {asset.assignedTo && (
                    <div className="bg-blue-50 p-2 rounded">
                      <div className="text-sm font-medium text-blue-900">
                        Assigned to: {asset.assignedTo.name}
                      </div>
                      <div className="text-xs text-blue-700">
                        {asset.assignedTo.email}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex space-x-2">
                  {asset.status === 'AVAILABLE' ? (
                    <button
                      onClick={() => setAssigningAsset(asset)}
                      className="flex-1 btn btn-primary text-sm py-1"
                    >
                      <UserPlus className="w-3 h-3 mr-1" />
                      Assign
                    </button>
                  ) : asset.assignedTo ? (
                    <button
                      onClick={() => handleUnassignAsset(asset._id)}
                      className="flex-1 btn btn-secondary text-sm py-1"
                    >
                      <UserMinus className="w-3 h-3 mr-1" />
                      Unassign
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          {filteredAssets.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-500">No assets found</div>
            </div>
          )}
        </div>
      </div>

      {showCreateModal && (
        <CreateAssetModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            queryClient.invalidateQueries({ queryKey: ['assets'] });
          }}
        />
      )}

      {editingAsset && (
        <EditAssetModal
          asset={editingAsset}
          onClose={() => setEditingAsset(null)}
          onSuccess={() => {
            setEditingAsset(null);
            queryClient.invalidateQueries({ queryKey: ['assets'] });
          }}
        />
      )}

      {assigningAsset && (
        <AssignAssetModal
          asset={assigningAsset}
          onClose={() => setAssigningAsset(null)}
          onSuccess={() => {
            setAssigningAsset(null);
            queryClient.invalidateQueries({ queryKey: ['assets'] });
          }}
        />
      )}
    </div>
  );
};

export default AssetManagement;