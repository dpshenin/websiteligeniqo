import React from "react";
import { MacbookScroll } from "@/components/ui/macbook-scroll";

export default function MacbookScrollDemo() {
  return (
    <div className="w-full overflow-hidden bg-transparent">
      <MacbookScroll
        title={
          <span>
            One GTM system.
            <br />
            Every signal connected.
          </span>
        }
        src="/assets/ligeniqo-dashboard.svg"
        showGradient={false}
      />
    </div>
  );
}
