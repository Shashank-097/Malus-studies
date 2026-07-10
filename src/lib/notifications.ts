export type NotifType = "info" | "success" | "warning" | "error";

export type Notification = {
  id: string;
  title: string;
  message: string;
  type: NotifType;
  read: boolean;
  time: string; // ISO string
};

const KEY = "notifications";

function getAll(): Notification[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

function saveAll(list: Notification[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

/** Push a new notification to the top of the list */
export function pushNotification(
  title: string,
  message: string,
  type: NotifType = "info"
) {
  const list = getAll();
  list.unshift({
    id: crypto.randomUUID(),
    title,
    message,
    type,
    read: false,
    time: new Date().toISOString(),
  });
  saveAll(list);
}

/** Get all notifications (newest first) */
export function getNotifications(): Notification[] {
  return getAll();
}

/** Count unread notifications */
export function getUnreadCount(): number {
  return getAll().filter((n) => !n.read).length;
}

/** Mark a single notification as read */
export function markRead(id: string) {
  const list = getAll().map((n) =>
    n.id === id ? { ...n, read: true } : n
  );
  saveAll(list);
}

/** Mark all notifications as read */
export function markAllRead() {
  const list = getAll().map((n) => ({ ...n, read: true }));
  saveAll(list);
}

/** Delete a single notification */
export function deleteNotification(id: string) {
  saveAll(getAll().filter((n) => n.id !== id));
}

/** Clear all notifications */
export function clearAllNotifications() {
  saveAll([]);
}

/** Seed some default notifications if the list is empty (dev helper) */
export function seedNotificationsIfEmpty() {
  if (getAll().length > 0) return;
  const defaults: Omit<Notification, "id">[] = [
    {
      title: "Welcome to Lemon Studies!",
      message: "Your account is set up. Start exploring courses.",
      type: "success",
      read: false,
      time: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
    },
    {
      title: "Live class started",
      message: "Your Mathematics live class is now running.",
      type: "info",
      read: false,
      time: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    },
    {
      title: "New quiz available",
      message: "A new quiz for Physics has been published.",
      type: "info",
      read: true,
      time: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    },
    {
      title: "Assignment graded",
      message: "Your Chemistry assignment has been graded.",
      type: "success",
      read: true,
      time: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    },
    {
      title: "Subscription expiring",
      message: "Your subscription will expire in 3 days.",
      type: "warning",
      read: false,
      time: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    },
  ];
  saveAll(defaults.map((n) => ({ ...n, id: crypto.randomUUID() })));
}