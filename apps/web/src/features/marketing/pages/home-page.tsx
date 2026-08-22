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
    <div className="min-h-screen bg-background text-foreground flex flex-col selection:bg-primary/30">
      {/* Top Glass Navigation Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/70 border-b border-border/40 anim-reveal">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <Link to={webRoutes.home} className="flex items-center gap-2.5 group">
            <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/25 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-6 group-hover:shadow-primary/40">
              <Compass className="size-6" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-foreground via-foreground to-primary bg-clip-text text-transparent">
                GlobeTrotter
              </span>
              <span className="block text-xs uppercase font-bold tracking-widest text-primary/80 -mt-1">
                Travel Planner
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a
              href="#features"
              className="nav-underline relative hover:text-foreground transition-colors duration-300"
            >
              Features
            </a>
            <a
              href="#destinations"
              className="nav-underline relative hover:text-foreground transition-colors duration-300"
            >
              Destinations
            </a>
            <a
              href="#how-it-works"
              className="nav-underline relative hover:text-foreground transition-colors duration-300"
            >
              How It Works
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {accessToken ? (
              <Link to={webRoutes.dashboard}>
                <Button className="group font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/50">
                  <span>Open Dashboard</span>
                  <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to={webRoutes.login}>
                  <Button variant="ghost" className="font-semibold text-sm">
                    Sign In
                  </Button>
                </Link>
                <Link to={webRoutes.login}>
                  <Button className="group font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/50">
                    <span>Start Planning Free</span>
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[600px] bg-gradient-to-tr from-primary/20 via-secondary/15 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
            <div className="anim-reveal [--delay:80ms] inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary backdrop-blur-md shadow-sm ring-1 ring-primary/10">
              <Sparkles className="size-3.5" />
              <span>Next-Generation Travel Operating System</span>
            </div>

            <h1 className="anim-reveal [--delay:200ms] text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-5xl mx-auto leading-[1.1]">
              Plan Less.{" "}
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                Explore More
              </span>{" "}
              with Smart Itineraries.
            </h1>

            <p className="anim-reveal [--delay:340ms] max-w-2xl mx-auto text-base sm:text-lg text-muted-foreground leading-relaxed">
              Design multi-city journeys, schedule curated attractions, track
              expenses dynamically on read, and share beautiful travel timelines
              with the world.
            </p>

            <div className="anim-reveal [--delay:460ms] flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Link to={accessToken ? webRoutes.dashboard : webRoutes.login}>
                <Button
                  size="lg"
                  className="group h-13 px-8 text-base font-bold shadow-xl shadow-primary/30 hover:shadow-primary/50 rounded-2xl"
                >
                  <Compass className="size-5 mr-1 transition-transform duration-500 group-hover:rotate-45" />
                  <span>
                    {accessToken
                      ? `Continue as ${user?.name || "Traveler"}`
                      : "Start Your Free Journey"}
                  </span>
                  <ArrowRight className="size-5 ml-1 transition-transform duration-300 group-hover:translate-x-1" />
                </Button>
              </Link>

              <a href="#destinations">
                <Button
                  variant="outline"
                  size="lg"
                  className="group h-13 px-6 text-base font-semibold rounded-2xl hover:border-primary/40"
                >
                  <Globe2 className="size-5 mr-2 text-primary transition-transform duration-500 group-hover:rotate-12" />
                  <span>Browse Catalog</span>
                </Button>
              </a>
            </div>

            {/* Visual Travel Hero Showcase Card */}
            <div className="anim-reveal [--delay:640ms] pt-10 max-w-5xl mx-auto">
              <div className="group relative rounded-3xl p-2 sm:p-3 bg-gradient-to-b from-white/20 to-white/5 dark:from-white/10 dark:to-transparent border border-white/20 hover:border-white/30 shadow-2xl backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:shadow-primary/20">
                <div className="relative rounded-2xl overflow-hidden bg-surface aspect-[16/9] max-h-[500px]">
                  <img
                    src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=80"
                    alt="GlobeTrotter Travel Preview"
                    className="anim-hero-image size-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent transition-opacity duration-500 group-hover:from-black/80 flex flex-col justify-end p-6 md:p-10 text-left text-white">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <Badge
                        tone="primary"
                        className="bg-primary/90 text-white font-bold backdrop-blur-md"
                      >
                        Featured Journey
                      </Badge>
                      <span className="inline-flex items-center gap-1.5 text-xs text-white/80 font-medium">
                        <span className="relative flex size-2">
                          <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/70" />
                          <span className="relative inline-flex size-2 rounded-full bg-primary" />
                        </span>
                        Paris → Rome (10 Days)
                      </span>
                    </div>
                    <h3 className="text-2xl sm:text-4xl font-extrabold text-white">
                      European Grand Tour 2026
                    </h3>
                    <p className="text-sm text-white/80 max-w-xl mt-1 hidden sm:block">
                      6 scheduled activities including Louvre, Eiffel Tower
                      Summit sunset, Colosseum Arena Floor, and Trastevere pasta
                      masterclass.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Highlights Grid */}
        <section
          id="features"
          className="py-20 border-t border-border/40 bg-surface-muted/30"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <Reveal className="text-center space-y-3 max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Everything you need for seamless travel
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground">
                Engineered with strict date-range invariants, dynamic on-read
                budget math, and real catalog reference data.
              </p>
            </Reveal>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {features.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={idx} delayMs={idx * 90} className="h-full">
                    <Card className="group h-full p-6 rounded-3xl space-y-4 border border-border/60 hover:-translate-y-1.5 transition-all duration-300 hover:shadow-xl hover:border-primary/40 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary/20 group-hover:scale-105">
                          <Icon className="size-6" />
                        </div>
                        <h4 className="text-lg font-bold text-foreground">
                          {item.title}
                        </h4>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <div className="pt-2 text-xs font-semibold text-primary flex items-center gap-1">
                        <CheckCircle2 className="size-3.5" /> Built-in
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
                <Badge tone="secondary" className="mb-2">
                  Destinations Catalog
                </Badge>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                  Curated World Cities Ready to Explore
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  16+ world destinations with pre-verified attractions,
                  popularity rankings, and estimated costs.
                </p>
              </div>

              <Link to={webRoutes.login}>
                <Button
                  variant="outline"
                  className="group font-semibold shrink-0 hover:border-primary/40"
                >
                  <span>Explore All Cities</span>
                  <ArrowRight className="size-4 ml-1 transition-transform duration-300 group-hover:translate-x-1" />
                </Button>
              </Link>
            </Reveal>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredDestinations.map((city, idx) => (
                <Reveal key={city.id} delayMs={idx * 90} className="h-full">
                  <Card className="group h-full overflow-hidden rounded-3xl p-0 border border-border/60 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-2xl transition-all duration-300">
                    <div className="relative h-60 w-full overflow-hidden">
                      <img
                        src={city.image}
                        alt={city.name}
                        className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      <div className="absolute top-3 right-3">
                        <span className="rounded-full bg-black/60 backdrop-blur-md px-2.5 py-1 text-xs font-bold text-white">
                          {city.popularity}
                        </span>
                      </div>
                      <div className="absolute bottom-4 left-4 text-white">
                        <span className="text-xs uppercase font-bold tracking-wider text-amber-300">
                          {city.tag}
                        </span>
                        <h4 className="text-2xl font-bold">{city.name}</h4>
                        <p className="text-xs text-white/80 flex items-center gap-1 mt-0.5">
                          <MapPin className="size-3 text-primary" />{" "}
                          {city.country}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 flex items-center justify-between bg-surface">
                      <span className="text-xs font-medium text-muted-foreground">
                        Full Catalog Available
                      </span>
                      <Link to={webRoutes.login}>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 text-xs font-bold text-primary hover:bg-primary/10"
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

        {/* Bottom CTA Banner */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-primary via-primary-dark to-accent p-8 md:p-14 text-white text-center space-y-6 shadow-2xl">
              <div className="max-w-2xl mx-auto space-y-3">
                <h3 className="text-3xl sm:text-4xl font-extrabold">
                  Ready to map your next dream adventure?
                </h3>
                <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                  Join GlobeTrotter today to create custom multi-city
                  itineraries, manage budgets effortlessly, and explore the
                  world with clarity.
                </p>
              </div>

              <div className="pt-2 flex justify-center">
                <Link to={accessToken ? webRoutes.dashboard : webRoutes.login}>
                  <Button
                    size="lg"
                    className="group h-13 px-8 text-base font-bold bg-white text-primary hover:bg-white/90 rounded-2xl shadow-xl"
                  >
                    <span>
                      {accessToken
                        ? "Open My Dashboard"
                        : "Get Started For Free"}
                    </span>
                    <ArrowRight className="size-5 ml-1 transition-transform duration-300 group-hover:translate-x-1" />
                  </Button>
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-10 bg-surface-muted/40 text-xs text-muted-foreground">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Compass className="size-4 text-primary" />
            <span className="font-bold text-foreground">GlobeTrotter</span>
            <span>— The Modern Travel Planning Platform</span>
          </div>

          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1">
              <Shield className="size-3.5 text-success" /> Live Neon PostgreSQL
            </span>
            <span>© 2026 GlobeTrotter. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
