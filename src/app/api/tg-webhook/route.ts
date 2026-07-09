import { NextRequest, NextResponse } from "next/server";

const BOT_TOKEN = process.env.TG_BOT_TOKEN || "";
const WEBAPP_URL = process.env.NEXT_PUBLIC_WEBAPP_URL || "";

export const dynamic = "force-dynamic";

// POST /api/tg-webhook — handles Telegram webhook updates
export async function POST(request: NextRequest) {
  if (!BOT_TOKEN) {
    return NextResponse.json({ error: "Bot token not configured" }, { status: 500 });
  }

  const update = await request.json();

  // Handle /start command — open Web App
  if (update.message?.text?.startsWith("/start") || update.message?.text?.startsWith("/menu")) {
    const chatId = update.message.chat.id;

    // Send a message with a web app button
    const reply = {
      chat_id: chatId,
      text: "🍎 *NutriTrack — Трекер питания*\n\n🔥 Следите за КБЖУ, витаминами, водой и клетчаткой\n📊 Расчёт калорий под ваш организм\n🏃 Трекер шагов и активности\n🤰 Режим для беременных и ГВ\n📖 Справочник по питанию и прогрессу\n\n✨ Нажмите кнопку, чтобы начать ⬇️",
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "🚀 Открыть NutriTrack",
              web_app: { url: WEBAPP_URL || "https://3000-i9x8efmec9dmg2iyp0fzm.e2b.app/tg" },
            },
          ],
          [
            {
              text: "📖 Справочник",
              web_app: { url: (WEBAPP_URL || "https://3000-i9x8efmec9dmg2iyp0fzm.e2b.app") + "/guide" },
            },
          ],
        ],
      },
    };

    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(reply),
    });
  }

  return NextResponse.json({ ok: true });
}

// GET — register the webhook
export async function GET() {
  if (!BOT_TOKEN) {
    return NextResponse.json({ error: "Set TG_BOT_TOKEN env var" }, { status: 500 });
  }

  const webhookUrl = WEBAPP_URL
    ? `${WEBAPP_URL.replace(/\/tg$/, "")}/api/tg-webhook`
    : "";

  if (!webhookUrl) {
    return NextResponse.json({ error: "Set NEXT_PUBLIC_WEBAPP_URL env var" }, { status: 500 });
  }

  const res = await fetch(
    `https://api.telegram.org/bot${BOT_TOKEN}/setWebhook?url=${webhookUrl}`,
    { method: "POST" }
  );
  const data = await res.json();
  return NextResponse.json(data);
}
