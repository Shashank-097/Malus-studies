export const pushNotification = (title: string, message: string, type = "info") => {
  const stored = localStorage.getItem("notifications");
  const list = stored ? JSON.parse(stored) : [];

  list.unshift({
    id: crypto.randomUUID(),
    title,
    message,
    type,
    read: false,
    time: new Date().toISOString(),
  });

  localStorage.setItem("notifications", JSON.stringify(list));
};
