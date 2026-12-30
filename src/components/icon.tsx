const paths = {
  overview: "M3 4a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1ZM14 4a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1ZM3 15a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1ZM14 15a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1Z",
  users: "M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1M16 4.3a4 4 0 0 1 0 7.4M18 14.5a5 5 0 0 1 4 5v.5",
  spark: "M10 3c1.2 6.5 2.5 7.8 9 9-6.5 1.2-7.8 2.5-9 9-1.2-6.5-2.5-7.8-9-9 6.5-1.2 7.8-2.5 9-9ZM19 2v6m-3-3h6M20 17v4m-2-2h4",
  cube: "m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10",
  character: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1ZM3 7v-4h4m10 0h4v4M3 17v4h4m10 0h4v-4",
  layers: "m12 2 10 5-10 5L2 7Zm-10 10 10 5 10-5M2 17l10 5 10-5",
  shield: "M12 2 3.5 5v6c0 5 3.5 8.5 8.5 11 5-2.5 8.5-6 8.5-11V5ZM8.5 12l2.5 2.5 5-5",
  journal: "M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h3",
  logout: "M10 3H4v18h6m-1-9h12m-5-5 5 5-5 5",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "m6 6 12 12M6 18 18 6",
  right: "m9 6 6 6-6 6",
  left: "m15 6-6 6 6 6",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  back: "M20 12H4m6-6-6 6 6 6",
  refresh: "M20 9a8.5 8.5 0 0 0-15-2L3 10m0-6v6h6M4 15a8.5 8.5 0 0 0 15 2l2-3m0 6v-6h-6",
  calendar: "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16",
  coins: "M17 7c0 3-14 3-14 0s14-3 14 0ZM3 7v5c0 1.2 3 2 7 2M3 12v5c0 1.2 3 2 7 2M17 7v2M22 16a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z",
  alert: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 7v6m0 3v.1",
  plus: "M12 4v16M4 12h16",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6",
  edit: "m4 16 13-13 4 4-13 13-5 1zM14 6l4 4",
  eye: "M2 12Q12 -4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  photo: "M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M15 8h.1",
  video: "M3 6h12v12H3zM15 10l6-4v12l-6-4",
  text: "M4 5h16M4 10h16M4 15h12M4 20h8",
  trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7",
};

export type IconName = keyof typeof paths;

export function Icon({ name, size = 19 }: { name: IconName; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
