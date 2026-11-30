import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface GetAppSectionProps {
  onOpenSignIn: () => void;
}

export const GetAppSection = ({ onOpenSignIn }: GetAppSectionProps): JSX.Element => {
  const navigate = useNavigate();

  return (
    <section id="get" className="w-full bg-white text-zinc-950 scroll-mt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24 text-center">
        <div className="rounded-3xl border border-purple-200/80 bg-[#FAF8FF] px-6 sm:px-12 py-10 sm:py-12 shadow-xs">
          <h2 className="text-3xl sm:text-4xl lg:text-[2.5rem] font-extrabold tracking-tight leading-tight text-zinc-950">
            Try Cloop free for 7 days.
          </h2>

          <p className="mt-4 text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl mx-auto">
            Pick a chapter and see which concepts your child can already use on their own.
          </p>

          <div className="mt-8">
            <Button
              type="button"
              onClick={() => navigate("/signup")}
              className="h-12 px-8 bg-black hover:bg-zinc-800 text-white text-sm sm:text-base font-bold rounded-full shadow-sm"
            >
              Start free trial
            </Button>
          </div>

          <p className="mt-6 text-sm text-zinc-500">
            Already have an account?{" "}
            <button
              type="button"
              onClick={onOpenSignIn}
              className="text-zinc-950 hover:text-purple-700 font-semibold underline underline-offset-4"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </section>
  );
};
