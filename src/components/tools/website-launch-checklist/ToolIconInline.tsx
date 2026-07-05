const ICON_PATHS: Record<string, string> = {
  globe: '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M3 12h18M12 3c2.5 2.5 4 5.5 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.5-4-9s1.5-6.5 4-9Z"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M9 20h6M12 16v4"/>',
  search: '<circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="m20 20-3.5-3.5"/>',
  bolt: '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M13 2 4.09 12.96H11L10 22l9.91-10.96H13L13 2Z"/>',
  person: '<circle cx="12" cy="4.5" r="2" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M4.5 9 12 11l7.5-2M12 11v4m0 0-3 7m3-7 3 7"/>',
  shield: '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M12 2 4 5.5v6C4 16 7.6 19.4 12 21c4.4-1.6 8-5 8-9.5v-6L12 2Z"/>',
  chart: '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M3 3v18h18"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m7 16 4-4 4 4 4-8"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m4 7 8 6 8-6"/>',
  document: '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M14 3v5h5M9 13h6M9 17h4"/>',
  cart: '<circle cx="9" cy="20" r="1.3" fill="currentColor" stroke="none"/><circle cx="18" cy="20" r="1.3" fill="currentColor" stroke="none"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M3 4h2l2.4 12.1a1.5 1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.47-1.18L20.5 8H6"/>',
  code: '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m9 8-5 4 5 4M15 8l5 4-5 4"/>',
  rocket: '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M12 2c3 1.5 5 5 5 9 0 2-1 4-2 5l-3 3-3-3c-1-1-2-3-2-5 0-4 2-7.5 5-9Z"/><circle cx="12" cy="10" r="1.7" stroke="currentColor" stroke-width="1.5"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M9 18c-1.5 0-3 1-3.5 3.5C8 21 9 19.5 9 18ZM15 18c1.5 0 3 1 3.5 3.5-2.5.5-3.5-1-3.5-3.5Z"/>',
  checklist: '<path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M9.5 1.5h5v3h-5z"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" d="m8.5 11 1.2 1.2L11.5 10M8.5 16l1.2 1.2 1.8-2"/><path stroke="currentColor" stroke-width="1.5" stroke-linecap="round" d="M13.5 11.5h3M13.5 16.5h3"/>',
};

interface ToolIconInlineProps {
  icon: string;
  size?: number;
}

export function ToolIconInline({ icon, size = 20 }: ToolIconInlineProps) {
  const path = ICON_PATHS[icon] ?? ICON_PATHS.bolt;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      dangerouslySetInnerHTML={{ __html: path }}
    />
  );
}
