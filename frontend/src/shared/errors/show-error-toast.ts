import { notifications } from '@mantine/notifications'
import axios from 'axios'
import { getErrorInfo } from './get-error-info'

/**
 * Generic error handler: shows the error's `message` in a red toast.
 * The same message is shown once at a time (id = message), so polling a dead backend doesn't stack toasts.
 */
export function showErrorToast(error: unknown): void {
  if (axios.isCancel(error)) return // aborted requests are not failures

  const { title, message } = getErrorInfo(error)
  notifications.show({
    id: `error:${title}:${message}`,
    color: 'red',
    title,
    message,
    autoClose: 5000,
  })
}
