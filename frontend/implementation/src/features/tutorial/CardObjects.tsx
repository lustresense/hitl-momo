"use client";

import { LegacyGlyph, OwnerIcon } from "@/src/components/ui/owner-icons";
import { TUTORIAL_COPY } from "@/src/domain/copy/tutorial";
import { DRAWABLE_OBJECTS, type DrawableBehavior } from "@/src/domain/levels";

const GROUP_ORDER: readonly DrawableBehavior[] = ["solid", "danger", "neutral"];

/**
 * Kartu 3 (baru, permintaan Dias 2026-12-09): daftar 20 benda yang dikenal model,
 * dikelompokkan menurut perilakunya di game (aman / bahaya / hiasan). Hanya dibaca, tanpa praktik.
 * Isi diambil dari katalog & behavior map di `src/domain/levels.ts`, jadi ikut berubah bila label model berubah.
 */
export function CardObjects() {
  return (
    <div className="tut-scene tut-objects" data-testid="r83-tut-objects" aria-label={TUTORIAL_COPY.objectsAriaLabel}>
      {GROUP_ORDER.map((behavior) => {
        const group = TUTORIAL_COPY.objectGroups[behavior];
        const items = DRAWABLE_OBJECTS.filter((o) => o.behavior === behavior);
        return (
          <section
            key={behavior}
            className={`tut-objects__group tut-objects__group--${behavior}`}
            aria-label={group.title}
            data-testid={`r83-tut-objects-${behavior}`}
          >
            <header className="tut-objects__head">
              <span className={`tut-zone__badge tut-objects__badge tut-objects__badge--${behavior}`}>
                {behavior === "solid" ? <OwnerIcon name="check" size={16} /> : null}
                {behavior === "danger" ? <LegacyGlyph name="close" size={16} /> : null}
                {group.title}
              </span>
              <span className="tut-objects__note">{group.note}</span>
            </header>
            <ul className="tut-objects__list">
              {items.map((o) => (
                <li key={o.labelId} className="tut-objects__item">
                  {o.displayName}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
