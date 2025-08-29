"use client"

import { createComment, deletePost, getPosts, toggleLike } from "@/actions/post.action"
import { SignInButton, useUser } from "@clerk/nextjs"
import { useState } from "react"
import toast from "react-hot-toast"
import { Button } from "./ui/button"
import { HeartIcon, MessageCircleIcon, SendIcon, MoreHorizontalIcon, TrashIcon } from "lucide-react"
import { Avatar, AvatarImage } from "@radix-ui/react-avatar"
import { Textarea } from "./ui/textarea"
import { formatDistanceToNow } from "date-fns"
import Link from "next/link"
import { Card, CardContent } from "./ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type Posts = Awaited<ReturnType<typeof getPosts>>
type Post = Posts[number]

const PostCard = ({ post, dbUserId }: { post: Post; dbUserId: string | null }) => {
  const { user } = useUser()

  const [newComment, setNewComment] = useState("")
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [showComments, setShowComments] = useState(false)
  const [isCommenting, setIsCommenting] = useState(false)
  const [isLiking, setIsLiking] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [hasLiked, setHasLiked] = useState(post.likes.some((like) => like.userId === dbUserId))
  const [optimisticLikes, setOptimisticLikes] = useState(post._count.likes)
  const [showMenu, setShowMenu] = useState(false)
  const [showCommentsModal, setShowCommentsModal] = useState(false);

  const handleLike = async () => {
    if (isLiking) return
    try {
      setIsLiking(true)
      setHasLiked((prev) => !prev)
      setOptimisticLikes((prev) => prev + (hasLiked ? -1 : 1))
      await toggleLike(post.id)
    } catch (error) {
      console.log(error)
      setOptimisticLikes(post._count.likes)
      setHasLiked(post.likes.some((like) => like.userId === dbUserId))
    } finally {
      setIsLiking(false)
    }
  }

  const handleAddComment = async () => {
    if (!newComment.trim() || isCommenting) return
    try {
      setIsCommenting(true)
      const result = await createComment(post.id, newComment)
      if (result?.success) {
        toast.success("Comment posted successfully")
        setNewComment("")
      }
    } catch (error) {
      console.log(error)
      toast.error("Failed to add comment")
    } finally {
      setIsCommenting(false)
    }
  }

  const handleDeletePost = async () => {
    if (isDeleting) return
    try {
      setIsDeleting(true)
      const result = await deletePost(post.id)
      if (result.success) toast.success("Post deleted successfully")
      else throw new Error(result.error)
    } catch (error) {
      console.log(error)
      toast.error("Failed to delete post")
    } finally {
      setIsDeleting(false)
      setShowMenu(false)
    }
  }

  return (
    <>
      {/* Rectangle Card for Grid Layout */}
      <Card className="aspect-[4/3] bg-card border border-border rounded-lg overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
        <CardContent className="p-0 h-full flex flex-col">
          {/* Header - Compact */}
          <div className="flex items-center justify-between p-3 border-b border-border/30 flex-shrink-0">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <Link href={`/profile/${post.author.username}`} className="flex-shrink-0">
                <Avatar className="w-8 h-8 rounded-full overflow-hidden border border-border/20">
                  <AvatarImage 
                    src={post.author.image ?? "/avatar.png"} 
                    className="w-8 h-8 object-cover rounded-full"
                    alt={`${post.author.name}'s avatar`}
                  />
                </Avatar>
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/profile/${post.author.username}`} className="text-sm font-medium truncate block hover:text-primary">
                  {post.author.name}
                 <span className="text-gray-400"> | </span>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: false })} ago
              </span>
              
                </Link>
                <span className="text-xs text-muted-foreground">@{post.author.username}</span>
              </div>
            </div>

            {dbUserId === post.author.id && (
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowMenu(!showMenu);
                  }}
                >
                  <MoreHorizontalIcon className="w-4 h-4" />
                </Button>
                
                {showMenu && (
                  <div className="absolute right-0 top-8 bg-background border border-border rounded-lg shadow-lg z-50 w-32 overflow-hidden">
                    <button
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs text-destructive hover:bg-destructive/10"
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

          {/* Content Area - Takes remaining space */}
          <div 
            className="flex-1 flex flex-col p-3 cursor-pointer overflow-hidden"
            onClick={() => setShowCommentsModal(true)}
          >
            {/* Post Content */}
            {/* {post.image ? (
              <div className="flex-1 mb-3 rounded-md overflow-hidden bg-muted min-h-0">
                <img 
                  src={post.image} 
                  alt="Post content" 
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
            )} */}
              <div className="flex-1 mb-3 overflow-hidden">
                <p className="text-sm text-foreground line-clamp-6 leading-relaxed">
                  {post.content}
                </p>
              </div>

            {/* Actions - Always at bottom */}
            <div className="flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-4">
                {user ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={isLiking}
                    className={`gap-1 px-2 py-1 h-8 text-xs cursor-pointer ${
                      hasLiked ? "text-red-500" : "text-muted-foreground hover:text-red-500"
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLike();
                    }}
                  >
                    <HeartIcon className={`w-4 h-4 cursor-pointer ${hasLiked ? "fill-current" : ""}`} />
                    <span>{optimisticLikes}</span>
                  </Button>
                ) : (
                  <SignInButton mode="modal">
                    <Button variant="ghost" size="sm" className="gap-1 px-2 py-1 h-8 text-xs text-muted-foreground">
                      <HeartIcon className="w-4 h-4" />
                      <span>{optimisticLikes}</span>
                    </Button>
                  </SignInButton>
                )}

                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1 px-2 py-1 h-8 text-xs text-muted-foreground cursor-pointer hover:text-blue-500"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowCommentsModal(true);
                  }}
                >
                  <MessageCircleIcon className="w-4 h-4" />
                  <span>{post.comments.length}</span>
                </Button>
              </div>
              
            
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Full Screen Modal */}
      {showCommentsModal && (
  <Dialog open={showCommentsModal} onOpenChange={setShowCommentsModal}>
    <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden flex flex-col">
      {/* Post Content Section */}
      <div className="border-b border-border">
        {/* Post Header */}
        <div className="p-4 border-b border-border/30">
          <div className="flex items-start gap-3">
            <Avatar className="w-12 h-12 rounded-full overflow-hidden">
              <AvatarImage 
                src={post.author.image ?? "/avatar.png"} 
                className="w-full h-full object-cover"
                alt={`${post.author.name}'s avatar`}
              />
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold">{post.author.name}</span>
                <span className="text-sm text-muted-foreground">@{post.author.username}</span>
              </div>
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(post.createdAt))} ago
                </span>
            </div>
          </div>
        </div>

        {/* Post Content */}
        {/* <div className="max-h-96 overflow-hidden">
          {post.image ? (
            <div className="bg-black flex items-center justify-center h-96">
              <img 
                src={post.image} 
                alt="Post content" 
                className="max-w-full max-h-full object-contain"
              />
            </div>
          ) : (
          )}
        </div> */}
            <div className="p-4">
              <p className="text-lg leading-relaxed">{post.content}</p>
            </div>

        {/* Post Actions */}
        <div className="p-4 border-t border-border/30">
          <div className="flex items-center gap-4">
            {user ? (
              <Button
                variant="ghost"
                size="sm"
                disabled={isLiking}
                className={`gap-2 px-3 py-2 ${
                  hasLiked ? "text-red-500" : "text-muted-foreground hover:text-red-500"
                }`}
                onClick={handleLike}
              >
                <HeartIcon className={`w-5 h-5 ${hasLiked ? "fill-current" : ""}`} />
                <span>{optimisticLikes}</span>
              </Button>
            ) : (
              <SignInButton mode="modal">
                <Button variant="ghost" size="sm" className="gap-2 px-3 py-2 text-muted-foreground">
                  <HeartIcon className="w-5 h-5" />
                  <span>{optimisticLikes}</span>
                </Button>
              </SignInButton>
            )}
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <div className="flex flex-col min-h-0 flex-1">
        <DialogHeader className="p-4 border-b border-border/30">
          <DialogTitle>Comments</DialogTitle>
        </DialogHeader>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-64">
          {post.comments.length > 0 ? (
            post.comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <Avatar className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                  <AvatarImage 
                    src={comment.author.image ?? "/avatar.png"} 
                    className="w-full h-full object-cover"
                    alt={`${comment.author.name}'s avatar`}
                  />
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{comment.author.name}</span>
                    <span className="text-xs text-muted-foreground">@{comment.author.username}</span>
                  </div>
                  <p className="text-sm leading-relaxed">{comment.content}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-muted-foreground">Be the first to comment on this post.</p>
            </div>
          )}
        </div>

        {/* Comment Input */}
        {user && (
          <div className="p-4 border-t border-border/30">
            <div className="flex items-center justify-center gap-3">
              <Avatar className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                <AvatarImage 
                  src={user?.imageUrl || "/avatar.png"} 
                  className="w-full h-full object-cover"
                />
              </Avatar>
              <div className="flex-1 flex gap-2">
                <Textarea
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1 min-h-[40px] max-h-24 resize-y overflow-auto"
                  rows={1}
                />
                <Button
                  onClick={handleAddComment}
                  disabled={!newComment.trim() || isCommenting}
                  size="sm"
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
      </div>
    </DialogContent>
  </Dialog>
)}
    </>
  );
};

export default PostCard;