import { Mail } from "lucide-react";
import { DownloadAppSection } from "./sections/DownloadAppSection";
import { Footer } from "./sections/Footer";
import { SeoHead } from "@/components/seo/SeoHead";

export default function Support(): JSX.Element {
  return (
    <div className="min-h-screen bg-white">
      <SeoHead
        title="Cloop Support Center — Help & Account Assistance"
        description="Get help with your Cloop learning account, wallet top-ups, and AI tutor sessions."
        canonicalPath="/support"
      />
      <DownloadAppSection />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-widest text-purple-700 mb-3">
            Support
          </p>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight text-zinc-950">
            Support Center
          </h1>
          <p className="mt-4 text-base sm:text-lg text-zinc-600 leading-relaxed">
            Need help with Cloop Web? Write to us and our support team will get back to you.
          </p>
        </div>

        <div className="mt-10 rounded-2xl border border-purple-200/70 bg-[#FAF8FF] p-6 shadow-xs sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-200 bg-purple-50 text-purple-700">
              <Mail className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-zinc-950">Email our support team</h2>
              <p className="mt-2 text-sm sm:text-[15px] text-zinc-600 leading-relaxed">
                For account questions, technical issues, or anything else, reach us at:
              </p>
              <a
                href="mailto:support@cloopapp.com"
                className="mt-4 inline-block text-base sm:text-lg font-bold text-purple-700 underline underline-offset-4 hover:text-purple-900"
              >
                support@cloopapp.com
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border-t border-zinc-200">
        <Footer />
      </div>
    </div>
  );
}
