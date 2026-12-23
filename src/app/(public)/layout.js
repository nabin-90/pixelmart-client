import AiAssistant from "@/app/components/ai/AiAssistant";
import Footer from "@/app/components/layout/Footer";
import Navbar from "@/app/components/layout/Navbar";

export default function PublicLayout({ children }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-paper"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <AiAssistant />
    </div>
  );
}
