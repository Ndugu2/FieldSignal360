"use client"

import { CartDrawer } from "@/components/marketplace/CartDrawer"

/**
 * Thin client boundary that renders the CartDrawer at the app root.
 * Placed once in the root layout so the drawer is available on every page
 * where the cart icon appears in the Navbar.
 */
export function CartDrawerHost() {
  return <CartDrawer />
}
