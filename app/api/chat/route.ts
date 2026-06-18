import { NextResponse } from "next/server";
import { answerChat, type ChatMessage } from "@/lib/ai";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { message?: string; messages?: ChatMessage[]; session_id?: string; provider?: string; model?: string };
    const messages = body.messages ?? (body.message ? [{ role: "user" as const, content: body.message }] : []);
    if (!messages.length) {
      return NextResponse.json({ error: "No messages provided." }, { status: 400 });
    }
    const result = await answerChat(messages, body.session_id, body.provider, body.model);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown chat error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
