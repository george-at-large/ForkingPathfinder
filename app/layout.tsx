import "./globals.css";
export const metadata = {
  title: "ForkingPathfinder — The 2027 Forecasting Challenge",
  description:
    "Make 24 predictions about AI in 2027, with 12 optional questions. Compare your outlook with experts and track your score.",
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
