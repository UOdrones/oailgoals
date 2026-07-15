import { formatCurrency } from "@/lib/format";
import { projectPortfolio, projectProduct } from "@/lib/planner/calculations";
import type { Horizon, Product } from "@/lib/planner/types";

import styles from "./planner.module.css";

type ProjectionSummaryProps = {
  products: Product[];
  horizon: Horizon;
};

export function ProjectionSummary({ products, horizon }: ProjectionSummaryProps) {
  const portfolio = projectPortfolio(products, horizon);

  return (
    <section className={styles.projection} aria-label="Portfolio projection">
      <div className={styles.sectionHeading}>
        <p className={styles.sequence}>PORTFOLIO / LIVE MODEL</p>
        <h2 id="projection-heading">{horizon} month projection</h2>
      </div>

      <div className={styles.projectionTable} role="table" aria-label="Product revenue projections">
        <div className={`${styles.projectionRow} ${styles.projectionLabels}`} role="row">
          <span role="columnheader">Product</span>
          <span role="columnheader">MRR</span>
          <span role="columnheader">ARR</span>
          <span role="columnheader">One-time</span>
        </div>
        {products.map((product) => {
          const projection = projectProduct(product, horizon);
          return (
            <div className={styles.projectionRow} role="row" key={product.id}>
              <strong role="cell">{product.name || "Untitled product"}</strong>
              <span role="cell">{formatCurrency(projection.mrr)}</span>
              <span role="cell">{formatCurrency(projection.arr)}</span>
              <span role="cell">{formatCurrency(projection.oneTimeRevenue)}</span>
            </div>
          );
        })}
      </div>

      <div className={styles.portfolioTotal} aria-live="polite">
        <strong>Portfolio total</strong>
        <span><small>MRR</small><b data-total="mrr">{formatCurrency(portfolio.mrr)}</b></span>
        <span><small>ARR</small><b data-total="arr">{formatCurrency(portfolio.arr)}</b></span>
        <span><small>One-time</small><b data-total="one-time">{formatCurrency(portfolio.oneTimeRevenue)}</b></span>
      </div>
    </section>
  );
}
