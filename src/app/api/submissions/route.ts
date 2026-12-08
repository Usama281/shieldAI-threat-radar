import { NextResponse } from "next/server";

export type Submission = {
  id: string;
  sender: string;
  content: string;
  createdAt: string;
  source: "mobile" | "dashboard";
};

const globalStore = globalThis as unknown as {
  shieldAiSubmissions?: Submission[];
};

if (!globalStore.shieldAiSubmissions) {
  globalStore.shieldAiSubmissions = [];
}

export async function GET() {
  return NextResponse.json({
    submissions: globalStore.shieldAiSubmissions?.slice().reverse() ?? [],
  });
}

export async function POST(request: Request) {
  const body = await request.json();

  const content = String(body.content || "").trim();
  const sender = String(body.sender || "Live mobile intake").trim();

  if (!content) {
    return NextResponse.json({ error: "Content is required." }, { status: 400 });
  }

  const submission: Submission = {
    id: `SUB-${Math.random().toString(16).slice(2, 8).toUpperCase()}`,
    sender,
    content,
    createdAt: new Date().toISOString(),
    source: "mobile",
  };

  globalStore.shieldAiSubmissions = [...(globalStore.shieldAiSubmissions ?? []), submission].slice(-50);

  return NextResponse.json({ submission }, { status: 201 });
}