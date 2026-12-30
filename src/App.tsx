import { FormEvent, MouseEvent, useEffect, useMemo, useRef, useState } from "react";
import { OwlIcon } from "./components/OwlIcon";
import { PomodoroWidget } from "./components/PomodoroWidget";
import { QuotesWidget } from "./components/QuotesWidget";
import { SiteViewerModal } from "./components/SiteViewerModal";
import { WelcomeModal } from "./components/WelcomeModal";
import {
  HERO_CHIPS,
  matchLocalRecommendations,
  OwlSite,
  PACKS,
  SITES,
} from "./data/owlData";

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [category, setCategory] = useState<string>("الكل");
  const [search, setSearch] = useState<string>("");
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = readStorage<unknown>("fav", []);
    return Array.isArray(saved)
      ? saved.filter((item): item is string => typeof item === "string")
      : [];
  });
  const [showPacks, setShowPacks] = useState<boolean>(() => {
    try {
      return localStorage.getItem("packs") !== "0";
    } catch {
      return true;
    }
  });
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem("theme") === "dark";
    } catch {
      return false;
    }
  });
  const [userName, setUserName] = useState<string>(() => {
    try {
      return (localStorage.getItem("name") || "").trim().slice(0, 30);
    } catch {
      return "";
    }
  });

  const [isWinking, setIsWinking] = useState(false);
  const winkTimerRef = useRef<number | null>(null);

  const [helperQuery, setHelperQuery] = useState("");
  const [helperMessage, setHelperMessage] = useState("");
  const [helperResults, setHelperResults] = useState<OwlSite[]>([]);

  const [viewerSite, setViewerSite] = useState<OwlSite | null>(null);
  const [quotesOpen, setQuotesOpen] = useState(false);
  const [pomoOpen, setPomoOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      // Ignore storage write errors
    }
  }, [isDark]);

  useEffect(() => {
    return () => {
      if (winkTimerRef.current !== null) {
        window.clearTimeout(winkTimerRef.current);
      }
    };
  }, []);

  const allCategories = useMemo(
    () => ["الكل", "المفضلة", ...Array.from(new Set(SITES.map((s) => s.c)))],
    []
  );

  const activePack = useMemo(
    () => PACKS.find((p) => p.key === category) ?? null,
    [category]
  );

  const filteredSites = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SITES.filter((site) => {
      const matchesCategory =
        category === "الكل"
          ? true
          : activePack
          ? activePack.names.includes(site.n)
          : category === "المفضلة"
          ? favorites.includes(site.u)
          : site.c === category;

      const matchesSearch = `${site.n} ${site.d} ${site.c}`
        .toLowerCase()
        .includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [category, activePack, favorites, search]);

  const toggleFavorite = (url: string) => {
    setFavorites((prev) => {
      const next = prev.includes(url)
        ? prev.filter((item) => item !== url)
        : [...prev, url];
      try {
        localStorage.setItem("fav", JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  };

  const togglePacks = () => {
    setShowPacks((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("packs", next ? "1" : "0");
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  };

  const handleOwlClick = () => {
    setIsWinking(false);
    if (winkTimerRef.current !== null) {
      window.clearTimeout(winkTimerRef.current);
    }
    window.requestAnimationFrame(() => {
      setIsWinking(true);
      winkTimerRef.current = window.setTimeout(() => {
        setIsWinking(false);
      }, 700);
    });
  };

  const handleHelperSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = helperQuery.trim();
    if (!q) return;
    const found = matchLocalRecommendations(q);
    setHelperResults(found);
    setHelperMessage(
      found.length
        ? "دي ترشيحاتي:"
        : "ملقتش ترشيح مناسب. جرّب توصف طلبك بشكل تاني، مثلًا: ترجمة، صور، برمجة."
    );
  };

  const handleSiteClick = (
    e: MouseEvent<HTMLAnchorElement>,
    site: OwlSite
  ) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    setViewerSite(site);
  };

  const handleChipClick = (cat: string) => {
    setCategory(cat);
    setSearch("");
    document.getElementById("sites")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSaveName = (name: string) => {
    setUserName(name);
    try {
      localStorage.setItem("name", name);
    } catch {
      // Ignore storage write errors
    }
    setWelcomeOpen(false);
  };

  const handleQuotesToggle = (open: boolean) => {
    setQuotesOpen(open);
    if (open) setPomoOpen(false);
  };

  const handlePomoToggle = (open: boolean) => {
    setPomoOpen(open);
    if (open) setQuotesOpen(false);
  };

  return (
    <>
      <header className="owl-header">
        <div className="w">
          <div className="brand">
            <button
              type="button"
              className={`owl-mascot-btn${isWinking ? " wink" : ""}`}
              aria-label="البومة تغمز"
              onClick={handleOwlClick}
            >
              <OwlIcon size={52} animated />
            </button>
            <div>
              <h1 className="owl-h1" dir="ltr">
                OWL
              </h1>
              <small>مواقع وأدوات مجانية</small>
            </div>
          </div>

          <nav className="menu" aria-label="التنقل الرئيسي">
            <a href="#home">الرئيسية</a>
            <a href="#packs">الباقات</a>
            <a href="#sites">المواقع</a>
          </nav>

          <div className="hact">
            <button
              type="button"
              className="owl-btn owl-who-btn"
              title={userName ? "تغيير الاسم" : "اكتب اسمك"}
              onClick={() => setWelcomeOpen(true)}
            >
              {userName ? `👋 أهلًا، ${userName}` : "👋 سجّل اسمك"}
            </button>
            <button
              type="button"
              className="owl-btn owl-theme-btn"
              aria-label={
                isDark ? "رجوع للمظهر الفاتح" : "تشغيل المظهر الداكن"
              }
              onClick={() => setIsDark((prev) => !prev)}
            >
              {isDark ? "☀️ فاتح" : "🌙 داكن"}
            </button>
            <a className="cta" href="#helper">
              رشّحلي موقع
            </a>
          </div>
        </div>
      </header>

      <div className="w" id="home">
        <section className="hero">
          <div>
            <p className="eyebrow">دليلك للمذاكرة والشغل</p>
            <p className="owl-title">
              دوّر أقل.
              <br />
              أنجز أكتر.
            </p>
            <p className="lead">
              مواقع وأدوات مجانية في مكان واحد. منصات المدرسين ممكن تكون باشتراك.
              اضغط النجمة عشان تحفظ الموقع في المفضلة.
            </p>
            <div className="acts">
              <a className="cta" href="#sites">
                تصفّح المواقع ←
              </a>
              <a className="cta alt" href="#packs">
                شوف الباقات
              </a>
            </div>
            <div className="chips">
              {HERO_CHIPS.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => handleChipClick(chip.category)}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <div className="slides">
            <div className="feature">
              <OwlIcon size={300} />
              <div>
                <p>ثانوية عامة • المنهج المصري</p>
                <p className="owl-title">ذاكر بذكاء</p>
                <p>
                  منصات ومصادر للمنهج المصري متجمعة في باقة «طالب ثانوي».
                </p>
              </div>
            </div>
            <div className="feature work">
              <OwlIcon size={300} />
              <div>
                <p>شغل ومكتب • ملفات وسيرة ذاتية</p>
                <p className="owl-title">اشتغل أسرع</p>
                <p>
                  أدوات للملفات والشغل اليومي متجمعة في باقة «الموظف».
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <main className="w owl-main" dir="rtl" lang="ar">
        <h2 className="owl-h2" id="packs">
          باقات تساعدك تختار
        </h2>
        <button
          type="button"
          className="owl-btn"
          aria-controls="box"
          aria-expanded={showPacks}
          onClick={togglePacks}
        >
          {showPacks ? "إخفاء الباقات" : "إظهار الباقات"}
        </button>

        {showPacks && (
          <div id="box">
            <p>إنت عايز تعمل إيه؟ اختار باقة وهتظهر لك المواقع المناسبة.</p>
            <div className="owl-packs-grid">
              {PACKS.map((pack) => {
                const pressed = category === pack.key;
                return (
                  <button
                    key={pack.key}
                    type="button"
                    className="owl-btn"
                    aria-pressed={pressed}
                    onClick={() => {
                      setCategory(pressed ? "الكل" : pack.key);
                      setSearch("");
                    }}
                  >
                    {pack.key}
                    <small>
                      {pack.subtitle} · {pack.names.length} مواقع
                    </small>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <h2 className="owl-h2" id="helper">
          مساعد الاختيار
        </h2>
        <p>اكتب إنت عايز تعمل إيه، وأنا أرشحلك المناسب.</p>
        <form className="owl-helper-form" onSubmit={handleHelperSubmit}>
          <input
            className="owl-input"
            value={helperQuery}
            onChange={(e) => setHelperQuery(e.target.value)}
            placeholder="مثلًا: عايز أصمم لوجو"
            aria-label="إنت عايز تعمل إيه"
            required
            maxLength={300}
          />
          <button
            type="submit"
            className="owl-btn owl-btn-rect owl-btn-accent"
          >
            رشّحلي
          </button>
        </form>
        {helperMessage && <p role="status">{helperMessage}</p>}
        {helperResults.length > 0 && (
          <ul className="owl-helper-list">
            {helperResults.map((site) => (
              <li key={site.u}>
                <a
                  className="owl-site-link"
                  href={site.u}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => handleSiteClick(e, site)}
                >
                  {site.n}
                </a>
                <small className="owl-small">{site.d}</small>
              </li>
            ))}
          </ul>
        )}

        <h2 className="owl-h2" id="sites">
          كل المواقع
        </h2>
        <input
          className="owl-input"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث: ترجمة، PDF، برمجة..."
          aria-label="بحث"
        />
        <nav className="owl-tabs" aria-label="الأقسام">
          {allCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              className="owl-btn owl-btn-rect"
              aria-pressed={cat === category}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </nav>

        <div className="owl-sites-grid">
          {filteredSites.map((site) => {
            const isFav = favorites.includes(site.u);
            return (
              <article className="owl-site-card" key={site.u}>
                <div>
                  <a
                    className="owl-site-link"
                    href={site.u}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => handleSiteClick(e, site)}
                  >
                    {site.n}
                  </a>
                  <small className="owl-small">{site.d}</small>
                </div>
                <button
                  type="button"
                  className="owl-btn owl-star"
                  aria-label={`مفضلة ${site.n}`}
                  aria-pressed={isFav}
                  onClick={() => toggleFavorite(site.u)}
                >
                  {isFav ? "★" : "☆"}
                </button>
              </article>
            );
          })}
        </div>

        {filteredSites.length === 0 && (
          <p style={{ marginTop: 16 }}>
            {category === "المفضلة" && !search.trim()
              ? "لسه مفيش مفضلة. اضغط ☆ جنب أي موقع."
              : "مفيش نتائج. جرّب كلمة تانية أو اختار «الكل»."}
          </p>
        )}
      </main>

      <footer className="owl-footer">
        <div dir="ltr">powered by zyad abdu ismail</div>
        <div>الملكية الفكرية محفوظة للمالك</div>
      </footer>

      <QuotesWidget isOpen={quotesOpen} onToggle={handleQuotesToggle} />
      <PomodoroWidget
        isOpen={pomoOpen}
        onToggle={handlePomoToggle}
        hasViewerOpen={Boolean(viewerSite)}
      />
      <SiteViewerModal site={viewerSite} onClose={() => setViewerSite(null)} />
      <WelcomeModal
        isOpen={welcomeOpen}
        initialName={userName}
        onSave={handleSaveName}
        onClose={() => setWelcomeOpen(false)}
      />
    </>
  );
}
