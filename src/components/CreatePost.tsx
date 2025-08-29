"use client"
import { useUser } from '@clerk/nextjs'
import React, { useEffect, useState } from 'react'
import { Card, CardContent } from './ui/card'
import { Loader2Icon, SendIcon } from 'lucide-react'
import { Avatar, AvatarImage } from '@radix-ui/react-avatar'
import { Textarea } from './ui/textarea'
import { Button } from './ui/button'
import { createPost } from '@/actions/post.action'
import toast from 'react-hot-toast'
import ImageUpload from './ImageUpload'
import { getDbUser } from '@/actions/user.action'

interface User {
  id: string;
  username: string;
  name?: string | null;
  image?: string | null;
  bio?: string | null;
  location?: string | null;
  website?: string | null;
} 

const CreatePost = () => {
  const { user: clerkUser } = useUser()
  const [content, setContent] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [isPosting, setIsPosting] = useState(false)
  const [showImageUpload, setShowImageUpload] = useState(false)
  const [dbUser, setDbUser] = useState<User | null>(null)

  // Fetch DB user data when component mounts
  useEffect(() => {
    const fetchDbUser = async () => {
      try {
        const user = await getDbUser()
        if (user) {
          setDbUser(user as User) // Type assertion to match our interface
        }
      } catch (error) {
        console.error("Error fetching DB user:", error)
      }
    }

    if (clerkUser) {
      fetchDbUser()
    }
  }, [clerkUser])

  const handleSubmit = async () => {
    if (!content.trim() && !imageUrl) return
    setIsPosting(true)
    try {
      const result = await createPost(content, imageUrl)
      if (result?.success) {
        setContent("")
        setImageUrl("")
        setShowImageUpload(false)
        toast.success("Post created successfully")
      }
    } catch (error) {
      toast.error("Failed to create post")
      console.log("Error in creating post", error)
    } finally {
      setIsPosting(false)
    }
  }

  // Fixed: Use the correct variables for user data
  const userImage = dbUser?.image || clerkUser?.imageUrl || "/avatar.png"
  const displayName = dbUser?.name || `${clerkUser?.firstName || ''} ${clerkUser?.lastName || ''}`.trim()
  const username = dbUser?.username || clerkUser?.username

  return (
    <Card className='mb-6'>
      <CardContent className="pt-6">
        <div className="space-y-4">
          <div className="flex flex-col">
            <div className="flex items-start space-x-3 mb-3">
              {/* Fixed: Proper avatar sizing and overflow handling */}
              <Avatar className="w-10 h-10 flex-shrink-0 rounded-full overflow-hidden border">
                <AvatarImage 
                  src={userImage} 
                  className="w-full h-full object-cover" 
                  alt="User avatar"
                />
              </Avatar>
              <div className="flex flex-col">
                <span className="font-semibold text-sm text-gray-200">{username}</span>
                <span className="text-muted-foreground text-xs">
                  {displayName}
                </span>
              </div>
            </div>
            <Textarea
              placeholder="What's on your mind?"
              className="min-h-[100px] resize-none border-none focus-visible:ring-0 p-3 text-base"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={isPosting}
            />
          </div>

          {(showImageUpload || imageUrl) && (
            <div className="border rounded-lg p-4">
              <ImageUpload
                endpoint="postImage"
                value={imageUrl}
                onChange={(url) => {
                  setImageUrl(url);
                  console.log(url)
                  if (!url) setShowImageUpload(false);
                }}
              />
            </div>
          )}

          <div className="flex items-center justify-between border-t pt-4">
            <div className="flex space-x-2">
              {/* <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-primary"
                onClick={() => setShowImageUpload(!showImageUpload)}
                disabled={isPosting}
              >
                <ImageIcon className="size-4 mr-2" />
                Photo
              </Button> */}
            </div>
            <Button
              className="flex items-center"
              onClick={handleSubmit}
              disabled={(!content.trim() && !imageUrl) || isPosting}
            >
              {isPosting ? (
                <>
                  <Loader2Icon className="size-4 mr-2 animate-spin" />
                  Posting...
                </>
              ) : (
                <>
                  <SendIcon className="size-4 mr-2" />
                  Post
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default CreatePost