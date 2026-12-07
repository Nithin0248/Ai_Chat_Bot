import "./globals.css";
import { AuthProvider } from "../context/AuthContext";

export const metadata = {
  title: "AI Chatbot",
  description: "Real-time AI chatbot built with Next.js, Express, Socket.io and MongoDB",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
