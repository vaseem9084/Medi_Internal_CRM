import "./tailwind.css";
import Providers from "./providers";

export const metadata = {
  title: "Internal CRM",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased bg-gray-100">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
