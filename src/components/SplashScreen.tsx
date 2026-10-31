"use client";

import { useEffect, useState } from "react";

type Phase = "enter" | "hold" | "exit" | "gone";

export function SplashScreen() {
  const [phase, setPhase] = useState<Phase>("enter");

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      const t = window.setTimeout(() => setPhase("gone"), 200);
      return () => window.clearTimeout(t);
    }

    const holdSplash =
      new URLSearchParams(window.location.search).has("holdSplash");
    const exitAt = holdSplash ? 60_000 : 950;
    const goneAt = holdSplash ? 60_500 : 1450;

    const hold = window.setTimeout(() => setPhase("hold"), 40);
    const exit = window.setTimeout(() => setPhase("exit"), exitAt);
    const gone = window.setTimeout(() => setPhase("gone"), goneAt);

    return () => {
      window.clearTimeout(hold);
      window.clearTimeout(exit);
      window.clearTimeout(gone);
    };
  }, []);

  if (phase === "gone") return null;

  const exiting = phase === "exit";

  return (
    <>
      <style>{`
        @keyframes wembley-splash-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes wembley-splash-rise {
          from { opacity: 0; transform: translateY(28px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes wembley-splash-slide-up {
          from { opacity: 1; transform: translateY(0); }
          to { opacity: 0; transform: translateY(-18%); }
        }
        @keyframes wembley-splash-fade-soft {
          to { opacity: 0; transform: translateY(-10px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .wembley-splash,
          .wembley-splash-inner {
            animation: none !important;
          }
        }
      `}</style>
      <div
        className="wembley-splash"
        aria-hidden={exiting}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 80,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          color: "#eef4ef",
          background:
            "radial-gradient(circle at 50% 28%, #1a8a58 0%, transparent 42%), linear-gradient(165deg, #0f6b45 0%, #0a4a30 55%, #083828 100%)",
          animation: exiting
            ? "wembley-splash-slide-up 480ms cubic-bezier(0.4, 0, 0.2, 1) forwards"
            : "wembley-splash-fade-in 280ms ease-out both",
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            width: 280,
            height: 280,
            borderRadius: 999,
            background: "rgba(238, 244, 239, 0.08)",
            filter: "blur(8px)",
            transform: "translateY(-18%)",
          }}
        />
        <div
          className="wembley-splash-inner"
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: "0.35rem",
            animation: exiting
              ? "wembley-splash-fade-soft 320ms ease-in forwards"
              : "wembley-splash-rise 520ms cubic-bezier(0.22, 1, 0.36, 1) both",
          }}
        >
          <svg
            viewBox="0 0 220 56"
            fill="none"
            aria-hidden
            style={{
              width: "min(58vw, 180px)",
              color: "rgba(238, 244, 239, 0.88)",
              marginBottom: "0.7rem",
            }}
          >
            <path
              d="M10 48 C40 8, 180 8, 210 48"
              stroke="currentColor"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              d="M78 48 V28 M142 48 V28"
              stroke="currentColor"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </svg>
          <p
            style={{
              margin: 0,
              fontSize: "clamp(2.2rem, 9vw, 3rem)",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              lineHeight: 1,
            }}
          >
            Wembley
          </p>
          <p
            style={{
              margin: 0,
              fontSize: "0.95rem",
              fontWeight: 500,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              opacity: 0.78,
            }}
          >
            Park check
          </p>
        </div>
      </div>
    </>
  );
}
