import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Features from "./components/Features";
import Preview from "./components/Preview";


export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#030712] text-white">
      
      {/* Background Glow */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-[-120px] top-[-120px] h-[350px] w-[350px] rounded-full bg-blue-500/20 blur-3xl" />

        <div className="absolute bottom-[-120px] right-[-120px] h-[350px] w-[350px] rounded-full bg-cyan-500/20 blur-3xl" />
      </div>

      <Navbar />
      <Hero />
      <Features />
      <Preview />
    </main>
  );
}