import { CANVAS_BLOCKS } from "@/lib/canvas-content";

import styles from "./canvas.module.css";

export function CanvasGrid() {
  return (
    <section className={styles.grid} aria-label="Business Model Canvas">
      {CANVAS_BLOCKS.map((block, index) => (
        <article
          className={`${styles.block} ${styles[block.id]}`}
          key={block.id}
          style={{ "--block-number": `"${String(index + 1).padStart(2, "0")}"` } as React.CSSProperties}
        >
          <h2>{block.title}</h2>
          <ul>
            {block.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}
