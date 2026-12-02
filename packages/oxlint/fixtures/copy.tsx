// oxlint-disable-next-line schnau/no-em-dash-copy -- fixture: an em dash in a string
export const label = "Stand — heute";

export const detail = (count: number) =>
  // oxlint-disable-next-line schnau/no-em-dash-copy -- fixture: an em dash in a template
  `${count} Stunden — Vertretung`;

export function Footer() {
  return (
    <footer>
      {/* oxlint-disable-next-line schnau/no-em-dash-copy -- fixture: an em dash in JSX text */}
      <p>Planer — dein Schulplaner</p>
      <iframe title="Stundenplan" src="/plan" sandbox="" />
    </footer>
  );
}

// Hyphens and en dashes pass, and so does an em dash in a comment: Stand — heute.
export const range = "8–10 Uhr - Raum 2";
