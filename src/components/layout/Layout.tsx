import { ReactNode, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import TopBar from "./TopBar";
import Header from "./Header";
import Footer from "./Footer";
import ChatWidget from "@/components/chat/ChatWidget";
import SocialSidebar from "./SocialSidebar";
import ConnectivityBanner from "@/components/ui/ConnectivityBanner";
import HighlightsMarquee from "@/components/common/HighlightsMarquee";

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [autoHide, setAutoHide] = useState(true);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const { pathname } = useLocation();
  const shouldHide = autoHide && isScrolled;
  const showHighlights = !["/career", "/contact"].includes(pathname);
  const standalonePresentation = pathname === "/animated-presentation";
  const translatorChrome = pathname === "/live-translator" ? "hidden" : "";

  return (
    <div className="min-h-screen flex flex-col w-full overflow-x-hidden">
      <ConnectivityBanner />
      {!standalonePresentation && <div className={`${translatorChrome} fixed top-0 left-0 right-0 z-50`}>
        <div
          className={`relative transition-all duration-300 overflow-hidden ${shouldHide ? "max-h-0" : "max-h-[40px]"}`}
        >
          <TopBar />
          <button
            onClick={() => setAutoHide(!autoHide)}
            title={autoHide ? "Auto-hide ON" : "Auto-hide OFF"}
            className="absolute top-1/2 -translate-y-1/2 right-2 z-[60] flex items-center gap-0.5 rounded-full px-1 py-0.5 text-[8px] font-bold uppercase tracking-wider transition-all duration-200 shadow-sm border border-white/20 backdrop-blur-sm cursor-pointer"
            style={{
              background: autoHide
                ? "linear-gradient(135deg, #22c55e, #16a34a)"
                : "linear-gradient(135deg, #ef4444, #dc2626)",
            }}
          >
            <span
              className="block h-2 w-2 rounded-full bg-white shadow transition-transform duration-200"
            />
            <span className="text-white/90 leading-none pr-0.5">
              {autoHide ? "on" : "off"}
            </span>
          </button>
        </div>
        <Header hideNav={shouldHide} />
      </div>}
      {!standalonePresentation && <div aria-hidden="true" className={`${translatorChrome} h-[60px] md:h-[100px] lg:h-[140px] shrink-0 bg-primary`} />}
      <main className="flex-1">{children}</main>
      {!standalonePresentation && <div className={translatorChrome}>
        {showHighlights && <HighlightsMarquee />}
        <Footer />
        <ChatWidget />
        <SocialSidebar />
      </div>}
    </div>
  );
};

export default Layout;
