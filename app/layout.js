import "./globals.css";

export const metadata = {
  title: "Mohol - Stream Movies & TV Shows",
  description: "Your ultimate streaming platform for the latest movies and TV shows.",
};

export const viewport = {
  themeColor: "#0F0F0F",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ backgroundColor: "var(--color-bg)", color: "var(--color-text)", margin: 0 }}>
        {children}
      </body>
    </html>
  );
}
