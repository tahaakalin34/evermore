import { StoryExperience } from "@/components/story/story-experience";
import { CreateYours } from "@/components/creator/create-yours";
import { CommunityGallery } from "@/components/community/community-gallery";

export default function Home() {
  return (
    <main>
      <StoryExperience />
      <CreateYours />
      <CommunityGallery />
      <footer className="border-t border-white/6 px-6 py-10 text-center">
        <p className="font-mono text-[10px] tracking-[0.34em] text-[#5C5366]">EVERMORE</p>
        <p className="mt-2 font-mono text-[10px] tracking-[0.12em] text-[#3E3748]">
          made of glyphs, light, and two people · no accounts, no tracking
        </p>
      </footer>
    </main>
  );
}