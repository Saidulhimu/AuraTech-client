import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FiUpload } from 'react-icons/fi';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth';
import useUserData from '../../hooks/useUserData';
import axiosSecure from '../../api/axiosSecure';
import { uploadImageToImgBB } from '../../utils/uploadImage';

const Profile = () => {
  const { updateUserProfile } = useAuth();
  const { userData, refetchUser } = useUserData();
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, setValue, watch } = useForm();
  const photoURL = watch('photoURL');

  useEffect(() => {
    if (userData) {
      setValue('name', userData.name || '');
      setValue('photoURL', userData.photoURL || '');
      setValue('phone', userData.phone || '');
      setValue('street', userData.address?.street || '');
      setValue('city', userData.address?.city || '');
      setValue('district', userData.address?.district || '');
    }
  }, [userData, setValue]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setValue('photoURL', url);
      toast.success('Photo uploaded');
    } catch (error) {
      toast.error(error.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      await axiosSecure.patch('/api/users/profile', {
        name: data.name,
        photoURL: data.photoURL,
        phone: data.phone,
        address: {
          street: data.street,
          city: data.city,
          district: data.district,
        },
      });
      await updateUserProfile(data.name, data.photoURL);
      await refetchUser();
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Profile Settings</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Keep your contact and default delivery details up to date.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-5"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full overflow-hidden bg-zinc-800 flex items-center justify-center shrink-0">
            {photoURL ? (
              <img src={photoURL} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-lg font-bold text-zinc-400">
                {(userData?.name || 'AT').slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-lg text-xs font-medium text-zinc-200 cursor-pointer">
            <FiUpload className="w-4 h-4" />
            {uploading ? 'Uploading...' : 'Upload Avatar (ImgBB)'}
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Full Name</label>
            <input
              type="text"
              required
              {...register('name')}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Phone</label>
            <input
              type="text"
              {...register('phone')}
              placeholder="+880 1..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">Avatar URL</label>
          <input
            type="url"
            {...register('photoURL')}
            placeholder="https://..."
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">District</label>
            <input
              type="text"
              {...register('district')}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">City</label>
            <input
              type="text"
              {...register('city')}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Street Address</label>
            <input
              type="text"
              {...register('street')}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
};

export default Profile;
