import { useMutation } from '@tanstack/react-query';
import type { UseFormSetError } from 'react-hook-form';
import type { ApiResponse } from '@/types/api';
import { authServices } from '@/modules/auth/services';
import type { LoginValues } from '@/modules/auth/schemas/login.schema';
import type { LoginRequest, LoginResponse } from '@/modules/auth/types';
import { handleRedirect } from '@/router/redirect';
import { useAuthStore } from '@/stores/auth';
import { applyApiErrorToForm } from '@/utils/apiError';
import { setFormErrors } from '@/utils/formErrors';

interface LoginVariables {
  values: LoginRequest;
  setError: UseFormSetError<LoginValues>;
}

/** Signs in, stores the tokens and returns to the page the auth guard saved. */
export const useLoginMutation = () => {
  const login = useAuthStore((state) => state.login);

  return useMutation<ApiResponse<LoginResponse>, unknown, LoginVariables>({
    mutationFn: ({ values }) => authServices.login(values),
    onSuccess: async (response) => {
      await login({
        access_token: response.data.access_token,
        refresh_token: response.data.refresh_token,
        user: response.data.user,
      });
      handleRedirect();
    },
    onError: (error, { setError }) => {
      applyApiErrorToForm<LoginValues>(error, setFormErrors(setError), 'password');
    },
  });
};
