import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "لطفاً موضوع یا درخواستت رو وارد کن." },
        { status: 400 }
      );
    }

    const apiKey = process.env.HUGGINGFACE_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "کلید هوش مصنوعی تنظیم نشده است." },
        { status: 500 }
      );
    }

    const response = await fetch(
      "https://router.huggingface.co/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "Qwen/Qwen2.5-7B-Instruct:fastest",
          messages: [
            {
              role: "system",
              content:
                "تو دستیار خلاق دورووا هستی. پاسخ‌هایت فارسی، کاربردی، خلاقانه و منظم باشند.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          max_tokens: 1000,
          temperature: 0.8,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error || "خطا در ارتباط با هوش مصنوعی" },
        { status: response.status }
      );
    }

    const result = data.choices?.[0]?.message?.content;

    return NextResponse.json({ result });
  } catch {
    return NextResponse.json(
      { error: "مشکلی در پردازش درخواست پیش آمد." },
      { status: 500 }
    );
  }
}
