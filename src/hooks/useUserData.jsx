import { useQuery } from '@tanstack/react-query';
import useAuth from './useAuth';
import axiosSecure from '../api/axiosSecure';

const useUserData = () => {
  const { user, loading } = useAuth();
  const hasToken = Boolean(localStorage.getItem('access-token'));

  const {
    data: userData = null,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['userProfile', user?.email],
    enabled: Boolean(user?.email && !loading && hasToken),
    retry: 1,
    queryFn: async () => {
      const res = await axiosSecure.get('/api/users/me');
      return res.data;
    },
  });

  return {
    userData,
    isUserLoading: loading || (Boolean(user?.email) && isLoading),
    refetchUser: refetch,
  };
};

export default useUserData;
