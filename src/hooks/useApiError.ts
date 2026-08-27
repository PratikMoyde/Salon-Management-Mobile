import {useCallback, useState} from 'react';
import {
  getErrorMessage,
  toApiError,
  type GetErrorMessageOptions,
} from '../utils/error.util';

export function useApiError(defaultOptions: GetErrorMessageOptions = {}) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const handleError = useCallback(
    (error: unknown, options: GetErrorMessageOptions = {}) => {
      const message = getErrorMessage(error, {...defaultOptions, ...options});
      setErrorMessage(message);
      return toApiError(error, {...defaultOptions, ...options});
    },
    [defaultOptions],
  );

  return {
    errorMessage,
    setErrorMessage,
    clearError,
    handleError,
  };
}
