const steps = [
  {
    title: "도서 등록하기",
    description:
      "상단의 도서 등록 메뉴에서 제목과 줄거리를 입력하고 저장하세요.",
  },
  {
    title: "등록한 책 찾아보기",
    description:
      "도서 목록에서 책을 고르면 표지와 줄거리를 볼 수 있어요. 상세 화면에서 책 정보를 수정하거나 삭제할 수 있어요.",
  },
  {
    title: "표지 만들기",
    description:
      "책의 상세 화면에서 표지 생성 버튼을 눌러 줄거리에 어울리는 표지를 만들 수 있어요.",
  },
];

/* ---------- 표지 예시 (시안용 그림) ---------- */
const coverArt = {
  star: (
    <>
      <defs>
        <linearGradient id="cv-star" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1b2250" />
          <stop offset="1" stopColor="#4a56b8" />
        </linearGradient>
      </defs>
      <rect width="200" height="300" fill="url(#cv-star)" />
      <g fill="#fff7d6">
        <circle cx="40" cy="48" r="2.4" />
        <circle cx="150" cy="36" r="3" />
        <circle cx="110" cy="80" r="1.8" />
        <circle cx="168" cy="110" r="2.2" />
      </g>
      <circle cx="132" cy="150" r="26" fill="#ffe9a8" />
      <path d="M0 250 Q60 205 120 238 T200 222 V300 H0Z" fill="#12163a" />
      <rect x="82" y="212" width="26" height="22" fill="#2a3170" />
      <path d="M78 212 L95 198 L112 212Z" fill="#2a3170" />
      <rect x="91" y="221" width="6" height="13" fill="#ffd36b" />
    </>
  ),
  sea: (
    <>
      <defs>
        <linearGradient id="cv-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6d9b0" />
          <stop offset=".45" stopColor="#f0a78a" />
          <stop offset="1" stopColor="#2a6f86" />
        </linearGradient>
      </defs>
      <rect width="200" height="300" fill="url(#cv-sea)" />
      <circle cx="100" cy="128" r="34" fill="#fff1d6" />
      <path d="M0 170 Q50 150 100 170 T200 170 V300 H0Z" fill="#2a6f86" />
      <path d="M0 200 Q50 180 100 200 T200 200 V300 H0Z" fill="#1f5870" />
      <path d="M0 232 Q50 214 100 232 T200 232 V300 H0Z" fill="#164559" />
    </>
  ),
  forest: (
    <>
      <defs>
        <linearGradient id="cv-forest" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9efd9" />
          <stop offset="1" stopColor="#b7cc9a" />
        </linearGradient>
      </defs>
      <rect width="200" height="300" fill="url(#cv-forest)" />
      <circle cx="148" cy="70" r="20" fill="#fff6c9" />
      <path d="M30 250 L62 150 L94 250Z" fill="#3c6b46" />
      <path d="M80 250 L120 120 L160 250Z" fill="#2f5a3a" />
      <path d="M140 250 L166 170 L192 250Z" fill="#3c6b46" />
      <rect y="246" width="200" height="54" fill="#27492f" />
    </>
  ),
};

const titleColor = { star: "#fff", sea: "#164559", forest: "#27492f" };

function Cover({ kind, title, author, width, rotate = 0, alignRight = false }) {
  const height = width * 1.5;
  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        borderRadius: "4px 10px 10px 4px",
        overflow: "hidden",
        transform: `rotate(${rotate}deg)`,
        boxShadow: "0 10px 24px rgba(0,0,0,.18), 0 2px 4px rgba(0,0,0,.1)",
      }}
    >
      <svg
        viewBox="0 0 200 300"
        width={width}
        height={height}
        preserveAspectRatio="none"
        style={{ position: "absolute", inset: 0 }}
        aria-hidden="true"
      >
        {coverArt[kind]}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: "6%",
          background: "linear-gradient(90deg, rgba(0,0,0,.22), transparent)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "10%",
          right: "8%",
          top: "7%",
          textAlign: alignRight ? "right" : "left",
          color: titleColor[kind],
          fontWeight: 800,
          fontSize: width * 0.12,
          lineHeight: 1.2,
          letterSpacing: "-0.02em",
        }}
      >
        {title}
      </div>
      <div
        style={{
          position: "absolute",
          left: "10%",
          bottom: "5%",
          color: "#fff",
          fontSize: Math.max(9, width * 0.07),
          opacity: 0.9,
        }}
      >
        {author}
      </div>
    </div>
  );
}

function CoverStack() {
  return (
    <div
      className="d-none d-md-block flex-shrink-0 position-relative"
      style={{ width: 370, height: 330 }}
      aria-hidden="true"
    >
      <div style={{ position: "absolute", left: 0, top: 50 }}>
        <Cover kind="sea" title="바다의 기억" author="한서진" width={136} rotate={-8} />
      </div>
      <div style={{ position: "absolute", right: 0, top: 44 }}>
        <Cover kind="forest" title="숲속 편지" author="이도윤" width={136} rotate={8} alignRight />
      </div>
      <div style={{ position: "absolute", left: 101, top: 0, zIndex: 2 }}>
        <Cover kind="star" title="별빛 아래의 서점" author="김하늘" width={168} />
      </div>
      <div
        className="text-muted small text-center w-100"
        style={{ position: "absolute", bottom: -8, zIndex: 3 }}
      >
        줄거리로 만든 AI 표지 예시
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="py-4 py-md-5">
      <section
        aria-labelledby="home-title"
        className="card card-outline p-4 p-md-5 overflow-hidden"
      >
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4">
          <div style={{ maxWidth: "26rem" }}>
            <h1
              id="home-title"
              className="display-6 fw-bold mb-3"
              style={{ color: "#37352f", wordBreak: "keep-all" }}
            >
              AI 표지 생성 도서 관리 시스템
            </h1>

            <p
              className="text-muted lh-lg mb-0"
              style={{ wordBreak: "keep-all" }}
            >
              책 제목과 줄거리를 기록해 나만의 서재를 만들어 보세요.<br />
              등록한 책은 언제든 다시 찾아볼 수 있고, 줄거리에 어울리는 표지도 AI로 만들 수 있어요.
            </p>
          </div>

          <CoverStack />
        </div>
      </section>

      <section aria-labelledby="guide-title" className="mt-4 mt-md-5">
        <h2 id="guide-title" className="h5 fw-bold mb-3">
          이용 방법
        </h2>

        <ol className="row g-3 list-unstyled mb-0">
          {steps.map(({ title, description }, index) => (
            <li key={title} className="col-12 col-md-4">
              <div className="h-100 card card-outline p-3 p-lg-4">
                <h3 className="h6 fw-bold mb-2" style={{ color: "#37352f" }}>
                  {index + 1}. {title}
                </h3>

                <p
                  className="text-muted lh-lg mb-0"
                  style={{ wordBreak: "keep-all" }}
                >
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}