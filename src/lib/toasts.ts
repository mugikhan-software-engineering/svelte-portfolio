import { toast } from 'react-hot-toast';

const options = { duration: 2000, position: 'bottom-center' } as const;

export const showSuccessToast = (message: string) => toast.success(message, options);
export const showErrorToast = (message: string) => toast.error(message, options);
