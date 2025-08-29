"use client";

import { createComment, deletePost, getPosts, toggleLike } from "@/actions/post.action";
import { SignInButton, useUser } from "@clerk/nextjs";
import { useState } from "react";
import toast from "react-hot-toast";
import { Button } from "./ui/button";
import { HeartIcon, MessageCircleIcon, TrashIcon, SendIcon, MoreHorizontalIcon } from "lucide-react";
import { Avatar, AvatarImage } from "@radix-ui/react-avatar";
import { Textarea } from "./ui/textarea";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { Card, CardContent } from "./ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type Posts = Awaited<ReturnType<typeof getPosts>>;
type Post = Posts[number];

const PostGridCard = ({ post, dbUserId }: { post: Post; dbUserId: string | null }) => {
  const { user } = useUser();
  const [isLiking, setIsLiking] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [hasLiked, setHasLiked] = useState(
    post.likes.some((like) => like.userId === dbUserId)
  );
  const [optimisticLikes, setOptimisticLikes] = useState(post._count.likes);
  const [showMenu, setShowMenu] = useState(false);

  // comment modal states
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [isCommenting, setIsCommenting] = useState(false);

  const handleLike = async () => {
    if (isLiking) return;
    try {
      setIsLiking(true);
      setHasLiked((prev) => !prev);
      setOptimisticLikes((prev) => prev + (hasLiked ? -1 : 1));
      await toggleLike(post.id);
    } catch (error) {
      console.log(error)
      setOptimisticLikes(post._count.likes);
      setHasLiked(post.likes.some((like) => like.userId === dbUserId));
    } finally {
      setIsLiking(false);
    }
  };

  const handleDeletePost = async () => {
    if (isDeleting) return;
    try {
      setIsDeleting(true);
      const result = await deletePost(post.id);
      if (result.success) toast.success("Post deleted successfully");
      else throw new Error(result.error);
    } catch (error) {
      console.log(error)
      toast.error("Failed to delete post");
    } finally {
      setIsDeleting(false);
      setShowMenu(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || isCommenting) return;
    try {
      setIsCommenting(true);
      const result = await createComment(post.id, newComment);
      if (result?.success) {
        toast.success("Comment posted successfully");
        setNewComment("");
      }
    } catch (error) {
      console.log(error)
      toast.error("Failed to add comment");
    } finally {
      setIsCommenting(false);
    }
  };

  return (
    <>
      <Card className="bg-card/95 shadow-md rounded-xl overflow-hidden flex flex-col w-full">
        <CardContent className="p-0 flex flex-col">
          {/* HEADER */}
          <div className="flex items-center justify-between px-4 py-2">
            <div className="flex items-center gap-3">
              <Link
                href={`/profile/${post.author.username}`}
                className="flex-shrink-0 flex items-center justify-center"
              >
                <Avatar className="w-10 h-10 rounded-full overflow-hidden">
                  <AvatarImage
                    src={post.author.image ?? "/avatar.png"}
                    className="w-full h-full object-cover rounded-full"
                    alt={`${post.author.name}'s avatar`}
                  />
                </Avatar>
              </Link>
              <div className="flex flex-col">
                <Link
                  href={`/profile/${post.author.username}`}
                  className="font-semibold text-sm text-foreground hover:text-primary transition-colors"
                >
                  {post.author.name}
                </Link>
                <span className="text-xs text-muted-foreground">
                  @{post.author.username} ·{" "}
                  {formatDistanceToNow(new Date(post.createdAt))} ago
                </span>
              </div>
            </div>

            {dbUserId === post.author.id && (
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-full opacity-70 hover:opacity-100 transition-opacity"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(!showMenu);
                  }}
                >
                  <MoreHorizontalIcon className="w-4 h-4" />
                </Button>
                {showMenu && (
                  <div className="absolute right-0 top-8 bg-background border border-border rounded-lg shadow-lg z-50 w-28">
                    <button
                      className="w-full px-3 py-2 text-xs text-destructive hover:bg-destructive/10 flex items-center gap-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeletePost();
                      }}
                      disabled={isDeleting}
                    >
                      <TrashIcon className="w-3 h-3" />
                      {isDeleting ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* CONTENT */}
          <div className="px-4 py-3">
            <p className="text-sm text-foreground leading-relaxed break-words">
              {post.content}
            </p>
          </div>

          {/* ACTIONS */}
          <div className="flex items-center gap-4 px-4 py-2">
            {user ? (
              <Button
                variant="ghost"
                size="sm"
                disabled={isLiking}
                className={`gap-1 px-2 cursor-pointer py-1 rounded-full text-xs ${
                  hasLiked
                    ? "text-red-500 hover:text-red-600"
                    : "text-muted-foreground hover:text-red-500"
                }`}
                onClick={handleLike}
              >
                <HeartIcon
                  className={`w-4 h-4 cursor-pointer ${hasLiked ? "fill-current" : ""}`}
                />
                <span className="font-medium">{optimisticLikes}</span>
              </Button>
            ) : (
              <SignInButton mode="modal">
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1 px-2 py-1 rounded-full text-xs text-muted-foreground hover:text-red-500"
                >
                  <HeartIcon className="w-4 h-4" />
                  <span className="font-medium">{optimisticLikes}</span>
                </Button>
              </SignInButton>
            )}

            <Button
              variant="ghost"
              size="sm"
              className="gap-1 px-2 py-1 rounded-full text-xs text-muted-foreground hover:text-blue-500"
              onClick={() => setShowCommentsModal(true)}
            >
              <MessageCircleIcon className="w-4 h-4" />
              <span className="font-medium">{post.comments.length}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* COMMENTS MODAL */}
      <Dialog open={showCommentsModal} onOpenChange={setShowCommentsModal}>
        <DialogContent className="max-w-2xl max-h-[80vh] p-0 overflow-hidden">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle className="text-lg font-semibold">Comments</DialogTitle>
          </DialogHeader>

          {/* Post content inside modal */}
          <div className="px-6 py-4 border-b border-border/30">
            <p className="text-sm text-foreground leading-relaxed">{post.content}</p>
          </div>

          {/* Comments */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 max-h-64">
            {post.comments.length > 0 ? (
              post.comments.map((comment) => (
                <div key={comment.id} className="flex gap-3 items-start">
                  <Avatar className="w-8 h-8 rounded-full overflow-hidden border border-border/20">
                    <AvatarImage
                      src={comment.author.image ?? "/avatar.png"}
                      className="w-full h-full object-cover rounded-full"
                      alt={`${comment.author.name}'s avatar`}
                    />
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm text-foreground">
                        {comment.author.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        @{comment.author.username}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/90 leading-relaxed">
                      {comment.content}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                No comments yet. Be the first to comment!
              </p>
            )}
          </div>

          {/* Add comment input */}
          {user && (
            <div className="px-6 py-4 border-t border-border/20 bg-background/50">
              <div className="flex gap-3 items-start">
                <Avatar className="w-8 h-8 flex-shrink-0 rounded-full overflow-hidden border border-border/20">
                  <AvatarImage
                    src={user?.imageUrl || "/avatar.png"}
                    className="w-full h-full object-cover rounded-full"
                    alt="Your avatar"
                  />
                </Avatar>
                <div className="flex-1 flex gap-2">
                  <Textarea
                    placeholder="Write a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="flex-1 min-h-[2.5rem] max-h-20 resize-none text-sm border-border/50 rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all"
                    rows={1}
                  />
                  <Button
                    size="sm"
                    onClick={handleAddComment}
                    disabled={!newComment.trim() || isCommenting}
                    className="h-10 px-3 rounded-lg bg-primary hover:bg-primary/90 transition-all"
                  >
                    {isCommenting ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <SendIcon className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PostGridCard;
