"use client";

import { Copy, Globe, Link2, MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { postShare, videoShareUrl } from "@/lib/client";
import type { SocialVideo } from "@/lib/types";

type ShareDialogProps = {
  video: SocialVideo | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onShared: (videoId: string, shares: number) => void;
};

export function ShareDialog({
  video,
  open,
  onOpenChange,
  onShared,
}: ShareDialogProps) {
  if (!video) return null;

  const shareUrl = videoShareUrl(video.id);
  const text = `${video.title} — @${video.handle}`;

  const track = async (platform: string) => {
    try {
      const result = await postShare(video.id, platform);
      onShared(result.videoId, result.shares);
    } catch {
      toast.error("Could not record this share.");
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      await track("copy");
      toast.success("Link copied.");
    } catch {
      toast.error("Could not copy the link.");
    }
  };

  const openShare = async (platform: string, url: string) => {
    await track(platform);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share this clip</DialogTitle>
          <DialogDescription>
            Send @{video.handle}&apos;s review of {video.product}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" onClick={copyLink}>
            <Copy /> Copy link
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              openShare(
                "whatsapp",
                `https://wa.me/?text=${encodeURIComponent(`${text} ${shareUrl}`)}`,
              )
            }
          >
            <MessageCircle /> WhatsApp
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              openShare(
                "twitter",
                `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`,
              )
            }
          >
            <Send /> X / Twitter
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              openShare(
                "facebook",
                `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
              )
            }
          >
            <Globe /> Facebook
          </Button>
          <Button
            type="button"
            variant="outline"
            className="col-span-2"
            onClick={() =>
              openShare(
                "linkedin",
                `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
              )
            }
          >
            <Link2 /> LinkedIn
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
