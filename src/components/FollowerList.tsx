import { getRandomUsers } from '@/actions/user.action'
import React from 'react'
import { Card, CardContent } from './ui/card'
import Link from 'next/link'
import { Avatar, AvatarImage } from '@radix-ui/react-avatar'
import FollowButton from './FollowButton'

const FollowerList = async () => {
  const users = await getRandomUsers()
  if (users.length === 0) return null

  return (
    <div className="space-y-2">
      <h2 className="text-lg font-semibold px-2">Followers List</h2>
      <div className="flex gap-4 overflow-x-auto scrollbar-hide px-2 py-2">
        {users.map((user) => (
          <Card
            key={user.id}
            className="w-40 flex-shrink-0 rounded-2xl shadow p-4 text-center bg-black/40"
          >
            <CardContent className="flex flex-col items-center space-y-1">
              {/* Avatar */}
              <Link href={`/profile/${user.username}`}>
                <Avatar className="w-16 h-16">
                  <AvatarImage src={user.image ?? '/avatar.png'} />
                </Avatar>
              </Link>

              {/* Name & username with smaller gap */}
              <div className="flex flex-col items-center leading-tight">
                <Link
                  href={`/profile/${user.username}`}
                  className="font-medium text-sm truncate"
                >
                  {user.name}
                </Link>
                <p className="text-xs text-gray-300">@{user.username}</p>
              </div>

              {/* Follow button */}
              <FollowButton userId={user.id}/>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default FollowerList
