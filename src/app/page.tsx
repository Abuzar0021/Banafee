import Preloader from "@/components/Preloader";
import Hero from "@/components/sections/Hero";
import Marquee from "@/components/sections/Marquee";
import About from "@/components/sections/About";
import Mission from "@/components/sections/Mission";
import Problem from "@/components/sections/Problem";
import Brands from "@/components/sections/Brands";
import Heritage from "@/components/sections/Heritage";
import Leadership from "@/components/sections/Leadership";
import Market from "@/components/sections/Market";
import Strategy from "@/components/sections/Strategy";
import Expansion from "@/components/sections/Expansion";
import Growth from "@/components/sections/Growth";
import Model from "@/components/sections/Model";
import Gallery from "@/components/sections/Gallery";
import Invest from "@/components/sections/Invest";
import NewsTeaser from "@/components/sections/NewsTeaser";
import Contact from "@/components/sections/Contact";
import { getAllPosts } from "@/lib/posts";

export const revalidate = 300;

export default async function Home() {
  const posts = (await getAllPosts()).slice(0, 3);

  return (
    <>
      <Preloader />
      <Hero />
      <Marquee />
      <About />
      <Mission />
      <Problem />
      <Brands />
      <Heritage />
      <Leadership />
      <Market />
      <Strategy />
      <Expansion />
      <Growth />
      <Model />
      <Gallery />
      <Invest />
      <NewsTeaser posts={posts} />
      <Contact />
    </>
  );
}
