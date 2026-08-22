import { useState, useEffect } from "react";
import { User, Globe, Heart, Trash2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import {
  useProfile,
  useSavedDestinations,
  useUpdateProfile,
  useRemoveSavedDestination,
} from "../hooks/use-profile";

export function SettingsPage() {
  const { data: profile, isPending: isProfilePending } = useProfile();
  const { data: savedDestinations, isPending: isDestPending } =
    useSavedDestinations();
  const updateProfileMutation = useUpdateProfile();
  const removeSavedMutation = useRemoveSavedDestination();

  const [name, setName] = useState("");
  const [language, setLanguage] = useState("en");
  const [photoUrl, setPhotoUrl] = useState("");

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setLanguage(profile.language || "en");
      setPhotoUrl(profile.photoUrl || "");
    }
  }, [profile]);

  if (isProfilePending) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate({
      name,
      language,
      photoUrl: photoUrl || null,
    });
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
          Profile & Preferences
        </h2>
        <p className="text-sm text-muted-foreground">
          Manage your travel identity, language settings, and saved dream
          destinations.
        </p>
      </div>

      {/* Profile Form Card */}
      <Card className="p-6 md:p-8 rounded-3xl space-y-6">
        <div className="flex items-center gap-3 border-b border-border/50 pb-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <User className="size-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold">Personal Information</h3>
            <p className="text-xs text-muted-foreground">
              Used for trip shares and collaborator identity.
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Display Name
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Email Address
              </label>
              <Input
                value={profile?.email || ""}
                disabled
                className="opacity-70 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                <Globe className="size-3.5" /> Language
              </label>
              <select
                className="w-full rounded-xl border border-white/10 bg-white/5 dark:bg-black/20 p-2.5 text-sm text-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="en">English (US)</option>
                <option value="es">Español (Spanish)</option>
                <option value="fr">Français (French)</option>
                <option value="de">Deutsch (German)</option>
                <option value="ja">日本語 (Japanese)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Role
              </label>
              <Input
                value={profile?.role || "member"}
                disabled
                className="opacity-70 capitalize cursor-not-allowed"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Avatar Image URL
            </label>
            <Input
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
            />
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              disabled={updateProfileMutation.isPending}
              className="font-semibold shadow-md shadow-primary/20"
            >
              {updateProfileMutation.isPending
                ? "Saving..."
                : "Save Preferences"}
            </Button>
          </div>
        </form>
      </Card>

      {/* Saved Favorite Destinations Card */}
      <Card className="p-6 md:p-8 rounded-3xl space-y-6">
        <div className="flex items-center gap-3 border-b border-border/50 pb-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
            <Heart className="size-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold">Saved Dream Destinations</h3>
            <p className="text-xs text-muted-foreground">
              Cities you have bookmarked for future itinerary creation.
            </p>
          </div>
        </div>

        {isDestPending ? (
          <Spinner />
        ) : savedDestinations && savedDestinations.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {savedDestinations.map((city) => (
              <div
                key={city.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-muted/40 p-3.5"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={
                      city.imageUrl ||
                      "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=300&q=80"
                    }
                    alt={city.name}
                    className="size-12 rounded-xl object-cover"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-foreground">
                      {city.name}
                    </h4>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="size-3 text-primary" /> {city.country}
                    </p>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeSavedMutation.mutate(city.id)}
                  disabled={removeSavedMutation.isPending}
                  className="text-danger hover:bg-danger-light/20 p-2"
                  title="Remove from saved"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground py-4 text-center">
            No saved destinations yet. Explore cities to bookmark favorites.
          </p>
        )}
      </Card>
    </div>
  );
}
