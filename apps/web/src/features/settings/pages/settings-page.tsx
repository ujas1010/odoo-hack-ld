import { useState, useEffect } from "react";
import type { CityResponse } from "@template/shared";
import {
  User,
  Globe,
  Heart,
  Trash2,
  MapPin,
  Lock,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import {
  useProfile,
  useSavedDestinations,
  useUpdateProfile,
  useChangePassword,
  useDeleteAccount,
  useRemoveSavedDestination,
} from "../hooks/use-profile";

export function SettingsPage() {
  const { data: profile, isPending: isProfilePending } = useProfile();
  const { data: savedDestinations, isPending: isDestPending } =
    useSavedDestinations();
  const updateProfileMutation = useUpdateProfile();
  const changePasswordMutation = useChangePassword();
  const deleteAccountMutation = useDeleteAccount();
  const removeSavedMutation = useRemoveSavedDestination();

  // Profile Form State
  const [name, setName] = useState("");
  const [language, setLanguage] = useState("en");
  const [photoUrl, setPhotoUrl] = useState("");

  // Password Form State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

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

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    changePasswordMutation.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          setCurrentPassword("");
          setNewPassword("");
        },
      },
    );
  };

  const handleDeleteAccount = () => {
    if (
      window.confirm(
        "Are you absolutely sure? This will permanently delete your account, all trips, itineraries, and expense records.",
      )
    ) {
      deleteAccountMutation.mutate();
    }
  };

  return (
    <div className="space-y-8 max-w-5xl w-full animate-fade-in pb-12">
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
          Profile & Preferences
        </h2>
        <p className="text-sm text-muted-foreground">
          Manage your travel identity, security credentials, and bookmarked
          dream destinations.
        </p>
      </div>

      {/* 1. Profile Information Card */}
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
                <Globe className="size-3.5" /> Preferred Language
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
                Account Role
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
              placeholder="https://images.unsplash.com/photo-..."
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
                : "Save Profile Details"}
            </Button>
          </div>
        </form>
      </Card>

      {/* 2. Security & Password Change Card */}
      <Card className="p-6 md:p-8 rounded-3xl space-y-6">
        <div className="flex items-center gap-3 border-b border-border/50 pb-4">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Lock className="size-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold">Security & Password</h3>
            <p className="text-xs text-muted-foreground">
              Update your account password with bcrypt protection.
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Current Password
            </label>
            <Input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              New Password (min 8 characters)
            </label>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              minLength={8}
              required
            />
          </div>

          <Button
            type="submit"
            disabled={changePasswordMutation.isPending}
            variant="outline"
            className="font-semibold"
          >
            {changePasswordMutation.isPending
              ? "Updating..."
              : "Update Password"}
          </Button>
        </form>
      </Card>

      {/* 3. Saved Favorite Destinations Card */}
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
            {savedDestinations.map((city: CityResponse) => {
              return (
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
                        <MapPin className="size-3 text-primary" />{" "}
                        {city.country}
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
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground py-4 text-center">
            No saved destinations yet. Explore cities in the dashboard to
            bookmark favorites.
          </p>
        )}
      </Card>

      {/* 4. Danger Zone: Delete Account */}
      <Card className="p-6 md:p-8 rounded-3xl space-y-4 border-danger/30 bg-danger-light/5">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-danger/10 text-danger">
            <AlertTriangle className="size-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-danger">Danger Zone</h3>
            <p className="text-xs text-muted-foreground">
              Permanently delete your user account and all owned trip data.
            </p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Once you delete your account, there is no going back. All trips,
          stops, scheduled activities, and recorded expenses will be permanently
          removed from the cloud database.
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={handleDeleteAccount}
          disabled={deleteAccountMutation.isPending}
          className="border-danger/40 text-danger hover:bg-danger hover:text-white font-semibold text-xs"
        >
          {deleteAccountMutation.isPending
            ? "Deleting..."
            : "Delete Account Permanently"}
        </Button>
      </Card>
    </div>
  );
}
