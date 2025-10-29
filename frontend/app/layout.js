import "./globals.css";

export const metadata = {
  title: "Email Classifier - Powered by AI",
  description: "Classify your emails using OpenAI GPT-4o",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body suppressHydrationWarning={true}>{children}</body>
    </html>
  );
}
