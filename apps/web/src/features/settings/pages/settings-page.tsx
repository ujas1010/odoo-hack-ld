import { useState, useEffect } from "react";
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
    <div className="space-y-8 w-full animate-fade-in pb-16">
      <div>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground dark:text-[#F7F8FA]">
          Profile & Preferences
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground dark:text-[#A1A7B3] mt-1 font-medium">
          Manage your travel identity, security credentials, and bookmarked
          dream destinations.
        </p>
      </div>

      {/* 1. Profile Information Card */}
      <Card className="p-6 md:p-7 rounded-2xl space-y-5 border border-white/5 bg-[#1D2129]">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4">
          <div className="flex size-9 items-center justify-center rounded-xl bg-[#FF6B3D]/10 text-[#FF6B3D]">
            <User className="size-4.5" />
          </div>
          <div>
            <h3 className="font-heading text-base font-bold text-[#F7F8FA]">
              Personal Information
            </h3>
            <p className="text-xs text-[#A1A7B3]">
              Used for trip shares and collaborator identity.
            </p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]">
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
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]">
                Email Address
              </label>
              <Input
                value={profile?.email || ""}
                disabled
                className="opacity-60 cursor-not-allowed bg-[#13181F]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3] flex items-center gap-1">
                <Globe className="size-3 text-[#FFC87A]" /> Preferred Language
              </label>
              <select
                className="w-full rounded-xl border border-white/10 bg-[#13181F] p-2.5 text-xs sm:text-sm text-[#F7F8FA] focus:border-[#FF6B3D] focus:ring-2 focus:ring-[#FF6B3D]/20 outline-none"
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
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]">
                Account Role
              </label>
              <Input
                value={profile?.role || "member"}
                disabled
                className="opacity-60 capitalize cursor-not-allowed bg-[#13181F]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]">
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
              className="font-bold shadow-xs text-xs"
            >
              {updateProfileMutation.isPending
                ? "Saving..."
                : "Save Profile Details"}
            </Button>
          </div>
        </form>
      </Card>

      {/* 2. Security & Password Change Card */}
      <Card className="p-6 md:p-7 rounded-2xl space-y-5 border border-white/5 bg-[#1D2129]">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4">
          <div className="flex size-9 items-center justify-center rounded-xl bg-[#FF6B3D]/10 text-[#FF6B3D]">
            <Lock className="size-4.5" />
          </div>
          <div>
            <h3 className="font-heading text-base font-bold text-[#F7F8FA]">
              Security & Password
            </h3>
            <p className="text-xs text-[#A1A7B3]">
              Update your account password with bcrypt protection.
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]">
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
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]">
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
            variant="secondary"
            className="font-semibold text-xs border-white/10 bg-[#13181F]"
          >
            {changePasswordMutation.isPending
              ? "Updating..."
              : "Update Password"}
          </Button>
        </form>
      </Card>

      {/* 3. Saved Favorite Destinations Card */}
      <Card className="p-6 md:p-7 rounded-2xl space-y-5 border border-white/5 bg-[#1D2129]">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4">
          <div className="flex size-9 items-center justify-center rounded-xl bg-[#FF6B38]/10 text-[#FF6B38]">
            <Heart className="size-4.5" />
          </div>
          <div>
            <h3 className="font-heading text-base font-bold text-[#F7F8FA]">
              Saved Dream Destinations
            </h3>
            <p className="text-xs text-[#A1A7B3]">
              Cities you have bookmarked for future itinerary creation.
            </p>
          </div>
        </div>

        {isDestPending ? (
          <Spinner />
        ) : savedDestinations && savedDestinations.length > 0 ? (
          <div className="grid gap-3.5 sm:grid-cols-2">
            {savedDestinations.map((saved) => {
              const city = saved.city;
              return (
                <div
                  key={saved.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-[#13181F] p-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        city.imageUrl ||
                        "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=300&q=80"
                      }
                      alt={city.name}
                      className="size-11 rounded-lg object-cover"
                    />
                    <div>
                      <h4 className="font-heading font-bold text-sm text-[#F7F8FA]">
                        {city.name}
                      </h4>
                      <p className="text-xs text-[#A1A7B3] flex items-center gap-1">
                        <MapPin className="size-3 text-[#FF6B3D]" />{" "}
                        {city.country}
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeSavedMutation.mutate(saved.cityId)}
                    disabled={removeSavedMutation.isPending}
                    className="text-rose-400 hover:bg-rose-500/10 p-2 h-8 w-8"
                    title="Remove from saved"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-[#A1A7B3] py-4 text-center">
            No saved destinations yet. Explore cities in the dashboard to
            bookmark favorites.
          </p>
        )}
      </Card>

      {/* 4. Danger Zone: Delete Account */}
      <Card className="p-6 md:p-7 rounded-2xl space-y-3.5 border-rose-500/20 bg-rose-500/5">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
            <AlertTriangle className="size-4.5" />
          </div>
          <div>
            <h3 className="font-heading text-base font-bold text-rose-400">
              Danger Zone
            </h3>
            <p className="text-xs text-[#A1A7B3]">
              Permanently delete your user account and all owned trip data.
            </p>
          </div>
        </div>

        <p className="text-xs text-[#A1A7B3] leading-relaxed">
          Once you delete your account, there is no going back. All trips,
          stops, scheduled activities, and recorded expenses will be permanently
          removed from the cloud database.
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={handleDeleteAccount}
          disabled={deleteAccountMutation.isPending}
          className="border-rose-500/30 text-rose-400 hover:bg-rose-500 hover:text-white font-semibold text-xs"
        >
          {deleteAccountMutation.isPending
            ? "Deleting..."
            : "Delete Account Permanently"}
        </Button>
      </Card>
    </div>
  );
}
