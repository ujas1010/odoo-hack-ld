import { useState } from "react";
import {
  Share2,
  Copy,
  Check,
  Lock,
  Globe,
  ExternalLink,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useGenerateShareLink, useRevokeShareLink } from "../hooks/use-share";
import toast from "react-hot-toast";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  tripId: string;
  tripName: string;
  isPublic?: boolean;
  shareSlug?: string | null;
}

export function ShareModal({
  isOpen,
  onClose,
  tripId,
  tripName,
  isPublic = false,
  shareSlug,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const generateLinkMutation = useGenerateShareLink(tripId);
  const revokeLinkMutation = useRevokeShareLink(tripId);

  if (!isOpen) return null;

  const currentUrl = shareSlug
    ? `${window.location.origin}/share/${shareSlug}`
    : `${window.location.origin}/share/${tripId}`;

  const handleCopy = async () => {
    if (!shareSlug && !isPublic) {
      await generateLinkMutation.mutateAsync();
    } else {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      toast.success("Public share link copied to clipboard!");
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleGenerate = async () => {
    await generateLinkMutation.mutateAsync();
  };

  const handleRevoke = async () => {
    if (
      window.confirm("Make this trip private? Shared links will stop working.")
    ) {
      await revokeLinkMutation.mutateAsync();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-fade-in">
      <Card className="w-full max-w-md p-6 rounded-2xl space-y-5 shadow-2xl border border-white/10 bg-[#1D2129]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/5 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[#FF6B3D]/10 text-[#FF6B3D]">
              <Share2 className="size-4.5" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-base text-[#F7F8FA]">
                Share Itinerary
              </h3>
              <p className="text-xs text-[#A1A7B3] truncate max-w-[220px]">
                {tripName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#A1A7B3] hover:bg-white/5 hover:text-[#F7F8FA] cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Share Status Banner */}
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#13181F] border border-white/5">
            <div className="flex items-center gap-2.5">
              {shareSlug || isPublic ? (
                <div className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                  <Globe className="size-3.5" />
                </div>
              ) : (
                <div className="flex size-7 items-center justify-center rounded-lg bg-white/5 text-[#A1A7B3]">
                  <Lock className="size-3.5" />
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-[#F7F8FA]">
                  {shareSlug || isPublic
                    ? "Public Sharing Active"
                    : "Private Trip"}
                </p>
                <p className="text-[11px] text-[#A1A7B3]">
                  {shareSlug || isPublic
                    ? "Anyone with the link can view and duplicate"
                    : "Only you can see this itinerary"}
                </p>
              </div>
            </div>

            {shareSlug || isPublic ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRevoke}
                disabled={revokeLinkMutation.isPending}
                className="text-xs text-rose-400 hover:bg-rose-500/10"
              >
                {revokeLinkMutation.isPending ? "Revoking..." : "Make Private"}
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={handleGenerate}
                disabled={generateLinkMutation.isPending}
                className="text-xs font-bold"
              >
                {generateLinkMutation.isPending
                  ? "Publishing..."
                  : "Enable Link"}
              </Button>
            )}
          </div>

          {/* Link Box */}
          {(shareSlug || isPublic) && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#A1A7B3]">
                Public Shareable Link
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={currentUrl}
                  className="flex-1 rounded-xl border border-white/10 bg-[#13181F] px-3 py-2 text-xs text-[#F7F8FA] select-all font-mono"
                />
                <Button
                  size="sm"
                  onClick={handleCopy}
                  className="shrink-0 gap-1.5 text-xs font-bold"
                >
                  {copied ? (
                    <>
                      <Check className="size-3.5 text-white" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </Button>
              </div>

              <div className="flex items-center justify-end gap-2 pt-0.5">
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF6B3D] hover:underline"
                >
                  <ExternalLink className="size-3" />
                  <span>Preview Public Page</span>
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 pt-2 border-t border-white/5">
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            className="border-white/10 bg-[#13181F] text-xs"
          >
            Done
          </Button>
        </div>
      </Card>
    </div>
  );
}
