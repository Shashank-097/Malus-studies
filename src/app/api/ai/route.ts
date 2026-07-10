import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { prompt, role, page } = await req.json();

  let reply = "";

  if (role === "STUDENT") {
    if (page?.includes("courses")) {
      reply =
        "You are enrolled in 4 courses. Political Science has 8 modules and 2 assignments due this week.";
    } else if (page?.includes("assignments")) {
      reply =
        "You have 2 pending assignments. The Cold War Quiz is due tomorrow.";
    } else {
      reply =
        "You are making good progress. Your attendance is 92% and your next exam is next week.";
    }
  }

  if (role === "TEACHER") {
    if (page?.includes("courses")) {
      reply =
        "You are teaching 3 courses. Political Science has 124 students and 12 assignments.";
    } else if (page?.includes("students")) {
      reply =
        "Two students have not submitted their assignments. You may want to follow up.";
    } else {
      reply =
        "Your classes are active. Module 2 has the highest engagement this week.";
    }
  }

  if (role === "ADMIN") {
    reply =
      "The platform has 542 users, 38 courses, and system health is stable.";
  }

  return NextResponse.json({
    text: reply || "How can I help you?",
  });
}
