"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { postComment } from "@/lib/client";
import type { SocialVideo, VideoComment } from "@/lib/types";

type CommentPanelProps = {
  video: SocialVideo;
  onComment: (videoId: string, comment: VideoComment) => void;
};

export function CommentPanel({ video, onComment }: CommentPanelProps) {
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    setPending(true);
    try {
      const result = await postComment(video.id, author, text);
      onComment(result.videoId, result.comment);
      setText("");
      toast.success("Comment posted.");
    } catch {
      toast.error("Could not post comment.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <p className="px-1 text-sm font-medium text-white">
        Comments · {video.comments.length}
      </p>
      <ScrollArea className="mt-3 min-h-0 flex-1 pr-3">
        {video.comments.length === 0 ? (
          <p className="text-sm text-white/60">
            No comments yet. Be the first to react to this clip.
          </p>
        ) : (
          <ul className="space-y-3">
            {video.comments.map((comment) => (
              <li key={comment.id} className="rounded-xl bg-white/10 p-3">
                <p className="text-xs font-medium text-white">{comment.author}</p>
                <p className="mt-1 text-sm text-white/80">{comment.text}</p>
              </li>
            ))}
          </ul>
        )}
      </ScrollArea>
      <form onSubmit={submit} className="mt-3 space-y-2">
        <Input
          value={author}
          onChange={(event) => setAuthor(event.target.value)}
          placeholder="Your name"
          className="border-white/15 bg-white/10 text-white placeholder:text-white/50"
        />
        <Textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Say something about this clip"
          rows={3}
          className="border-white/15 bg-white/10 text-white placeholder:text-white/50"
        />
        <Button type="submit" disabled={pending || !text.trim()} className="w-full">
          {pending ? "Posting…" : "Post comment"}
        </Button>
      </form>
    </div>
  );
}
