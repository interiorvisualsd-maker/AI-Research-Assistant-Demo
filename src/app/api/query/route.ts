import { NextRequest, NextResponse } from "next/server";
import { answerWithLLM } from "@/lib/answer";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  let body: { question?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const question = (body.question || "").trim();
  if (!question) {
    return NextResponse.json({ error: "Question is required" }, { status: 400 });
  }
  if (question.length > 1000) {
    return NextResponse.json({ error: "Question too long (max 1000 chars)" }, { status: 400 });
  }

  try {
    const result = await answerWithLLM(question);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[query] failed:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
