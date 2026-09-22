import Hero from "../components/Hero";
import FeaturedDrops from "../components/FeaturedDrops";
import Philosophy from "../components/Philosophy";
import Testimonials from "../components/Testimonials";

export default function HomePage({ onLoginOpen }) {
  return (
    <>
      <Hero onLoginOpen={onLoginOpen} />
      <FeaturedDrops />
      <Philosophy />
      <Testimonials />
    </>
  );
}
