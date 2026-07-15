"use client";

import { CanvasGrid } from "@/components/canvas/canvas-grid";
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
    </main>
  );
}
