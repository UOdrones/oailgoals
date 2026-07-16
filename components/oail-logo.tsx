import Image from "next/image";
import type { ComponentPropsWithoutRef } from "react";

import styles from "./oail-logo.module.css";

type OailLogoProps = {
  variant: "white" | "blue";
  decorative?: boolean;
} & Omit<ComponentPropsWithoutRef<"span">, "children">;

export function OailLogo({
  variant,
  className,
  decorative = false,
  ...rest
}: OailLogoProps) {
  return (
    <span
      {...rest}
      aria-hidden={decorative || rest["aria-hidden"]}
      className={`${styles.frame} ${className ?? ""}`}
    >
      <Image
        alt={decorative ? "" : "OAIL"}
        fill
        priority
        sizes="(max-width: 760px) 120px, 160px"
        src={`/brand/oail-logo-${variant}.png`}
      />
    </span>
  );
}
