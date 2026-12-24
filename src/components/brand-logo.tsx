import { useCallback, useEffect, useRef, useState } from "react";

import { images } from "@/lib/images";

const alt = "CSR Contabilidade";
type Variant = "light" | "dark";
type Stage = "primary" | "fallback" | "text";

function LogoImage({ variant, visibility, className }: { variant: Variant; visibility: string; className: string }) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [stage, setStage] = useState<Stage>("primary");
  const primarySrc = variant === "dark" ? images.logoDark : images.logo;
  const fallbackSrc = variant === "dark" ? images.logo : null;
  const src = stage === "fallback" && fallbackSrc ? fallbackSrc : primarySrc;

  const fail = useCallback(() => {
    setStage((current) => (current === "primary" && fallbackSrc ? "fallback" : "text"));
  }, [fallbackSrc]);

  // Uma falha anterior à hidratação nem sempre dispara onError; confere também a imagem já concluída.
  useEffect(() => {
    const image = imageRef.current;
    if (stage !== "text" && image?.complete && image.naturalWidth === 0) fail();
  }, [fail, stage, src]);

  if (stage === "text") {
    return (
      <span role="img" aria-label={alt} className={`brand-logo-text ${visibility} ${className}`}>
        <strong>CSR</strong>
        <span>Contabilidade</span>
      </span>
    );
  }

  return (
    <img
      ref={imageRef}
      src={src}
      alt={alt}
      width={1658}
      height={887}
      onError={fail}
      data-logo-variant={variant}
      data-logo-stage={stage}
      className={`brand-logo ${visibility} ${className} ${stage === "fallback" ? "brand-logo-fallback" : ""}`}
    />
  );
}

/**
 * Usa a logo azul no tema claro e a versão própria para fundos escuros no tema escuro ou com `onDark`.
 * Se a versão escura falhar, a azul aparece sobre uma placa branca; se as imagens falharem, a marca em texto assume.
 */
export function BrandLogo({ onDark = false, className = "" }: { onDark?: boolean; className?: string }) {
  if (onDark) return <LogoImage variant="dark" visibility="block" className={className} />;

  return (
    <>
      <LogoImage variant="light" visibility="block dark:hidden" className={className} />
      <LogoImage variant="dark" visibility="hidden dark:block" className={className} />
    </>
  );
}
