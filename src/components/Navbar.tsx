import React from "react";
import { currentUser } from "@clerk/nextjs/server";
import NavbarClient from "./NavbarClient";
import { syncUser } from "@/actions/user.action";

export default async function Navbar() {
  const user = await currentUser(); 

  if (user) await syncUser();

  const NAV_LINKS = [
    { name: "Home", href: "/" },
    { name: "Profile",
      href: `/profile/${
        user?.username ?? user?.emailAddresses[0].emailAddress.split("@")[0]
      }`,
     },
    {
      name: "Notifications",
      href:"/notifications"
    },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/70 backdrop-blur-md px-6 py-4">
      <NavbarClient navLinks={NAV_LINKS} userId={user?.id ?? null} />
    </header>
  );
}
