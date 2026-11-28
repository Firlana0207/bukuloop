import React from "react";
import Link from "next/link";
import { BookOpen, Plus } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { NavbarClient } from "./NavbarClient";

export async function Navbar() {
  let user = null;
  try {
    user = await getSessionUser();
  } catch {
    user = null;
  }

  return <NavbarClient user={user} />;
}
