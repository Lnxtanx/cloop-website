import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { LandingNavbar } from "./sections/DownloadAppSection";
import { HeroSection } from "./sections/HeroSection";
import { HowItWorksSection } from "./sections/HowItWorksSection";
import { ResearchSection } from "./sections/ResearchSection";
import { CriticalThinkingSection } from "./sections/CriticalThinkingSection";
import { StudentsParentsSection } from "./sections/StudentsParentsSection";
import { TeachersSection } from "./sections/TeachersSection";
import { GetAppSection } from "./sections/GetAppSection";
import { SourcesSection } from "./sections/SourcesSection";
import { SignInModal } from "./sections/SignInModal";
import { Footer } from "./sections/Footer";
import { SeoHead, toAbsoluteSiteUrl } from "@/components/seo/SeoHead";

const homepageSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Course",
      "name": "Cloop Socratic AI Tutoring (CBSE & ICSE Classes 5–12)",
      "description": "Concept-mastery tutoring aligned to CBSE and ICSE school chapters through guided Socratic questioning.",
      "provider": {
        "@type": "EducationalOrganization",
        "name": "Cloop",
        "sameAs": toAbsoluteSiteUrl("/"),
      },
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "How is Cloop different from ChatGPT for school students?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Instead of giving copy-paste answers, Cloop uses Socratic questioning mapped to CBSE and ICSE chapters so students explain concepts in their own words and retain them for exams.",
          },
        },
        {
          "@type": "Question",
          "name": "Which school boards and classes does Cloop support?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Cloop is mapped to CBSE, ICSE, IB, and IGCSE chapters across Classes 5 to 12 in Mathematics, Science, Social Studies, English, Hindi, and Computer Science.",
          },
        },
        {
          "@type": "Question",
          "name": "How does Cloop pricing work?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "New accounts receive ₹15 starter wallet credit and pay-as-you-go top-ups start from ₹5 with no monthly lock-in.",
          },
        },
      ],
    },
  ],
};

const Index = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [signInOpen, setSignInOpen] = useState(false);

  // Redirect logged-in users directly to their learning dashboard
  useEffect(() => {
    const token = localStorage.getItem("cloop_token");
    if (token) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  // Support deep links like /#mastery, /#research, /#compare, /#students, /#teachers, /#lesson, or /?signin=1
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("signin") === "1") {
      setSignInOpen(true);
    }

    if (location.hash) {
      const targetId = location.hash.replace(/^#/, "");
      if (targetId === "login-card") {
        setSignInOpen(true);
        return;
      }
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 50);
      }
    }
  }, [location.hash, location.search]);

  return (
    <div className="min-h-screen bg-white font-['Inter',system-ui,sans-serif] flex flex-col">
      <SeoHead
        title="Cloop — The Socratic AI Tutor for CBSE & ICSE (Classes 5–12)"
        description="Cloop turns CBSE and ICSE chapters into guided Socratic conversations so students master concepts deeply instead of memorizing answers."
        canonicalPath="/"
        structuredData={homepageSchema}
      />
      <LandingNavbar onOpenSignIn={() => setSignInOpen(true)} />

      <main className="flex-1">
        <HeroSection />
        <HowItWorksSection />
        <ResearchSection />
        <CriticalThinkingSection />
        <StudentsParentsSection />
        <TeachersSection />
        <GetAppSection onOpenSignIn={() => setSignInOpen(true)} />
        <SourcesSection />
      </main>

      <div className="bg-white border-t border-zinc-200">
        <Footer />
      </div>

      <SignInModal open={signInOpen} onOpenChange={setSignInOpen} />
    </div>
  );
};

export default Index;
