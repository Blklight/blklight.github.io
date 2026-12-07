"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, Heart, Share2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  getBookmark,
  getLikes,
  type LikeState,
  toggleBookmark,
  toggleLike,
} from "@/features/documents/api";
import { useSignedIn } from "@/hooks/use-signed-in";
import { cn } from "@/lib/utils";

const button =
  "inline-flex h-9 items-center gap-2 border border-border bg-background px-3 font-mono text-xs uppercase tracking-wider transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground cursor-pointer disabled:cursor-default disabled:opacity-60";

/** Like, save and share for a published document; anonymous readers are sent to sign in. */
export function ReaderActions({
  documentId,
  title,
  likes,
  className,
}: {
  documentId: string;
  title: string;
  likes: LikeState;
  className?: string;
}) {
  const t = useTranslations("reader");
  const router = useRouter();
  const signedIn = useSignedIn();
  const queryClient = useQueryClient();
  const likesKey = ["documents", "likes", documentId];
  const bookmarkKey = ["documents", "bookmark", documentId];

  const likeQuery = useQuery({
    queryKey: likesKey,
    queryFn: () => getLikes(documentId),
    initialData: likes,
    // The server copy has no session, so likedByMe must be asked again once signed in.
    staleTime: 0,
    enabled: signedIn !== null,
  });
  const bookmarkQuery = useQuery({
    queryKey: bookmarkKey,
    queryFn: () => getBookmark(documentId),
    enabled: signedIn === true,
  });

  const like = useMutation({
    mutationFn: () => toggleLike(documentId),
    onSuccess: ({ liked, likesCount }) =>
      queryClient.setQueryData<LikeState>(likesKey, {
        likesCount,
        likedByMe: liked,
      }),
  });
  const save = useMutation({
    mutationFn: () => toggleBookmark(documentId),
    onSuccess: (data) => queryClient.setQueryData(bookmarkKey, data),
  });

  const requireSession = (action: () => void) => () => {
    if (signedIn) action();
    else router.push("/auth");
  };

  const share = async () => {
    const url = window.location.href.split("#")[0];
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {}
      return;
    }
    await navigator.clipboard.writeText(url);
    toast.success(t("linkCopied"));
  };

  const liked = likeQuery.data.likedByMe === true;
  const saved = bookmarkQuery.data?.bookmarked === true;

  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      <button
        type="button"
        aria-pressed={liked}
        disabled={like.isPending}
        onClick={requireSession(() => like.mutate())}
        className={cn(button, liked && "border-foreground")}
      >
        <Heart
          aria-hidden
          className={cn("size-4", liked && "fill-crimson-400 text-crimson-400")}
        />
        {liked ? t("liked") : t("like")}
        <span className="opacity-70">{likeQuery.data.likesCount}</span>
      </button>
      <button
        type="button"
        aria-pressed={saved}
        disabled={save.isPending}
        onClick={requireSession(() => save.mutate())}
        className={cn(button, saved && "border-foreground")}
      >
        <Bookmark
          aria-hidden
          className={cn("size-4", saved && "fill-current")}
        />
        {saved ? t("saved") : t("save")}
      </button>
      <button type="button" onClick={() => void share()} className={button}>
        <Share2 aria-hidden className="size-4" />
        {t("share")}
      </button>
    </div>
  );
}
