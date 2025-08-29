import CreatePost from "@/components/CreatePost";
import FollowerList from "@/components/FollowerList";
import { currentUser } from "@clerk/nextjs/server";
// import RightSideBar from "@/components/RightSideBar";
// import LeftSideBar from "@/components/LeftSideBar";
import PostCard from "@/components/PostCard";
import { getPosts } from "@/actions/post.action";
import { getDbUserId } from "@/actions/user.action";

export default async function Home() {
  const user = await currentUser();
  const posts = await getPosts();
  const dbUserId = await getDbUserId();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Sidebar */}
      <div className="hidden lg:block lg:col-span-2 sticky top-20">
        {/* <LeftSideBar /> */}
      </div>

      {/* Main Feed */}
      <div className="lg:col-span-8 flex flex-col items-center justify-center w-full max-w-4xl mx-auto space-y-6">

        <div className="w-[600px] mt-2 ">
        {/* Create Post */}
        {user && <CreatePost />}
        </div>

        {/* Followers List */}
        <div className="overflow-x-auto w-full scrollbar-hide pr-2 bg-black/30 rounded-xl p-2">
          <FollowerList />
        </div>

        {/* Post Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} dbUserId={dbUserId} />
          ))}
        </div>
      </div>

      {/* Right Sidebar */}
      <div className="hidden lg:block lg:col-span-2 sticky top-20">
        {/* <RightSideBar /> */}
      </div>
    </div>
  );
}
