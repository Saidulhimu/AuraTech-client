import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FiPlus, FiTrash2, FiUpload } from 'react-icons/fi';
import toast from 'react-hot-toast';
import useAuth from '../../../hooks/useAuth';
import axiosSecure from '../../../api/axiosSecure';
import { PRODUCT_CATEGORIES } from '../../../constants/catalog';
import { uploadImageToImgBB } from '../../../utils/uploadImage';

const AddProducts = () => {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [specs, setSpecs] = useState([{ key: '', value: '' }]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      warranty: '1 Year Official Warranty',
    },
  });

  const imageUrl = watch('imageUrl');

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setValue('imageUrl', url, { shouldValidate: true });
      toast.success('Image uploaded to ImgBB');
    } catch (error) {
      toast.error(error.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const addSpecRow = () => setSpecs((prev) => [...prev, { key: '', value: '' }]);
  const removeSpecRow = (idx) =>
    setSpecs((prev) => prev.filter((_, i) => i !== idx));
  const updateSpecRow = (idx, field, val) =>
    setSpecs((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row))
    );

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const specsObj = specs.reduce((acc, row) => {
        if (row.key.trim() && row.value.trim()) {
          acc[row.key.trim()] = row.value.trim();
        }
        return acc;
      }, {});

      await axiosSecure.post('/api/products', {
        title: data.title,
        brand: data.brand,
        price: Number(data.price),
        stock: Number(data.stock),
        category: data.category,
        warranty: data.warranty,
        imageUrl: data.imageUrl,
        description: data.description,
        specs: specsObj,
      });

      toast.success('Product published to catalog');
      reset({ warranty: '1 Year Official Warranty' });
      setSpecs([{ key: '', value: '' }]);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to publish product');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Add New Product</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Publishing as <span className="text-zinc-200">{user?.email}</span>
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Product Title *
            </label>
            <input
              type="text"
              placeholder="e.g. Keychron K2 Pro Mechanical Keyboard"
              {...register('title', { required: 'Title is required', minLength: 3 })}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none"
            />
            {errors.title && (
              <p className="text-rose-400 text-xs mt-1">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Brand *
            </label>
            <input
              type="text"
              placeholder="e.g. Keychron"
              {...register('brand', { required: 'Brand is required' })}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none"
            />
            {errors.brand && (
              <p className="text-rose-400 text-xs mt-1">{errors.brand.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Category *
            </label>
            <select
              {...register('category', { required: 'Select a category' })}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none"
            >
              <option value="">Select Category</option>
              {PRODUCT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="text-rose-400 text-xs mt-1">{errors.category.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Price (BDT) *
            </label>
            <input
              type="number"
              step="1"
              min="1"
              {...register('price', { required: 'Price is required', min: 1 })}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none"
            />
            {errors.price && (
              <p className="text-rose-400 text-xs mt-1">{errors.price.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Stock Quantity *
            </label>
            <input
              type="number"
              min="0"
              {...register('stock', { required: 'Stock is required', min: 0 })}
              className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none"
            />
            {errors.stock && (
              <p className="text-rose-400 text-xs mt-1">{errors.stock.message}</p>
            )}
          </div>
        </div>

        {/* Image Upload (ImgBB) + Direct URL */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-zinc-300">
            Product Image (Upload via ImgBB or paste URL) *
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-zinc-950 border border-zinc-800 hover:border-indigo-500 rounded-lg text-xs font-medium text-zinc-200 cursor-pointer shrink-0">
              <FiUpload className="w-4 h-4 text-indigo-400" />
              {uploading ? 'Uploading...' : 'Upload Image'}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <input
              type="url"
              placeholder="https://i.ibb.co/..."
              {...register('imageUrl', { required: 'Product image URL is required' })}
              className="flex-1 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none"
            />
          </div>
          {errors.imageUrl && (
            <p className="text-rose-400 text-xs">{errors.imageUrl.message}</p>
          )}
          {imageUrl && (
            <img
              src={imageUrl}
              alt="Preview"
              className="w-28 h-28 rounded-lg object-cover border border-zinc-800 mt-2"
            />
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">
            Warranty
          </label>
          <input
            type="text"
            {...register('warranty')}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none"
          />
        </div>

        {/* Technical Specs */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-zinc-300">
              Specifications (Optional)
            </label>
            <button
              type="button"
              onClick={addSpecRow}
              className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:underline"
            >
              <FiPlus className="w-3.5 h-3.5" />
              Add Spec
            </button>
          </div>
          <div className="space-y-2">
            {specs.map((row, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Key (e.g. Connectivity)"
                  value={row.key}
                  onChange={(e) => updateSpecRow(idx, 'key', e.target.value)}
                  className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100"
                />
                <input
                  type="text"
                  placeholder="Value (e.g. Bluetooth 5.1 / USB-C)"
                  value={row.value}
                  onChange={(e) => updateSpecRow(idx, 'value', e.target.value)}
                  className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100"
                />
                {specs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSpecRow(idx)}
                    className="p-2 text-zinc-500 hover:text-rose-400"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">
            Description *
          </label>
          <textarea
            rows={4}
            placeholder="Write accurate product specifications, what's in the box, and compatibility..."
            {...register('description', {
              required: 'Description is required',
              minLength: { value: 10, message: 'Minimum 10 characters' },
            })}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none resize-none"
          />
          {errors.description && (
            <p className="text-rose-400 text-xs mt-1">{errors.description.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting || uploading}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          {submitting ? 'Publishing...' : 'Publish Product'}
        </button>
      </form>
    </div>
  );
};

export default AddProducts;
