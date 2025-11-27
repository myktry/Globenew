import "./globals.css";

export const metadata = {
  title: "Journey Around Earth",
  description: "Explore countries on a 3D globe or play a guessing game",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
