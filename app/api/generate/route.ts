
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const inputs = await request.json();

    if (!inputs.topic?.trim()) {
      return NextResponse.json(
        { error: "موضوع محتوا را وارد کن." },
        { status: 400 }
      );
    }

    const apiKey = process.env.HF_TOKEN;
    const model = process.env.HF_MODEL_ID;

    if (!apiKey || !model) {
      return NextResponse.json(
        { error: "تنظیمات Hugging Face کامل نیست." },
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
          model,
          messages: [
            {
              role: "system",
              content:
                "تو دستیار خلاق DOROVA هستی. فقط خروجی JSON معتبر با کلید ideas تولید کن. پاسخ فارسی باشد. هر ایده شامل title, category, description, hook, script, scenes, voiceover, caption, cta, hashtags, cover, audio, alternatives باشد."
            },
            {
              role: "user",
              content: `برای این مشخصات ${inputs.count} ایده تولید کن:
${JSON.stringify(inputs)}

خروجی فقط JSON باشد و ساختار آن این باشد:
{"ideas":[{"title":"","category":"","description":"","hook":"","script":"","scenes":[],"voiceover":"","caption":"","cta":"","hashtags":[],"cover":"","audio":"","alternatives":[]}]}`,
            },
          ],
          max_tokens: 2500,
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

    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("مدل خروجی خالی برگرداند.");
    }

    const cleaned = content
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(cleaned);

    return NextResponse.json({
      ideas: parsed.ideas,
      model,
    });

  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "خطای ناشناخته رخ داد.",
      },
      { status: 500 }
    );
  }
}
