import Nav from "@/components/site/Nav";
import Footer from "@/components/site/Footer";
import { Backdrop } from "@/components/site/ui";

export default function SiteLayout({ children }) {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-background">
      <Backdrop />
      <div className="relative">
        <Nav />
        <main>{children}</main>
        <Footer />
      </div>
    </div>
  );
}