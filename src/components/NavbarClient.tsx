"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ModeToggle } from "./toggleMode"
import { SignInButton, UserButton, SignedOut } from "@clerk/nextjs"
import { SignedIn } from "@clerk/clerk-react"
import { Button } from "./ui/button"
import Image from "next/image"

interface NavbarClientProps {
  navLinks: { name: string; href: string }[]
  userId: string | null
}

export default function NavbarClient({ navLinks, userId }: NavbarClientProps) {
  const pathname = usePathname()

  return (
    <div className="flex w-full items-center justify-between">
      {/* Left: Logo */}
      <Link href="/" className="text-xl font-bold tracking-tight whitespace-nowrap">
  <Image 
    src={"/icon.png"} 
    alt="Thought Pod Logo" 
    className="w-14 h-14 bg-transparent" 
    width={200} 
    height={150}
  />
</Link>

      {/* Center: Navigation Links */}
      {userId && (
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => {
            const isActive = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive ? "text-foreground/80 hover:text-foreground" : "text-gray-400"
                }`}
              >
                {link.name}
              </Link>
            )
          })}
        </div>
      )}

      {/* Right: Theme toggle + Sign In */}
      <div className="flex items-center gap-4 lg:mr-8">
        <ModeToggle />
        <SignedOut>
          <SignInButton mode="modal">
            <Button>Sign in</Button>
          </SignInButton>
        </SignedOut>
        <SignedIn>
          <UserButton />
        </SignedIn>
      </div>
    </div>
  )
}
