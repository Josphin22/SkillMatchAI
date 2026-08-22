import toast from 'react-hot-toast';

export const notify = {
    success: (message) => toast.success(message, {
        style: {
            background: '#F4FBF6',
            color: '#1B5E20',
            border: '1px solid #C8E6C9'
        },
        iconTheme: {
            primary: '#4CAF50',
            secondary: '#fff',
        },
    }),
    error: (message) => toast.error(message, {
        style: {
            background: '#FEF2F2',
            color: '#991B1B',
            border: '1px solid #FECACA'
        }
    }),
    info: (message) => toast(message, {
        style: {
            background: '#F0F9FF',
            color: '#0369A1',
            border: '1px solid #BAE6FD'
        }
    }),
    promise: (promise, msgs) => toast.promise(
        promise,
        {
            loading: msgs.loading || 'Loading...',
            success: msgs.success || 'Success!',
            error: msgs.error || 'Something went wrong.'
        }
    )
};
