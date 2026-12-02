import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import axiosSecure from '../../../api/axiosSecure';
import { PRODUCT_CATEGORIES } from '../../../constants/catalog';
import Loading from '../../Loading';

const Myproducts = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [editingProduct, setEditingProduct] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['sellerProducts'],
    queryFn: async () => {
      const res = await axiosSecure.get('/api/products/seller/my');
      return res.data;
    },
  });

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.brand?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory =
        selectedCategory === 'All' || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  const totalStockItems = useMemo(
    () => products.reduce((sum, p) => sum + Number(p.stock ?? 0), 0),
    [products]
  );

  const totalInventoryValue = useMemo(
    () =>
      products.reduce(
        (sum, p) => sum + Number(p.price ?? 0) * Number(p.stock ?? 0),
        0
      ),
    [products]
  );

  const handleDelete = async (id, title) => {
    const res = await Swal.fire({
      title: 'Delete product?',
      text: `Remove "${title}" from catalog?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      background: '#18181b',
      color: '#f4f4f5',
    });

    if (!res.isConfirmed) return;

    try {
      await axiosSecure.delete(`/api/products/${id}`);
      toast.success('Product deleted');
      queryClient.invalidateQueries({ queryKey: ['sellerProducts'] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingEdit(true);

    try {
      await axiosSecure.patch(`/api/products/${editingProduct._id}`, {
        title: editingProduct.title,
        brand: editingProduct.brand,
        category: editingProduct.category,
        price: Number(editingProduct.price),
        stock: Number(editingProduct.stock),
        description: editingProduct.description,
      });
      toast.success('Product updated');
      setEditingProduct(null);
      queryClient.invalidateQueries({ queryKey: ['sellerProducts'] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    } finally {
      setSavingEdit(false);
    }
  };

  if (isLoading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-zinc-800">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">My Inventory</h1>
          <p className="text-sm text-zinc-400 mt-1">
            {products.length} products • {totalStockItems} units • Est. Value ৳
            {totalInventoryValue.toLocaleString('en-BD')}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search title or brand..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-3.5 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
          />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200"
          >
            <option value="All">All Categories</option>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center text-sm text-zinc-400">
          No matching products found.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((product) => (
            <div
              key={product._id}
              className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="h-44 bg-zinc-950 relative border-b border-zinc-800">
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2.5 right-2.5 text-[11px] font-medium px-2 py-0.5 rounded bg-zinc-950/90 border border-zinc-800 text-zinc-200">
                    Stock: {product.stock}
                  </span>
                </div>
                <div className="p-4 space-y-1">
                  <p className="text-xs text-indigo-400">
                    {product.category} • {product.brand}
                  </p>
                  <h3 className="font-semibold text-zinc-100 line-clamp-1">
                    {product.title}
                  </h3>
                  <p className="text-xs text-zinc-400 line-clamp-2">
                    {product.description}
                  </p>
                </div>
              </div>

              <div className="p-4 pt-3 border-t border-zinc-800 flex items-center justify-between">
                <span className="font-mono font-bold text-zinc-100">
                  ৳{Number(product.price).toLocaleString('en-BD')}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingProduct({ ...product })}
                    className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200"
                    title="Edit"
                  >
                    <FiEdit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(product._id, product.title)}
                    className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white"
                    title="Delete"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-zinc-100">Edit Product</h2>
              <button
                onClick={() => setEditingProduct(null)}
                className="text-zinc-400 hover:text-zinc-100"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSave} className="space-y-3">
              <input
                type="text"
                required
                value={editingProduct.title}
                onChange={(e) =>
                  setEditingProduct({ ...editingProduct, title: e.target.value })
                }
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2 text-sm text-zinc-100"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  min="1"
                  value={editingProduct.price}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, price: e.target.value })
                  }
                  className="bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2 text-sm text-zinc-100"
                />
                <input
                  type="number"
                  required
                  min="0"
                  value={editingProduct.stock}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, stock: e.target.value })
                  }
                  className="bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2 text-sm text-zinc-100"
                />
              </div>
              <textarea
                rows={3}
                required
                value={editingProduct.description}
                onChange={(e) =>
                  setEditingProduct({
                    ...editingProduct,
                    description: e.target.value,
                  })
                }
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2 text-sm text-zinc-100"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 text-xs text-zinc-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Myproducts;
