import React, { useEffect, useState } from "react";
import { STORE_CONFIG } from "@/config/store.config";

interface SplashScreenProps {
  durationMs?: number;
  logoSrc?: string;
  onFinish?: () => void;
}

export function SplashScreen({
  durationMs = 2150,
  logoSrc = "/logo.png",
  onFinish,
}: SplashScreenProps) {
  const storeConfig = STORE_CONFIG as Record<string, any>;
  const storeName: string = storeConfig.name || "Maison M";
  const storageKey = `splash_shown_${storeConfig.slug || "store"}`;

  const [currentSrc, setCurrentSrc] = useState<string>(
    storeConfig.logoUrl || storeConfig.logo || logoSrc
  );
  const [shouldRender, setShouldRender] = useState<boolean>(true);
  const [isExiting, setIsExiting] = useState<boolean>(false);

  useEffect(() => {
    // =========================================================================
    // CONTROLE DE SESSÃO: Remova o bloco abaixo se quiser exibir em todo reload
    // =========================================================================
    try {
      if (typeof window !== "undefined" && window.sessionStorage.getItem(storageKey)) {
        setShouldRender(false);
        onFinish?.();
        return;
      }
      window.sessionStorage.setItem(storageKey, "true");
    } catch {
      // Ignora falhas de storage em navegação privada restrita
    }
    // =========================================================================

    const exitDuration = 620;
    const exitTimer = window.setTimeout(() => {
      setIsExiting(true);
    }, Math.max(950, durationMs - exitDuration));

    const finishTimer = window.setTimeout(() => {
      setShouldRender(false);
      onFinish?.();
    }, durationMs);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(finishTimer);
    };
  }, [durationMs, onFinish, storageKey]);

  if (!shouldRender) return null;

  return (
    <div
      role="status"
      aria-label={`Carregando ${storeName}`}
      className={`fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden select-none ${
        isExiting ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      <style>{`
        @keyframes m-monogram-reveal {
          0% {
            opacity: 0;
            transform: scale(0.92) translateY(12px);
            filter: blur(6px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
            filter: blur(0px);
          }
        }

        @keyframes m-hairline-expand {
          0% {
            transform: scaleX(0);
            opacity: 0;
          }
          35% {
            opacity: 0.7;
          }
          100% {
            transform: scaleX(1);
            opacity: 0.32;
          }
        }

        @keyframes m-frame-fade {
          0% {
            opacity: 0;
            transform: scale(0.97);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes m-sheen-sweep {
          0% {
            transform: translateX(-140%) skewX(-22deg);
            opacity: 0;
          }
          40% {
            opacity: 0.45;
          }
          100% {
            transform: translateX(220%) skewX(-22deg);
            opacity: 0;
          }
        }

        @keyframes m-progress-line {
          0% {
            transform: scaleX(0);
          }
          100% {
            transform: scaleX(1);
          }
        }

        .m-logo-reveal {
          animation: m-monogram-reveal 0.85s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .m-hairline {
          animation: m-hairline-expand 1s cubic-bezier(0.22, 1, 0.36, 1) 0.15s forwards;
          transform: scaleX(0);
        }

        .m-editorial-frame {
          animation: m-frame-fade 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        .m-sheen {
          animation: m-sheen-sweep 1.35s cubic-bezier(0.25, 1, 0.5, 1) 0.45s forwards;
        }

        .m-progress {
          transform-origin: center;
          animation: m-progress-line var(--m-duration, 1600ms) cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      {/* Cortinas de saída (Superior e Inferior) para transição editorial */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1/2 bg-[#050505] transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isExiting ? "-translate-y-full" : "translate-y-0"
        }`}
      />
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 bottom-0 h-1/2 bg-[#050505] transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isExiting ? "translate-y-full" : "translate-y-0"
        }`}
      />

      {/* Camada de conteúdo central */}
      <div
        className={`relative z-10 flex h-full w-full flex-col items-center justify-center px-6 transition-all duration-500 ease-out ${
          isExiting ? "scale-95 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        {/* Brilho radial sutil atrás do monograma */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[240px] w-[240px] rounded-full opacity-20 blur-3xl sm:h-[320px] sm:w-[320px]"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.06) 55%, transparent 75%)",
          }}
        />

        {/* Moldura arquitetônica ultrafina */}
        <div
          aria-hidden="true"
          className="m-editorial-frame pointer-events-none absolute inset-4 border border-white/10 sm:inset-8"
        >
          {/* Detalhes minimalistas nos 4 cantos */}
          <span className="absolute -left-[1px] -top-[1px] h-3 w-3 border-l border-t border-white/45" />
          <span className="absolute -right-[1px] -top-[1px] h-3 w-3 border-r border-t border-white/45" />
          <span className="absolute -bottom-[1px] -left-[1px] h-3 w-3 border-b border-l border-white/45" />
          <span className="absolute -bottom-[1px] -right-[1px] h-3 w-3 border-b border-r border-white/45" />
        </div>

        {/* Linha horizontal arquitetônica */}
        <div
          aria-hidden="true"
          className="m-hairline pointer-events-none absolute w-[220px] border-t border-white/20 sm:w-[320px]"
        />

        {/* Container do Monograma com reflexo acetinado */}
        <div className="m-logo-reveal relative flex items-center justify-center overflow-hidden p-4">
          <img
            src={currentSrc}
            alt={storeName}
            aria-label={storeName}
            onError={() => {
              if (currentSrc !== "/logo.png") {
                setCurrentSrc("/logo.png");
              }
            }}
            className="h-auto w-[150px] max-w-[46vw] object-contain sm:w-[190px]"
          />

          {/* Reflexo de luz diagonal */}
          <div
            aria-hidden="true"
            className="m-sheen pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          />
        </div>

        {/* Filete de progresso centralizado minimalista */}
        <div className="mt-8 flex flex-col items-center gap-3">
          <div className="h-[1px] w-24 overflow-hidden bg-white/15 sm:w-32">
            <div
              className="m-progress h-full w-full bg-white/85"
              style={
                {
                  "--m-duration": `${Math.max(900, durationMs - 550)}ms`,
                } as React.CSSProperties
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default SplashScreen;