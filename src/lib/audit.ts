export type AuditAction =
  | "User Created"
  | "User Deleted"
  | "Role Changed"
  | "Course Published"
  | "Course Unpublished"
  | "Lecture Added"
  | "Lecture Edited"
  | "Lecture Deleted"
  | "Module Added"
  | "Module Deleted"
  | "Assignment Saved"
  | "Alert Sent"
  | "Login"
  | "Logout"
  | string;

export type AuditLog = {
  id: string;
  action: AuditAction;
  performedBy: string;
  targetUser: string;
  timestamp: string;
  details?: string;
};

const KEY = "audit_logs";

/* ── Read all ── */
export function getAuditLogs(): AuditLog[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

/* ── Add entry ── */
export function addAuditLog(log: Omit<AuditLog, "id" | "timestamp">) {
  const existing = getAuditLogs();
  const entry: AuditLog = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    ...log,
  };
  localStorage.setItem(KEY, JSON.stringify([entry, ...existing]));
}

/* ── Filter by action keyword ── */
export function filterAuditLogs(keyword: string): AuditLog[] {
  const q = keyword.toLowerCase();
  return getAuditLogs().filter(
    (l) =>
      l.action.toLowerCase().includes(q) ||
      l.performedBy.toLowerCase().includes(q) ||
      l.targetUser.toLowerCase().includes(q) ||
      (l.details ?? "").toLowerCase().includes(q)
  );
}

/* ── Clear all logs ── */
export function clearAuditLogs() {
  localStorage.setItem(KEY, "[]");
}

/* ── Export as CSV string ── */
export function exportAuditLogsCSV(): string {
  const logs = getAuditLogs();
  const header = "Action,Performed By,Target User,Details,Timestamp";
  const rows = logs.map(
    (l) =>
      `"${l.action}","${l.performedBy}","${l.targetUser}","${l.details ?? ""}","${new Date(l.timestamp).toLocaleString()}"`
  );
  return [header, ...rows].join("\n");
}

/* ── Seed demo logs if empty ── */
export function seedAuditLogsIfEmpty() {
  if (getAuditLogs().length > 0) return;

  const demos: Omit<AuditLog, "id">[] = [
    {
      action: "User Created",
      performedBy: "admin@test.com",
      targetUser: "student@test.com",
      details: "Role: STUDENT",
      timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    },
    {
      action: "Role Changed",
      performedBy: "admin@test.com",
      targetUser: "faculty@test.com",
      details: "Role changed to TEACHER",
      timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    },
    {
      action: "Course Published",
      performedBy: "faculty@test.com",
      targetUser: "class-9/mathematics",
      details: "Course is now live",
      timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    },
    {
      action: "Lecture Added",
      performedBy: "faculty@test.com",
      targetUser: "class-9/mathematics",
      details: "Lecture: Introduction to Algebra",
      timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    },
    {
      action: "User Deleted",
      performedBy: "admin@test.com",
      targetUser: "olduser@test.com",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    },
    {
      action: "Alert Sent",
      performedBy: "admin@test.com",
      targetUser: "student@test.com",
      details: "Subscription expiring soon",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
      action: "Login",
      performedBy: "admin@test.com",
      targetUser: "admin@test.com",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString(),
    },
  ];

  localStorage.setItem(
    KEY,
    JSON.stringify(demos.map((d) => ({ ...d, id: crypto.randomUUID() })))
  );
}