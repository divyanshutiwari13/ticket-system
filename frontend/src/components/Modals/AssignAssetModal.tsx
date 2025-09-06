import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X } from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Asset, User } from '../../types';
import api from '../../lib/api';

const assignAssetSchema = z.object({
  userId: z.string().min(1, 'Please select a user'),
  notes: z.string().optional(),
});

type AssignAssetForm = z.infer<typeof assignAssetSchema>;

interface AssignAssetModalProps {
  asset: Asset;
  onClose: () => void;
  onSuccess: () => void;
}

const AssignAssetModal: React.FC<AssignAssetModalProps> = ({ asset, onClose, onSuccess }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AssignAssetForm>({
    resolver: zodResolver(assignAssetSchema),
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await api.get<{ users: User[] }>('/users');
      return response.data.users.filter(user => user.status === 'ACTIVE');
    },
  });

  const assignAssetMutation = useMutation({
    mutationFn: async (data: AssignAssetForm) => {
      await api.patch(`/assets/${asset._id}/assign`, {
        userId: data.userId,
        notes: data.notes,
      });
    },
    onSuccess: () => {
      toast.success('Asset assigned successfully');
      onSuccess();
    },
  });

  const onSubmit = (data: AssignAssetForm) => {
    assignAssetMutation.mutate(data);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Assign Asset</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900">{asset.name}</h4>
            <p className="text-sm text-gray-600">
              {asset.type} • {asset.serialNumber || 'No S/N'}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Assign to User
              </label>
              <select {...register('userId')} className="input">
                <option value="">Select a user...</option>
                {users.map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.name} ({user.email})
                  </option>
                ))}
              </select>
              {errors.userId && (
                <p className="text-red-600 text-sm mt-1">{errors.userId.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes (Optional)
              </label>
              <textarea
                {...register('notes')}
                className="input"
                rows={3}
                placeholder="Add any notes about this assignment..."
              />
              {errors.notes && (
                <p className="text-red-600 text-sm mt-1">{errors.notes.message}</p>
              )}
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-primary"
              >
                {isSubmitting ? 'Assigning...' : 'Assign Asset'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AssignAssetModal;