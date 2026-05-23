"use client";

import Navbar from "./components/Navbar";
import Hero from "./components/home/Hero";
import ScannerSection from "./components/home/ScannerSection";

export default function Home() {
  return (
    <div className="flex flex-col items-center min-h-screen">
      <Navbar />
      <Hero />
      <div className="lg:hidden my-6 h-px w-[60%] bg-linear-to-r from-transparent via-gray-200/80 to-transparent" />
      <ScannerSection />
    </div>
  );
}
