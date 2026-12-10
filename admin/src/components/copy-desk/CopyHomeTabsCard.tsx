"use client";

import type { CopyTabsConfig } from "./copy-data";

type Props = {
  tabs: CopyTabsConfig;
  onChange: (next: CopyTabsConfig) => void;
};

const fieldClass =
  "mt-1 h-10 w-full rounded-lg border border-slate-200/90 bg-white px-3 text-[13px] text-slate-900 outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10";
const labelClass = "block text-[11px] font-semibold text-slate-600";

export function CopyHomeTabsCard({ tabs, onChange }: Props) {
  function patch(partial: Partial<CopyTabsConfig>) {
    onChange({ ...tabs, ...partial });
  }

  return (
    <section className="rounded-2xl border border-[#e8eaee] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <p className="text-[11px] font-semibold tracking-[0.12em] text-violet-800 uppercase">
        Home tabs
      </p>
      <h2 className="mt-1 text-[16px] font-bold tracking-[-0.02em] text-slate-900">
        Bottom bar labels
      </h2>
      <p className="mt-0.5 max-w-2xl text-[12px] text-slate-500">
        Text under the Home, Redeem, and Stylish icons. 16 characters each.
        The app picks this up on the next sign-in.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <label className={labelClass}>
          Home
          <input
            className={fieldClass}
            maxLength={16}
            value={tabs.home}
            onChange={(e) => patch({ home: e.target.value })}
          />
        </label>
        <label className={labelClass}>
          Redeem
          <input
            className={fieldClass}
            maxLength={16}
            value={tabs.redeem}
            onChange={(e) => patch({ redeem: e.target.value })}
          />
        </label>
        <label className={labelClass}>
          Stylish
          <input
            className={fieldClass}
            maxLength={16}
            value={tabs.stylish}
            onChange={(e) => patch({ stylish: e.target.value })}
          />
        </label>
      </div>
    </section>
  );
}
