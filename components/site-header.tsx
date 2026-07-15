import Link from "next/link";
import type { ReactNode } from "react";

import styles from "./site-header.module.css";

type SiteHeaderProps = {
  active: "canvas" | "planner";
  action?: ReactNode;
};

export function SiteHeader({ active, action }: SiteHeaderProps) {
  return (
    <header className={styles.header}>
      <Link className={styles.wordmark} href="/canvas" aria-label="OAIL.AI home">
        OAIL<span>.AI</span>
      </Link>
      <nav className={styles.nav} aria-label="Primary navigation">
        <Link href="/canvas" aria-current={active === "canvas" ? "page" : undefined}>
          Canvas
        </Link>
        <Link href="/planner" aria-current={active === "planner" ? "page" : undefined}>
          Planner
        </Link>
      </nav>
      {action ? <div className={styles.action}>{action}</div> : null}
    </header>
  );
}
