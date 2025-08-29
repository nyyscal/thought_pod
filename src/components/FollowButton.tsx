"use client"

import { useState } from "react"
import { Button } from "./ui/button"
import { Loader2, Plus } from "lucide-react"
import toast from "react-hot-toast"
import { toggleFollow } from "@/actions/user.action"

const FollowButton = ({ userId }: { userId: string }) => {
  const [isLoading, setIsLoading] = useState(false)

  const handleFollow = async () => {
    setIsLoading(true)
    // setTimeout(() => setIsLoading(false), 1000) // demo
    try {
      await toggleFollow(userId)
      toast.success("User followed succesfully!")
    } catch (error) {
      console.log("Error following user:",error)
    }finally{
      setIsLoading(false)
    }
  }

  return (
    <Button
      size="sm"
      variant="secondary"
      onClick={handleFollow}
      disabled={isLoading}
      className="w-20 mt-2"
    >
      <div className="flex items-center justify-center gap-1">
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            <Plus className="w-4 h-4" />
            Follow
          </>
        )}
      </div>
    </Button>
  )
}

export default FollowButton
