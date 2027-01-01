import { useEffect, useRef, useState } from "react";
import { illustrationUrl, type PicturedProduct } from "~/lib/productImage";

/** Decorative: the product name is always written next to it, so alt stays empty. */
export function ProductPicture({
  product,
  className,
  eager = false,
}: {
  product: PicturedProduct;
  className?: string;
  eager?: boolean;
}) {
  const fallback = illustrationUrl(product);
  const [brokenUrl, setBrokenUrl] = useState("");
  const src = product.imageUrl && product.imageUrl !== brokenUrl ? product.imageUrl : fallback;
  const ref = useRef<HTMLImageElement>(null);

  // A photo can fail before React attaches onError, so check once more after mounting.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0 && src !== fallback) setBrokenUrl(src);
  }, [src, fallback]);

  return (
    <img
      ref={ref}
      src={src}
      alt=""
      width={400}
      height={400}
      loading={eager ? "eager" : "lazy"}
      className={className}
      onError={() => {
        if (src !== fallback) setBrokenUrl(src);
      }}
    />
  );
}
