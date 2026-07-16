import Link from "next/link";
import type { ReactNode } from "react";

import { OailLogo } from "./oail-logo";
import styles from "./site-header.module.css";

type SiteHeaderProps = {
  active: "canvas" | "planner";
  action?: ReactNode;
};

export function SiteHeader({ active, action }: SiteHeaderProps) {
  return (
    <header className={styles.header}>
      <Link className={styles.wordmark} href="/canvas" aria-label="OAIL home">
        <OailLogo className={styles.logo} decorative variant="white" />
      </Link>
      <nav className={styles.nav} aria-label="Primary navigation">
        <Link
          aria-current={active === "canvas" ? "page" : undefined}
          aria-label="Open business model canvas"
          href="/canvas"
          title="Business model canvas"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <rect height="6" rx="1" width="6" x="3" y="3" />
            <rect height="6" rx="1" width="6" x="15" y="3" />
            <rect height="6" rx="1" width="6" x="3" y="15" />
            <rect height="6" rx="1" width="6" x="15" y="15" />
          </svg>
        </Link>
        <Link
          aria-current={active === "planner" ? "page" : undefined}
          aria-label="Open goals planner"
          href="/planner"
          title="Goals planner"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M4 6h10M18 6h2M4 12h3M11 12h9M4 18h8M16 18h4" />
            <circle cx="16" cy="6" r="2" />
            <circle cx="9" cy="12" r="2" />
            <circle cx="14" cy="18" r="2" />
          </svg>
        </Link>
      </nav>
      {action ? <div className={styles.action}>{action}</div> : null}
    </header>
  );
}
