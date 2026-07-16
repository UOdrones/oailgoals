"use client";

import { CanvasGrid } from "@/components/canvas/canvas-grid";
import { OailLogo } from "@/components/oail-logo";
import { SiteHeader } from "@/components/site-header";

import styles from "@/components/canvas/canvas.module.css";

export default function CanvasPage() {
  return (
    <main className={styles.page}>
      <SiteHeader
        active="canvas"
        action={
          <button className={styles.action} onClick={() => window.print()} type="button">
            Export canvas PDF
          </button>
        }
      />
      <div aria-hidden="true" className={styles.printBrand} data-testid="canvas-print-logo">
        <OailLogo className={styles.printLogo} decorative variant="blue" />
        <span>Business Model Canvas</span>
      </div>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>BUSINESS MODEL CANVAS</p>
        <h1>
          One platform. <span>Three field products.</span>
        </h1>
        <p className={styles.lede}>
          Field-native intelligence connecting the field, office, and edge.
        </p>
      </header>
      <CanvasGrid />
      <footer className={styles.printNote}>
        OAIL Business Model Canvas · July 15, 2026 · Source: OAIL Goals strategy design.
      </footer>
      <div
        aria-hidden="true"
        className={styles.printWatermark}
        data-testid="canvas-print-watermark"
      >
        <OailLogo className={styles.watermarkLogo} decorative variant="blue" />
      </div>
    </main>
  );
}
