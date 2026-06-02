import toast from 'react-hot-toast';

const baseStyle = (isDarkMode) => ({
  borderRadius: '1.5rem',
  background: isDarkMode ? '#0f172a' : '#fff',
  color: isDarkMode ? '#fff' : '#0f172a',
  fontWeight: 'bold',
  border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)',
  padding: '1rem 1.5rem',
});

export const styledToast = {
  success: (message, { isDarkMode = false, icon, ...rest } = {}) =>
    toast.success(message, { icon, style: baseStyle(isDarkMode), ...rest }),
  error: (message, { isDarkMode = false, icon, ...rest } = {}) =>
    toast.error(message, { icon, style: baseStyle(isDarkMode), ...rest }),
};
