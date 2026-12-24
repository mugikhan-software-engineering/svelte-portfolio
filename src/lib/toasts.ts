import { toast } from 'react-hot-toast';

const options = {
	duration: 4000,
	position: 'bottom-center',
	className: 'toast'
} as const;

export const showSuccessToast = (message: string) => toast.success(message, options);
export const showErrorToast = (message: string) => toast.error(message, options);
