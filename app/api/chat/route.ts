import { NextResponse } from "next/server";
import { answerChat, type ChatMessage } from "@/lib/ai";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { messages?: ChatMessage[]; session_id?: string };
    const messages = body.messages ?? [];
    if (!messages.length) {
      return NextResponse.json({ error: "No messages provided." }, { status: 400 });
    }
    const result = await answerChat(messages, body.session_id);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown chat error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
