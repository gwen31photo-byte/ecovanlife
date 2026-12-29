"use client";

import { useEffect } from "react";

const SLOT_ID = "budget-vanlife-gear-slot";

export function BudgetVanlifeGearPlacement() {
  useEffect(() => {
    const slot = document.getElementById(SLOT_ID);
    if (!slot) return;

    const originalParent = slot.parentNode;
    const originalNext = slot.nextSibling;

    const place = () => {
      const tools = document.getElementById("hgame")?.closest("section");
      if (!tools?.parentNode) return;
      if (slot.previousElementSibling !== tools) {
        tools.parentNode.insertBefore(slot, tools.nextSibling);
      }
    };

    place();

    return () => {
      if (originalParent) {
        originalParent.insertBefore(slot, originalNext);
      }
    };
  }, []);

  return null;
}
