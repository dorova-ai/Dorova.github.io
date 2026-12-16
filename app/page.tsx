
"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

type ThemeMode = "dark" | "light" | "system";

type Idea = {
  title: string;
  category: string;
  description: string;
  hook: string;
  script: string;
  scenes: string[];
  voiceover: string;
  caption: string;
  cta: string;
  hashtags: string[];
  cover: string;
  audio: string;
  alternatives: string[];
};

type Inputs = {
  category: string;
  topic: string;
  platform: string;
  format: string;
  count: number;
  goal: string;
  audience: string;
  tone: string;
  brand: string;
  notes: string;
};

type SavedIdea = {
  id: string;
  title: string;
  payload: Idea;
  created_at: string;
};

const categories = [
  "همه حوزه‌ها",
  "زیبایی و مراقبت پوست",
  "پزشکی و سلامت",
  "آموزش و یادگیری",
  "تکنولوژی و هوش مصنوعی",
  "سرگرمی و طنز",
  "آشپزی و غذا",
  "فشن و استایل",
  "ورزش و تناسب اندام",
  "کسب‌وکار و کارآفرینی",
  "روان‌شناسی و سبک زندگی",
  "گردشگری و سفر",
  "مالی و ترید",
  "هنر و طراحی",
  "کتاب و فرهنگ",
  "کودک و خانواده",
  "خودرو و حمل‌ونقل",
];

const formats = [
  "پیشنهاد ترکیبی",
  "ریلز / ویدیوی کوتاه",
  "پست اسلایدی",
  "استوری",
  "پست تک‌اسلایدی",
  "ویدیوی آموزشی",
];

const initial: Inputs = {
  category: categories[0],
  topic: "",
  platform: "اینستاگرام",
  format: formats[0],
  count: 3,
  goal: "افزایش تعامل و کامنت",
  audience: "",
  tone: "خلاقانه و ترند",
  brand: "",
  notes: "",
};

function safeText(value: unknown, fallback = "—"): string {
  return typeof value === "string" && value.trim()
    ? value.trim()
    : fallback;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((x): x is string => typeof x === "string")
    : [];
}

function normalizeIdeas(raw: unknown, category: string): Idea[] {
  const arr = Array.isArray(raw) ? raw : [];

  return arr.map((item: Record<string, unknown>, i): Idea => ({
    title: safeText(item?.title, `ایده ${i + 1}`),
    category: safeText(item?.category, category),
    description: safeText(item?.description ?? item?.idea),
    hook: safeText(item?.hook),
    script: safeText(item?.script ?? item?.scenario),
    scenes: asStringArray(item?.scenes ?? item?.sceneSuggestions),
    voiceover: safeText(item?.voiceover),
    caption: safeText(item?.caption),
    cta: safeText(item?.cta),
    hashtags: asStringArray(item?.hashtags),
    cover: safeText(item?.cover),
    audio: safeText(item?.audio),
    alternatives: asStringArray(
      item?.alternativeTitles ?? item?.alternatives
    ),
  }));
}

