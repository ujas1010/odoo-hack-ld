import { Link } from "react-router-dom";
import { webRoutes } from "@/config/routes";
import {
  Compass,
  ArrowRight,
  Sparkles,
  MapPin,
  Calendar,
  DollarSign,
  Share2,
  CheckCircle2,
  Globe2,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/ui/reveal";
import { LogoMark } from "@/components/shared/logo-mark";
import { useAuthStore } from "@/stores/auth-store";

export function HomePage() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);

  const featuredDestinations = [
    {
      id: "paris",
      name: "Paris",
      country: "France",
      popularity: "98% Popular",
      image:
        "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
      tag: "Art & Gastronomy",
    },
    {
      id: "tokyo",
      name: "Tokyo",
      country: "Japan",
      popularity: "97% Popular",
      image:
        "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80",
      tag: "Tech & Culture",
    },
    {
      id: "rome",
      name: "Rome",
      country: "Italy",
      popularity: "95% Popular",
      image:
        "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=800&q=80",
      tag: "Ancient History",
    },
    {
      id: "bali",
      name: "Bali",
      country: "Indonesia",
      popularity: "94% Popular",
      image:
        "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80",
      tag: "Tropical Paradise",
    },
  ];

  const features = [
    {
      icon: Calendar,
      title: "Interactive Itinerary Builder",
      description:
        "Map multi-city stops, schedule activities day by day with conflict detection, and order your daily adventures seamlessly.",
    },
    {
      icon: DollarSign,
      title: "Live Reactive Budget Engine",
      description:
        "Automatic real-time calculation combining scheduled activity prices and categorized manual expenses (flights, hotels, meals).",
    },
    {
      icon: Share2,
      title: "Public Sharing & Deep Copy",
      description:
        "Share sanitized public trip links with friends or copy an existing itinerary into your account in a single click.",
    },
    {
      icon: Sparkles,
      title: "Smart AI Activity Suggestions",
      description:
        "Generate paced, custom-tailored activity recommendations based on your destination catalog and travel style.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#F7F8FA] flex flex-col selection:bg-[#FF6B3D]/30">
      {/* Top Glass Navigation Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#0B0D10]/80 border-b border-white/5 anim-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <Link to={webRoutes.home} className="flex items-center gap-2.5 group">
            <LogoMark />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#A1A7B3]">
            <a
              href="#features"
              className="nav-underline relative hover:text-[#F7F8FA] transition-colors duration-200"
            >
              Features
            </a>
            <a
              href="#destinations"
              className="nav-underline relative hover:text-[#F7F8FA] transition-colors duration-200"
            >
              Destinations
            </a>
            <a
              href="#how-it-works"
              className="nav-underline relative hover:text-[#F7F8FA] transition-colors duration-200"
            >
              How It Works
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {accessToken ? (
              <Link to={webRoutes.dashboard}>
                <Button className="group font-semibold shadow-md shadow-[#FF6B3D]/25">
                  <span>Open Dashboard</span>
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to={webRoutes.login}>
                  <Button
                    variant="ghost"
                    className="font-semibold text-sm text-[#A1A7B3] hover:text-[#F7F8FA]"
                  >
                    Sign In
                  </Button>
                </Link>
                <Link to={webRoutes.login}>
                  <Button className="group font-semibold shadow-md shadow-[#FF6B3D]/25">
                    <span>Start Planning Free</span>
                    <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section with Ambient Sunset Glow */}
        <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
          {/* Ambient Sunset Glow Backing */}
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[650px] bg-[radial-gradient(circle,rgba(255,107,61,0.18)_0%,transparent_65%)] blur-3xl -z-10 pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
            <div className="anim-reveal [--delay:80ms] inline-flex items-center gap-2 rounded-full border border-[#FF6B3D]/30 bg-[#13181F] px-4 py-1.5 text-xs font-semibold text-[#FF6B3D] backdrop-blur-md shadow-xs">
              <Sparkles className="size-3.5 text-[#FFC87A]" />
              <span>Next-Generation Travel Operating System</span>
            </div>

            <h1 className="anim-reveal [--delay:200ms] font-heading text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-5xl mx-auto leading-[1.15] text-[#F7F8FA]">
              Plan Less.{" "}
              <span className="bg-gradient-to-r from-[#FF6B3D] via-[#FF6B38] to-[#FFC87A] bg-clip-text text-transparent">
                Explore More
              </span>{" "}
              with Smart Itineraries.
            </h1>

            <p className="anim-reveal [--delay:340ms] max-w-2xl mx-auto text-sm sm:text-base text-[#A1A7B3] leading-relaxed">
              Design multi-city journeys, schedule curated attractions, track
              expenses dynamically on read, and share beautiful travel timelines
              with the world.
            </p>

            <div className="anim-reveal [--delay:460ms] flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Link to={accessToken ? webRoutes.dashboard : webRoutes.login}>
                <Button
                  size="lg"
                  className="group h-12 px-7 text-sm sm:text-base font-bold shadow-lg shadow-[#FF6B3D]/30 hover:shadow-[#FF6B3D]/50"
                >
                  <Compass className="size-4.5 mr-1" />
                  <span>
                    {accessToken
                      ? `Continue as ${user?.name || "Traveler"}`
                      : "Start Your Free Journey"}
                  </span>
                  <ArrowRight className="size-4.5 ml-1 transition-transform duration-200 group-hover:translate-x-1" />
                </Button>
              </Link>

              <a href="#destinations">
                <Button
                  variant="secondary"
                  size="lg"
                  className="group h-12 px-6 text-sm sm:text-base font-semibold border-white/10 bg-[#13181F] text-[#F7F8FA] hover:border-[#FF6B3D]/40"
                >
                  <Globe2 className="size-4.5 mr-2 text-[#FF6B3D]" />
                  <span>Browse Catalog</span>
                </Button>
              </a>
            </div>

            {/* Visual Travel Hero Showcase Card (European Grand Tour 2026) */}
            <div className="anim-reveal [--delay:640ms] pt-10 max-w-5xl mx-auto">
              <div className="group relative rounded-3xl p-1.5 sm:p-2 bg-[#1D2129] border border-white/10 hover:border-[#FF6B3D]/30 shadow-2xl transition-all duration-300">
                <div className="relative rounded-2xl overflow-hidden bg-[#13181F] aspect-[16/9] max-h-[500px]">
                  <img
                    src="https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1600&q=80"
                    alt="GlobeTrotter European Grand Tour"
                    className="anim-hero-image size-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D10] via-[#0B0D10]/40 to-transparent flex flex-col justify-end p-6 md:p-10 text-left text-white">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <Badge
                        tone="coral"
                        className="bg-[#FF6B38] text-white border-transparent font-bold"
                      >
                        Featured Journey
                      </Badge>
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#F7F8FA]/90 font-medium bg-[#13181F]/60 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-white/10">
                        Europe • 10 Days
                      </span>
                    </div>

                    <h3 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#F7F8FA]">
                      European Grand Tour 2026
                    </h3>
                    <p className="text-xs sm:text-sm text-[#A1A7B3] max-w-xl mt-1.5 hidden sm:block">
                      6 scheduled activities including Louvre, Eiffel Tower
                      Summit sunset, Colosseum Arena Floor, and Trastevere pasta
                      masterclass.
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-3 border-t border-white/10">
                      <div className="flex items-center gap-4 text-xs text-[#A1A7B3]">
                        <span className="flex items-center gap-1.5">
                          <MapPin className="size-3.5 text-[#FF6B3D]" /> 5
                          Cities
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Calendar className="size-3.5 text-[#FFC87A]" /> 12
                          Activities
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Shield className="size-3.5 text-emerald-400" />{" "}
                          Private
                        </span>
                      </div>

                      <Link
                        to={accessToken ? webRoutes.dashboard : webRoutes.login}
                      >
                        <Button
                          size="sm"
                          variant="secondary"
                          className="text-xs font-bold border-white/15 bg-[#13181F]/90 text-[#F7F8FA] hover:bg-[#1D2129]"
                        >
                          <span>View Itinerary</span>
                          <ArrowRight className="size-3.5 ml-1 text-[#FF6B3D]" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Highlights Grid */}
        <section
          id="features"
          className="py-20 border-t border-white/5 bg-[#13181F]/50"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <Reveal className="text-center space-y-3 max-w-2xl mx-auto">
              <Badge tone="amber">Platform Capabilities</Badge>
              <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F7F8FA]">
                Everything you need for seamless travel
              </h2>
              <p className="text-sm text-[#A1A7B3]">
                Engineered with strict date-range invariants, dynamic on-read
                budget math, and real catalog reference data.
              </p>
            </Reveal>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {features.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={idx} delayMs={idx * 90} className="h-full">
                    <Card className="group h-full p-6 rounded-2xl space-y-4 border border-white/5 bg-[#1D2129] hover:-translate-y-1 transition-all duration-200 hover:border-[#FF6B3D]/30 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex size-11 items-center justify-center rounded-xl bg-[#FF6B3D]/10 text-[#FF6B3D] transition-colors group-hover:bg-[#FF6B3D]/20">
                          <Icon className="size-5" />
                        </div>
                        <h4 className="font-heading text-base font-bold text-[#F7F8FA]">
                          {item.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-[#A1A7B3] leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <div className="pt-2 text-xs font-semibold text-[#FF6B3D] flex items-center gap-1.5">
                        <CheckCircle2 className="size-3.5 text-[#FF6B3D]" />{" "}
                        Built-in
                      </div>
                    </Card>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Popular Destinations Showcase */}
        <section id="destinations" className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <Badge tone="coral" className="mb-2">
                  Destinations Catalog
                </Badge>
                <h2 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F7F8FA]">
                  Curated World Cities Ready to Explore
                </h2>
                <p className="text-sm text-[#A1A7B3] mt-1">
                  16+ world destinations with pre-verified attractions,
                  popularity rankings, and estimated costs.
                </p>
              </div>

              <Link to={accessToken ? webRoutes.explore : webRoutes.login}>
                <Button
                  variant="secondary"
                  className="group font-semibold shrink-0"
                >
                  <span>Explore All Cities</span>
                  <ArrowRight className="size-4 ml-1 transition-transform duration-200 group-hover:translate-x-1" />
                </Button>
              </Link>
            </Reveal>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredDestinations.map((city, idx) => (
                <Reveal key={city.id} delayMs={idx * 90} className="h-full">
                  <Card className="group h-full overflow-hidden rounded-2xl p-0 border border-white/5 bg-[#1D2129] hover:-translate-y-1 hover:border-[#FF6B3D]/30 transition-all duration-200">
                    <div className="relative h-56 w-full overflow-hidden">
                      <img
                        src={city.image}
                        alt={city.name}
                        className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1D2129] via-[#1D2129]/30 to-transparent" />
                      <div className="absolute top-3 right-3">
                        <span className="rounded-full bg-[#0B0D10]/70 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-bold text-[#FFC87A] border border-white/10">
                          {city.popularity}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3 text-white">
                        <span className="text-[11px] uppercase font-bold tracking-wider text-[#FF6B3D]">
                          {city.tag}
                        </span>
                        <h4 className="font-heading text-xl font-bold">
                          {city.name}
                        </h4>
                        <p className="text-xs text-[#A1A7B3] flex items-center gap-1 mt-0.5">
                          <MapPin className="size-3 text-[#FF6B3D]" />{" "}
                          {city.country}
                        </p>
                      </div>
                    </div>

                    <div className="p-3.5 flex items-center justify-between bg-[#1D2129]">
                      <span className="text-xs font-medium text-[#A1A7B3]">
                        Full Catalog Available
                      </span>
                      <Link
                        to={accessToken ? webRoutes.explore : webRoutes.login}
                      >
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-xs font-bold text-[#FF6B3D] hover:bg-[#FF6B3D]/10"
                        >
                          Plan Trip +
                        </Button>
                      </Link>
                    </div>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner with Sunset Gradient */}
        <section id="how-it-works" className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#FF6B3D] via-[#FF6B38] to-[#FFC87A] p-8 md:p-14 text-white text-center space-y-6 shadow-2xl">
              <div className="max-w-2xl mx-auto space-y-3">
                <h3 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0B0D10]">
                  Ready to map your next dream adventure?
                </h3>
                <p className="text-sm sm:text-base text-[#0B0D10]/85 font-medium leading-relaxed">
                  Join GlobeTrotter today to create custom multi-city
                  itineraries, manage budgets effortlessly, and explore the
                  world with clarity.
                </p>
              </div>

              <div className="pt-2 flex justify-center">
                <Link to={accessToken ? webRoutes.dashboard : webRoutes.login}>
                  <Button
                    size="lg"
                    className="group h-12 px-8 text-sm sm:text-base font-bold bg-[#0B0D10] text-[#F7F8FA] hover:bg-[#13181F] rounded-xl shadow-xl border border-black/20"
                  >
                    <span>
                      {accessToken
                        ? "Open My Dashboard"
                        : "Get Started For Free"}
                    </span>
                    <ArrowRight className="size-4.5 ml-1 transition-transform duration-200 group-hover:translate-x-1" />
                  </Button>
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 bg-[#0B0D10] text-xs text-[#6E7480]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Compass className="size-4 text-[#FF6B3D]" />
            <span className="font-bold text-[#F7F8FA]">GlobeTrotter</span>
            <span>— The Modern Travel Planning Platform</span>
          </div>

          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1 text-[#A1A7B3]">
              <Shield className="size-3.5 text-emerald-400" /> Live PostgreSQL
              Cloud
            </span>
            <span>© 2026 GlobeTrotter. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
