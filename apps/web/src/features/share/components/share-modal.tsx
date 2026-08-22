import { useState } from "react";
import { Share2, Copy, Check, Lock, Globe, ExternalLink } from "lucide-react";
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <Card className="w-full max-w-md p-6 rounded-3xl space-y-6 shadow-2xl border border-border/80 bg-surface">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Share2 className="size-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-foreground">
                Share Itinerary
              </h3>
              <p className="text-xs text-muted-foreground truncate max-w-[220px]">
                {tripName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full size-8 flex items-center justify-center text-muted-foreground hover:bg-surface-muted hover:text-foreground text-sm"
          >
            ✕
          </button>
        </div>

        {/* Share Status Banner */}
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-surface-muted/40 border border-border/60">
            <div className="flex items-center gap-2.5">
              {shareSlug || isPublic ? (
                <div className="flex size-8 items-center justify-center rounded-xl bg-success/15 text-success">
                  <Globe className="size-4" />
                </div>
              ) : (
                <div className="flex size-8 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                  <Lock className="size-4" />
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-foreground">
                  {shareSlug || isPublic
                    ? "Public Sharing Active"
                    : "Private Trip"}
                </p>
                <p className="text-[11px] text-muted-foreground">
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
                className="text-xs text-danger hover:bg-danger/10 hover:text-danger"
              >
                {revokeLinkMutation.isPending ? "Revoking..." : "Make Private"}
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={handleGenerate}
                disabled={generateLinkMutation.isPending}
                className="text-xs font-semibold"
              >
                {generateLinkMutation.isPending
                  ? "Publishing..."
                  : "Enable Link"}
              </Button>
            )}
          </div>

          {/* Link Box */}
          {(shareSlug || isPublic) && (
            <div className="space-y-2">
              <label className="text-xs font-semibold text-muted-foreground">
                Public Shareable Link
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={currentUrl}
                  className="flex-1 rounded-xl border border-border bg-surface-muted/60 px-3 py-2 text-xs text-foreground select-all font-mono"
                />
                <Button
                  size="sm"
                  onClick={handleCopy}
                  className="shrink-0 gap-1.5"
                >
                  {copied ? (
                    <>
                      <Check className="size-3.5 text-success" />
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

              <div className="flex items-center justify-end gap-2 pt-1">
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                >
                  <ExternalLink className="size-3" />
                  <span>Preview Public Page</span>
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 pt-2 border-t border-border/40">
          <Button variant="outline" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </Card>
    </div>
  );
}
