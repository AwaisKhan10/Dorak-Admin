self.addEventListener('push', () => {})
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
})
