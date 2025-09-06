import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Asset } from '../../types';
import api from '../../lib/api';

const editAssetSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  type: z.enum(['Laptop', 'Monitor', 'RAM', 'SSD', 'HDD', 'Keyboard', 'Mouse', 'Other']),
  serialNumber: z.string().optional(),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
  status: z.enum(['AVAILABLE', 'ASSIGNED', 'MAINTENANCE', 'RETIRED']),
  purchaseDate: z.string().optional(),
  warrantyExpiry: z.string().optional(),
});

type EditAssetForm = z.infer<typeof editAssetSchema>;

interface EditAssetModalProps {
  asset: Asset;
  onClose: () => void;
  onSuccess: () => void;
}

const EditAssetModal: React.FC<EditAssetModalProps> = ({ asset, onClose, onSuccess }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EditAssetForm>({
    resolver: zodResolver(editAssetSchema),
    defaultValues: {
      name: asset.name,
      type: asset.type,
      serialNumber: asset.serialNumber || '',
      quantity: asset.quantity,
      status: asset.status,
      purchaseDate: asset.purchaseDate ? asset.purchaseDate.split('T')[0] : '',
      warrantyExpiry: asset.warrantyExpiry ? asset.warrantyExpiry.split('T')[0] : '',
    },
  });

  const editAssetMutation = useMutation({
    mutationFn: async (data: EditAssetForm) => {
      const payload = {
        ...data,
        serialNumber: data.serialNumber || undefined,
        purchaseDate: data.purchaseDate || undefined,
        warrantyExpiry: data.warrantyExpiry || undefined,
      };
      await api.patch(`/assets/${asset._id}`, payload);
    },
    onSuccess: () => {
      toast.success('Asset updated successfully');
      onSuccess();
    },
  });

  const onSubmit = (data: EditAssetForm) => {
    editAssetMutation.mutate(data);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Edit Asset</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Asset Name
            </label>
            <input
              type="text"
              {...register('name')}
              className="input"
              placeholder="Enter asset name"
            />
            {errors.name && (
              <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type
            </label>
            <select {...register('type')} className="input">
              <option value="Laptop">Laptop</option>
              <option value="Monitor">Monitor</option>
              <option value="RAM">RAM</option>
              <option value="SSD">SSD</option>
              <option value="HDD">HDD</option>
              <option value="Keyboard">Keyboard</option>
              <option value="Mouse">Mouse</option>
              <option value="Other">Other</option>
            </select>
            {errors.type && (
              <p className="text-red-600 text-sm mt-1">{errors.type.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Serial Number (Optional)
            </label>
            <input
              type="text"
              {...register('serialNumber')}
              className="input"
              placeholder="Enter serial number"
            />
            {errors.serialNumber && (
              <p className="text-red-600 text-sm mt-1">{errors.serialNumber.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity
            </label>
            <input
              type="number"
              {...register('quantity', { valueAsNumber: true })}
              className="input"
              min="1"
            />
            {errors.quantity && (
              <p className="text-red-600 text-sm mt-1">{errors.quantity.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select {...register('status')} className="input">
              <option value="AVAILABLE">Available</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="RETIRED">Retired</option>
            </select>
            {errors.status && (
              <p className="text-red-600 text-sm mt-1">{errors.status.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Purchase Date (Optional)
            </label>
            <input
              type="date"
              {...register('purchaseDate')}
              className="input"
            />
            {errors.purchaseDate && (
              <p className="text-red-600 text-sm mt-1">{errors.purchaseDate.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Warranty Expiry (Optional)
            </label>
            <input
              type="date"
              {...register('warrantyExpiry')}
              className="input"
            />
            {errors.warrantyExpiry && (
              <p className="text-red-600 text-sm mt-1">{errors.warrantyExpiry.message}</p>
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
              {isSubmitting ? 'Updating...' : 'Update Asset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditAssetModal;