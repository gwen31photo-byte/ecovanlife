import Link from "next/link";
import { budgetVanlifeGear } from "@/content/budget-vanlife-gear";
import styles from "./budget-vanlife-gear.module.css";

export function BudgetVanlifeGear() {
  const titleId = "budget-vanlife-gear-title";

  return (
    <aside
      id="budget-vanlife-gear"
      className={styles.box}
      aria-labelledby={titleId}
    >
      <h2 id={titleId} className={styles.title}>
        {budgetVanlifeGear.title}
      </h2>
      <p className={styles.intro}>{budgetVanlifeGear.intro}</p>
      <ol className={styles.list}>
        {budgetVanlifeGear.items.map((item) => (
          <li key={item.productId} className={styles.item}>
            <h3 className={styles.heading}>{item.heading}</h3>
            <p className={styles.body}>{item.body}</p>
            <p className={styles.action}>
              <a
                href={item.href}
                target="_blank"
                rel="sponsored nofollow noopener"
                data-product={item.productId}
              >
                {item.button}
              </a>
            </p>
          </li>
        ))}
      </ol>
      <p className={styles.more}>
        <Link href={budgetVanlifeGear.moreHref}>{budgetVanlifeGear.moreLabel}</Link>
      </p>
      <p className={styles.disclosure}>{budgetVanlifeGear.disclosure}</p>
    </aside>
  );
}
