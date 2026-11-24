import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/sections/HeroSection";
import TechMarquee3DSection from "@/components/sections/TechMarquee3DSection";
import TechLoopSection from "@/components/sections/TechLoopSection";
import AboutSection from "@/components/sections/AboutSection";
import OverviewSection from "@/components/sections/OverviewSection";
import SkillsSection from "@/components/sections/SkillsSection";
import ThoughtLineSection from "@/components/sections/ThoughtLineSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import LaptopShowcaseSection from "@/components/sections/LaptopShowcaseSection";
import EngineeringSection from "@/components/sections/EngineeringSection";
import CertificationsSection from "@/components/sections/CertificationsSection";
import ExperienceSection from "@/components/sections/ExperienceSection";
import InviteSection from "@/components/sections/InviteSection";
import ContactSection from "@/components/sections/ContactSection";
import ScrollTheme from "@/components/ui/ScrollTheme";
import SmoothScroll from "@/components/ui/SmoothScroll";
import BackToTop from "@/components/ui/BackToTop";
import FloatingChatbot from "@/components/ui/FloatingChatbot";
import PortfolioBackground from "@/components/ui/PortfolioBackground";
import GradualBlur from "@/components/GradualBlur";
import IntroGate from "@/components/ui/IntroGate";
import HeroContactCard from "@/components/ui/HeroContactCard";

export default function Home() {
  return (
    <>
      <IntroGate />
      <div id="site-root">
        <PortfolioBackground />
        <SmoothScroll />
        <ScrollTheme />
        <a href="#about" className="skip">Skip to content</a>
        <Navbar />
        <main>
          <HeroSection />
          <TechMarquee3DSection />
          <div className="hero-contact-slot hero-contact-slot--desktop container">
            <HeroContactCard />
          </div>
          <AboutSection />
          <OverviewSection />
          <SkillsSection />
          <ThoughtLineSection />
          <ProjectsSection />
          <LaptopShowcaseSection />
          <EngineeringSection />
          <CertificationsSection />
          <ExperienceSection />
          <InviteSection />
          <ContactSection />
          <TechLoopSection showHeading={false} variant="footer" />
        </main>
        <Footer />
        <GradualBlur
          position="bottom"
          target="page"
          height="1.75rem"
          strength={0.32}
          layers={1}
          curve="ease-in"
          exponential
          autoHide
          zIndex={30}
          className="edge-blur"
        />
        <BackToTop />
      </div>
      <FloatingChatbot />
    </>
  );
}
