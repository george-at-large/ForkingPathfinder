import "./globals.css";
export const metadata = {
  title: "ForkingPathfinder — The 2027 Forecasting Challenge",
  description:
    "Make 24 predictions about AI, technology and the world in 2027. Compare your judgment as the evidence comes in.",
  icons: { icon: "/favicon.svg" },
  referrer: "no-referrer",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