export default function Home() {
  const [inputs, setInputs] = useState<Inputs>(initial);

  const [theme, setTheme] = useState<ThemeMode>("system");
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [themeReady, setThemeReady] = useState(false);

  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const [saved, setSaved] = useState<SavedIdea[]>([]);

  const [authBusy, setAuthBusy] = useState(false);
  const [authModal, setAuthModal] = useState<
    "signin" | "signup" | null
  >(null);

  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [authMessage, setAuthMessage] = useState("");

  const [activeSection, setActiveSection] = useState("dashboard");

  useEffect(() => {
    const stored = localStorage.getItem("dorova-theme");

    if (
      stored === "dark" ||
      stored === "light" ||
      stored === "system"
    ) {
      setTheme(stored);
    }

    setThemeReady(true);
  }, []);

  useEffect(() => {
    if (!themeReady) return;

    const root = document.documentElement;

    root.setAttribute("data-theme", theme);
    root.style.colorScheme =
      theme === "system" ? "light dark" : theme;

    localStorage.setItem("dorova-theme", theme);
  }, [theme, themeReady]);

  useEffect(() => {
    const sectionIds = [
      "dashboard",
      "create",
      "output",
      "saved",
    ];

    const handleScroll = () => {
      let current = "dashboard";

      sectionIds.forEach((id) => {
        const element = document.getElementById(id);

        if (
          element &&
          element.getBoundingClientRect().top <= 180
        ) {
          current = id;
        }
      });

      setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!supabase) return;

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setUserEmail(data.session?.user.email ?? null);
      }
    });

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setUserEmail(session?.user.email ?? null);

        if (!session) {
          setSaved([]);
        }
      });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !userEmail) return;

    loadSaved();
  }, [userEmail]);

  const update = (
    key: keyof Inputs,
    value: string | number
  ) => {
    setInputs((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  async function loadSaved() {
    if (!supabase) return;

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setSaved([]);
      return;
    }

    const { data, error } = await supabase
      .from("saved_ideas")
      .select("id, title, payload, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) {
      setMessage(
        "دریافت ایده‌های ذخیره‌شده انجام نشد: " +
          error.message
      );
      return;
    }

    setSaved((data ?? []) as SavedIdea[]);
  }

  async function handleAuth(mode: "signin" | "signup") {
    if (!supabase) {
      setAuthMessage("اتصال به سرور برقرار نیست.");
      return;
    }

    if (!email.trim() || password.length < 8) {
      setAuthMessage(
        "ایمیل و رمز عبور حداقل ۸ کاراکتری را وارد کن."
      );
      return;
    }

    if (mode === "signup" && password !== confirmPassword) {
      setAuthMessage(
        "تکرار رمز عبور با رمز اصلی مطابقت ندارد."
      );
      return;
    }

    setAuthBusy(true);
    setAuthMessage("");

    try {
      const result =
        mode === "signup"
          ? await supabase.auth.signUp({
              email: email.trim(),
              password,
            })
          : await supabase.auth.signInWithPassword({
              email: email.trim(),
              password,
            });

      if (result.error) {
        setAuthMessage(result.error.message);
      } else if (mode === "signin") {
        setAuthModal(null);
        setAuthMessage("");
        setMessage("با موفقیت وارد DOROVA شدی.");
      } else {
        setAuthMessage(
          "ثبت‌نام انجام شد! ایمیلت را برای تأیید بررسی کن."
        );
      }
    } catch {
      setAuthMessage("خطایی رخ داد. دوباره تلاش کن.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function logout() {
    if (!supabase) return;

    const { error } = await supabase.auth.signOut();

    setMessage(
      error ? error.message : "از حساب خارج شدی."
    );
  }

  async function generate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!inputs.topic.trim()) {
      setMessage(
        "موضوع محتوا را وارد کن تا مدل خروجی دقیق‌تری بسازد."
      );
      return;
    }

    setBusy(true);
    setMessage("در حال ارسال درخواست به مدل هوش مصنوعی…");
    setIdeas([]);

    try {
      if (!supabase) {
        throw new Error("اتصال Supabase تنظیم نشده است.");
      }

      const { data, error } =
        await supabase.functions.invoke("generate", {
          body: { inputs },
        });

      if (error) {
        throw new Error(
          error.message || "ارتباط با هوش مصنوعی برقرار نشد."
        );
      }

      const normalized = normalizeIdeas(
        data?.ideas,
        inputs.category
      );

      if (!normalized.length) {
        throw new Error(
          "مدل خروجی قابل‌خواندن تولید نکرد. دوباره تلاش کن."
        );
      }

      setIdeas(normalized);

      setMessage(
        `✦ ${normalized.length} ایده با مدل ${
          data?.model || "هوش مصنوعی"
        } تولید شد.`
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "خطای ناشناخته رخ داد."
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveIdea(idea: Idea) {
    if (!supabase || !userEmail) {
      setMessage(
        "برای ذخیره آنلاین، ابتدا وارد حساب کاربری شو."
      );
      return;
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setMessage(
        "برای ذخیره ایده ابتدا دوباره وارد حساب کاربری شو."
      );
      return;
    }

    const { error } = await supabase
      .from("saved_ideas")
      .insert({
        user_id: user.id,
        title: idea.title,
        payload: idea,
      });

    if (error) {
      setMessage("ذخیره انجام نشد: " + error.message);
    } else {
      setMessage("ایده در حساب کاربری ذخیره شد.");
      await loadSaved();
    }
  }

  async function deleteSaved(id: string) {
    if (!supabase) return;

    const { error } = await supabase
      .from("saved_ideas")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage("حذف انجام نشد: " + error.message);
    } else {
      setMessage("ایده حذف شد.");
      await loadSaved();
    }
  }

  async function copyIdea(idea: Idea) {
    const text = [
      idea.title,
      `ایده: ${idea.description}`,
      `هوک: ${idea.hook}`,
      `سناریو: ${idea.script}`,
      `گویندگی: ${idea.voiceover}`,
      `کپشن: ${idea.caption}`,
      `CTA: ${idea.cta}`,
      `هشتگ‌ها: ${idea.hashtags.join(" ")}`,
      `کاور: ${idea.cover}`,
      `صوت: ${idea.audio}`,
    ].join("\n\n");

    try {
      await navigator.clipboard.writeText(text);
      setMessage("متن ایده کپی شد.");
    } catch {
      setMessage(
        "کپی خودکار در این مرورگر در دسترس نیست."
      );
    }
  }

  const savedCount = useMemo(
    () => saved.length,
    [saved]
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-name">
            DORO<span>VA</span>
          </div>
          <small>CREATIVE STUDIO</small>
        </div>

        <div className="sidebar-label">منوی اصلی</div>

        <nav className="sidebar-nav">
          <a
            href="#dashboard"
            className={`sidebar-link ${
              activeSection === "dashboard" ? "active" : ""
            }`}
          >
            ✦ داشبورد
          </a>

          <a
            href="#create"
            className={`sidebar-link ${
              activeSection === "create" ? "active" : ""
            }`}
          >
            ✧ ساخت ایده
          </a>

          <a
            href="#output"
            className={`sidebar-link ${
              activeSection === "output" ? "active" : ""
            }`}
          >
            ◈ خروجی‌ها
          </a>

          <a
            href="#saved"
            className={`sidebar-link ${
              activeSection === "saved" ? "active" : ""
            }`}
          >
            ♡ ایده‌های ذخیره‌شده
          </a>
        </nav>

        <div className="sidebar-bottom">
          <span>✦</span>
          <p>DOROVA AI</p>
          <small>
            ایده‌های بزرگ از یک جرقه شروع می‌شوند.
          </small>
        </div>
      </aside>

      <div className="main-content">
        <div className="wrap">
          <header className="nav">
            <div className="logo">
              DORO<b>VA</b>
            </div>

            <div className="navtag">
              CREATIVE IDEA STUDIO ✦
            </div>

            {isSupabaseConfigured ? (
              <div className="auth">
                {userEmail ? (
                  <>
                    <span className="hint">{userEmail}</span>
                    <button
                      className="secondary"
                      onClick={logout}
                    >
                      خروج
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="secondary"
                      onClick={() => {
                        setAuthMessage("");
                        setAuthModal("signin");
                      }}
                    >
                      ورود
                    </button>

                    <button
                      className="primary"
                      onClick={() => {
                        setAuthMessage("");
                        setAuthModal("signup");
                      }}
                    >
                      ثبت‌نام
                    </button>
                  </>
                )}
              </div>
            ) : (
              <span className="hint">
                حساب کاربری پس از تنظیم Supabase فعال می‌شود
              </span>
            )}
          </header>

          <div className="theme-menu-wrap">
            <button
              type="button"
              className="theme-menu-trigger"
              onClick={() =>
                setThemeMenuOpen(!themeMenuOpen)
              }
            >
              ◐ تم <span>⌄</span>
            </button>

            {themeMenuOpen && (
              <div className="theme-menu-dropdown">
                <button
                  type="button"
                  className={theme === "light" ? "active" : ""}
                  onClick={() => {
                    setTheme("light");
                    setThemeMenuOpen(false);
                  }}
                >
                  ☀ روشن
                </button>

                <button
                  type="button"
                  className={theme === "dark" ? "active" : ""}
                  onClick={() => {
                    setTheme("dark");
                    setThemeMenuOpen(false);
                  }}
                >
                  ☾ تاریک
                </button>

                <button
                  type="button"
                  className={theme === "system" ? "active" : ""}
                  onClick={() => {
                    setTheme("system");
                    setThemeMenuOpen(false);
                  }}
                >
                  ◐ سیستم
                </button>
              </div>
            )}
          </div>

          <section className="hero" id="dashboard">
            <div className="overline">
              جرقه‌ی بعدی از اینجا شروع می‌شه
            </div>

            <h1>
              فکر کن. خلق کن. <span>متفاوت باش.</span>
            </h1>

            <p>
              DOROVA استودیوی ایده‌پردازی محتوای توست؛
              موضوعت رو مشخص کن و با کمک هوش مصنوعی
              ایده‌های اختصاصی بساز.
            </p>
          </section>

          {!process.env.NEXT_PUBLIC_SUPABASE_URL && (
            <div className="notice">
              برای فعال شدن ثبت‌نام و ذخیره ابری، ابتدا
              پروژه Supabase بساز و متغیرهای محیطی را
              تنظیم کن. راهنما در فایل README قرار دارد.
            </div>
          )}

          <main className="grid">
            <aside className="panel" id="create">
              <h2>✦ ایده‌ات رو بساز</h2>

              <form onSubmit={generate}>
                <div className="field">
                  <label htmlFor="category">حوزه فعالیت</label>
                  <select
                    id="category"
                    value={inputs.category}
                    onChange={(e) =>
                      update("category", e.target.value)
                    }
                  >
                    {categories.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="topic">
                    موضوع دقیق محتوا
                  </label>
                  <input
                    id="topic"
                    value={inputs.topic}
                    onChange={(e) =>
                      update("topic", e.target.value)
                    }
                    placeholder="مثلاً معرفی محصول جدید یا آموزش یک مهارت"
                  />
                </div>

                <div className="field">
                  <label htmlFor="platform">
                    پلتفرم انتشار
                  </label>
                  <select
                    id="platform"
                    value={inputs.platform}
                    onChange={(e) =>
                      update("platform", e.target.value)
                    }
                  >
                    {[
                      "اینستاگرام",
                      "یوتیوب",
                      "تیک‌تاک",
                      "تلگرام",
                      "لینکدین",
                      "وبلاگ",
                      "سایر",
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="format">قالب محتوا</label>
                  <select
                    id="format"
                    value={inputs.format}
                    onChange={(e) =>
                      update("format", e.target.value)
                    }
                  >
                    {formats.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="count">تعداد ایده</label>
                  <select
                    id="count"
                    value={inputs.count}
                    onChange={(e) =>
                      update("count", Number(e.target.value))
                    }
                  >
                    {[1, 2, 3, 4, 5].map((x) => (
                      <option key={x} value={x}>
                        {x} ایده
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="goal">هدف محتوا</label>
                  <select
                    id="goal"
                    value={inputs.goal}
                    onChange={(e) =>
                      update("goal", e.target.value)
                    }
                  >
                    {[
                      "افزایش تعامل و کامنت",
                      "افزایش بازدید",
                      "آموزش و ارزش‌آفرینی",
                      "اعتمادسازی",
                      "معرفی محصول یا خدمات",
                      "افزایش فالوور",
                      "فروش",
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="tone">لحن محتوا</label>
                  <select
                    id="tone"
                    value={inputs.tone}
                    onChange={(e) =>
                      update("tone", e.target.value)
                    }
                  >
                    {[
                      "خلاقانه و ترند",
                      "صمیمی و خودمانی",
                      "حرفه‌ای و تخصصی",
                      "طنز و سرگرم‌کننده",
                      "مینیمال و لوکس",
                      "انرژی‌بخش و انگیزشی",
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="audience">مخاطب هدف</label>
                  <input
                    id="audience"
                    value={inputs.audience}
                    onChange={(e) =>
                      update("audience", e.target.value)
                    }
                    placeholder="مثلاً دانشجوها، صاحبان کسب‌وکار…"
                  />
                </div>

                <div className="field">
                  <label htmlFor="brand">
                    هویت و سبک برند
                  </label>
                  <input
                    id="brand"
                    value={inputs.brand}
                    onChange={(e) =>
                      update("brand", e.target.value)
                    }
                    placeholder="مثلاً لوکس، مینیمال، صمیمی…"
                  />
                </div>

                <div className="field">
                  <label htmlFor="notes">
                    توضیحات اختصاصی
                  </label>
                  <textarea
                    id="notes"
                    value={inputs.notes}
                    onChange={(e) =>
                      update("notes", e.target.value)
                    }
                    placeholder="هر نکته‌ای که مدل باید بداند…"
                  />
                </div>

                <button
                  className="primary"
                  type="submit"
                  disabled={busy}
                >
                  {busy
                    ? "در حال تولید…"
                    : "✦ ایده‌های من رو بساز"}
                </button>
              </form>

              <div className="saved" id="saved">
                <div className="saved-head">
                  <h3>
                    ♡ ایده‌های ذخیره‌شده ({savedCount})
                  </h3>

                  <button
                    className="secondary"
                    onClick={loadSaved}
                    disabled={!userEmail}
                  >
                    به‌روزرسانی
                  </button>
                </div>

                <div className="saved-list">
                  {!userEmail ? (
                    <div className="hint">
                      برای ذخیره و مشاهده آنلاین، وارد حساب
                      کاربری شو.
                    </div>
                  ) : saved.length ? (
                    saved.map((item) => (
                      <div
                        className="saved-item"
                        key={item.id}
                      >
                        <span>{item.title}</span>

                        <button
                          className="secondary"
                          onClick={() => deleteSaved(item.id)}
                        >
                          حذف
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="hint">
                      هنوز ایده‌ای ذخیره نکردی.
                    </div>
                  )}
                </div>
              </div>
            </aside>

            <section className="output" id="output">
              <div className="output-head">
                <h2>✧ اتاق ایده‌های DOROVA</h2>

                <span className="hint">
                  {busy
                    ? "در حال ارتباط با مدل…"
                    : "ایده‌های اختصاصی تو"}
                </span>
              </div>

              {ideas.length ? (
                <div className="cards">
                  {ideas.map((idea, i) => (
                    <article
                      className="idea"
                      key={`${idea.title}-${i}`}
                    >
                      <div className="idea-title">
                        <h3>
                          {i + 1}. {idea.title}
                        </h3>

                        <span className="tag">
                          {idea.category}
                        </span>
                      </div>

                      <p>
                        <b>توضیح ایده:</b> {idea.description}
                      </p>

                      <p>
                        <b>قلاب شروع (Hook):</b> {idea.hook}
                      </p>

                      <p>
                        <b>سناریوی کامل:</b> {idea.script}
                      </p>

                      {idea.scenes.length > 0 && (
                        <p>
                          <b>پیشنهاد صحنه‌ها:</b>{" "}
                          {idea.scenes.join(" | ")}
                        </p>
                      )}

                      <p>
                        <b>متن گویندگی:</b> {idea.voiceover}
                      </p>

                      <p>
                        <b>کپشن:</b> {idea.caption}
                      </p>

                      <p>
                        <b>دعوت به اقدام (CTA):</b> {idea.cta}
                      </p>

                      <p>
                        <b>هشتگ‌ها:</b>{" "}
                        {idea.hashtags.join(" ") || "—"}
                      </p>

                      <p>
                        <b>پیشنهاد کاور:</b> {idea.cover}
                      </p>

                      <p>
                        <b>موسیقی یا افکت:</b> {idea.audio}
                      </p>

                      {idea.alternatives.length > 0 && (
                        <p>
                          <b>عنوان‌های جایگزین:</b>{" "}
                          {idea.alternatives.join("، ")}
                        </p>
                      )}

                      <div className="actions">
                        <button
                          className="secondary"
                          onClick={() => saveIdea(idea)}
                        >
                          ♡ ذخیره در حساب
                        </button>

                        <button
                          className="secondary"
                          onClick={() => copyIdea(idea)}
                        >
                          کپی متن
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty">
                  <div className="symbol">✦</div>
                  <strong>
                    ایده‌هات اینجا متولد می‌شن
                  </strong>
                  <div>
                    موضوعت رو وارد کن و روی دکمه ساخت ایده بزن.
                  </div>
                </div>
              )}

              {message && (
                <div
                  className="status-message"
                  role="status"
                >
                  {message}
                </div>
              )}
            </section>
          </main>

          {authModal && (
            <div
              className="auth-overlay"
              onClick={() => setAuthModal(null)}
            >
              <div
                className="auth-modal premium-auth"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  className="auth-close"
                  type="button"
                  onClick={() => setAuthModal(null)}
                >
                  ×
                </button>

                <div className="auth-brand">
                  <div className="auth-logo">
                    DORO<span>VA</span>
                  </div>
                  <div className="auth-brand-caption">
                    CREATIVE IDEA STUDIO
                  </div>
                </div>

                <div className="auth-heading">
                  <span className="auth-eyebrow">
                    WELCOME TO DOROVA
                  </span>

                  <h2>
                    {authModal === "signup"
                      ? "حساب خودت رو بساز"
                      : "خوش برگشتی!"}
                  </h2>

                  <p>
                    {authModal === "signup"
                      ? "به فضای خلاقیت و ایده‌های تازه خوش اومدی."
                      : "برای ادامه مسیر خلاقیتت وارد حساب شو."}
                  </p>
                </div>

                <div className="auth-tabs">
                  <button
                    type="button"
                    className={
                      authModal === "signin" ? "active" : ""
                    }
                    onClick={() => {
                      setAuthModal("signin");
                      setAuthMessage("");
                    }}
                  >
                    ورود
                  </button>

                  <button
                    type="button"
                    className={
                      authModal === "signup" ? "active" : ""
                    }
                    onClick={() => {
                      setAuthModal("signup");
                      setAuthMessage("");
                    }}
                  >
                    ثبت‌نام
                  </button>
                </div>

                <div className="auth-fields">
                  <label>آدرس ایمیل</label>

                  <input
                    className="auth-input"
                    type="email"
                    dir="ltr"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />

                  <label>رمز عبور</label>

                  <div className="auth-password-wrap">
                    <input
                      className="auth-input"
                      type={showPassword ? "text" : "password"}
                      dir="ltr"
                      placeholder="حداقل ۸ کاراکتر"
                      value={password}
                      onChange={(e) =>
                        setPassword(e.target.value)
                      }
                    />

                    <button
                      type="button"
                      className="auth-eye"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                    >
                      {showPassword
                        ? "مخفی‌کردن"
                        : "نمایش"}
                    </button>
                  </div>

                  {authModal === "signup" && (
                    <>
                      <label>تکرار رمز عبور</label>

                      <div className="auth-password-wrap">
                        <input
                          className="auth-input"
                          type={
                            showConfirmPassword
                              ? "text"
                              : "password"
                          }
                          dir="ltr"
                          placeholder="رمز عبور را دوباره وارد کن"
                          value={confirmPassword}
                          onChange={(e) =>
                            setConfirmPassword(e.target.value)
                          }
                        />

                        <button
                          type="button"
                          className="auth-eye"
                          onClick={() =>
                            setShowConfirmPassword(
                              !showConfirmPassword
                            )
                          }
                        >
                          {showConfirmPassword
                            ? "مخفی‌کردن"
                            : "نمایش"}
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {authModal === "signin" && (
                  <div className="auth-forgot">
                    ورود با ایمیل و رمز عبور
                  </div>
                )}

                <button
                  className="primary auth-submit"
                  type="button"
                  disabled={authBusy}
                  onClick={() => {
                    if (
                      authModal === "signup" &&
                      password !== confirmPassword
                    ) {
                      setAuthMessage(
                        "تکرار رمز عبور با رمز اصلی مطابقت ندارد."
                      );
                      return;
                    }

                    handleAuth(authModal);
                  }}
                >
                  {authBusy
                    ? "لطفاً صبر کن..."
                    : authModal === "signup"
                      ? "ساخت حساب کاربری"
                      : "ورود به DOROVA"}

                  <span>✦</span>
                </button>

                {(authMessage || message) && (
                  <div
                    className="auth-message"
                    role="status"
                  >
                    {authMessage || message}
                  </div>
                )}

                <div className="auth-bottom">
                  با ورود به DOROVA، وارد فضای اختصاصی
                  ایده‌پردازی خودت می‌شی.
                </div>
              </div>
            </div>
          )}

          <div className="foot">
            ساخته شده با عشق توسط درسا احسانی‌پور ©
          </div>
        </div>
      </div>
    </div>
  );
}
