"use client"

import React, { createContext, useContext, useEffect, useState } from 'react'
import { MARKETPLACE_PRODUCTS } from '@/lib/mock-data'
import type { ProduceListing } from '@/types'

export type LiveOrderStatus = 'Pending' | 'Confirmed' | 'In Transit' | 'Delivered' | 'Cancelled'

export interface LiveOrder {
  id: string
  item: string
  quantity: string
  total: number
  counterparty: string
  district: string
  date: string
  status: LiveOrderStatus
  image: string
  notes: string
}

export interface AppNotification {
  id: string
  title: string
  description: string
  time: string
  href: string
  read: boolean
}

interface AppDataContextType {
  products: ProduceListing[]
  orders: LiveOrder[]
  savedIds: number[]
  notifications: AppNotification[]
  unreadMessages: number
  unreadNotifications: number
  placeOrder: (payload: {
    product: ProduceListing
    quantity: number
    buyerName?: string
    shippingAddress?: string
  }) => Promise<LiveOrder>
  updateOrderStatus: (id: string, status: LiveOrderStatus) => void
  toggleSaved: (productId: number) => void
  addListing: (listing: ProduceListing) => void
  toggleVerifyMethod: (productId: number) => void
  markAllNotificationsRead: () => void
  markMessagesRead: () => void
  resetUnreadMessages: () => void
}

const DEFAULT_ORDERS: LiveOrder[] = [
  {
    id: 'ORD-2401',
    item: 'Maize',
    quantity: '2 bags (200 kg)',
    total: 240000,
    counterparty: 'Kampala Grain Hub',
    district: 'Jinja',
    date: '2h ago',
    status: 'Pending',
    image: '/images/maize.jpg',
    notes: 'Dry yellow maize, moisture under 13%.',
  },
  {
    id: 'ORD-2400',
    item: 'Beans',
    quantity: '3 bags (300 kg)',
    total: 540000,
    counterparty: 'Mary Wanyama',
    district: 'Mbale',
    date: '3h ago',
    status: 'Confirmed',
    image: '/images/beans.jpg',
    notes: 'Sorted red speckled beans packed in 100kg sacks.',
  },
  {
    id: 'ORD-2398',
    item: 'Tomatoes',
    quantity: '5 crates (150 kg)',
    total: 225000,
    counterparty: 'Fresh Table Bistro',
    district: 'Sironko',
    date: 'Yesterday',
    status: 'In Transit',
    image: '/images/tomatoes.jpg',
    notes: 'Morning dispatch via Mbale–Kampala highway.',
  },
  {
    id: 'ORD-2395',
    item: 'Cassava',
    quantity: '5 bags (500 kg)',
    total: 500000,
    counterparty: 'Busoga Foods Ltd',
    district: 'Iganga',
    date: '1d ago',
    status: 'Delivered',
    image: '/images/cassava.jpg',
    notes: 'Delivered and inspected at processing yard.',
  },
]

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n1',
    title: 'New Maize Order (ORD-2401)',
    description: 'Kampala Grain Hub requested 2 bags from Jinja.',
    time: '2h ago',
    href: '/dashboard/orders',
    read: false,
  },
  {
    id: 'n2',
    title: 'Groundnuts Price Alert',
    description: 'Soroti groundnuts are trading up +9% this week.',
    time: '5h ago',
    href: '/dashboard/prices',
    read: false,
  },
  {
    id: 'n3',
    title: 'Verification Pending',
    description: 'Review unverified Organic listings in Admin panel.',
    time: '1d ago',
    href: '/dashboard/admin',
    read: true,
  },
]

const STORAGE_KEY = 'fs360-app-data-v2'

const AppDataContext = createContext<AppDataContextType | undefined>(undefined)

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<ProduceListing[]>(MARKETPLACE_PRODUCTS)
  const [orders, setOrders] = useState<LiveOrder[]>(DEFAULT_ORDERS)
  const [savedIds, setSavedIds] = useState<number[]>([1, 2, 3, 5])
  const [notifications, setNotifications] = useState<AppNotification[]>(DEFAULT_NOTIFICATIONS)
  const [unreadMessages, setUnreadMessages] = useState<number>(3)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    let cached: {
      orders?: LiveOrder[]
      savedIds?: number[]
      notifications?: AppNotification[]
      unreadMessages?: number
    } | null = null
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) cached = JSON.parse(raw)
    } catch {
      // ignore invalid cache
    }

    queueMicrotask(() => {
      if (cached) {
        if (Array.isArray(cached.orders)) setOrders(cached.orders)
        if (Array.isArray(cached.savedIds)) setSavedIds(cached.savedIds)
        if (Array.isArray(cached.notifications)) setNotifications(cached.notifications)
        if (typeof cached.unreadMessages === 'number')
          setUnreadMessages(cached.unreadMessages)
      }
    })

    fetch('/api/listings')
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
          setProducts(json.data)
        }
      })
      .catch(() => {
        // fallback to defaults
      })
      .finally(() => {
        setHydrated(true)
      })
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ orders, savedIds, notifications, unreadMessages })
      )
    } catch {
      // ignore storage quota errors
    }
  }, [orders, savedIds, notifications, unreadMessages, hydrated])

  const placeOrder = async ({
    product,
    quantity,
    buyerName = 'Mary Wanyama',
    shippingAddress,
  }: {
    product: ProduceListing
    quantity: number
    buyerName?: string
    shippingAddress?: string
  }): Promise<LiveOrder> => {
    const qty = Math.max(1, quantity)
    const total = qty * product.price_per_unit
    let img = '/images/marketplace-banner.jpg'
    try {
      const arr = product.images ? JSON.parse(product.images) : []
      if (Array.isArray(arr) && arr[0]) img = arr[0]
    } catch {
      // keep fallback
    }

    let orderId = `ORD-${2402 + orders.length}`
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyer_profile_id: 2,
          items: [{ produce_listing_id: product.id, quantity: qty, price_per_unit: product.price_per_unit }],
          total_amount: total,
          shipping_address: shippingAddress || `${buyerName}, ${product.district || 'Kampala'}, Uganda`,
          notes: `${product.title} (${qty} ${product.unit}) ordered via Marketplace.`,
        }),
      })
      const json = await res.json()
      if (json?.success && json.data?.order_number) {
        orderId = json.data.order_number
      }
    } catch {
      // continue with local order so UI stays responsive
    }

    const newOrder: LiveOrder = {
      id: orderId,
      item: product.title,
      quantity: `${qty} ${product.unit}`,
      total,
      counterparty: buyerName,
      district: product.district || 'Mbale',
      date: 'Just now',
      status: 'Pending',
      image: img,
      notes: `${product.product_form || 'Fresh'} ${product.title} from ${product.farmer_name || 'Verified Farmer'}.`,
    }

    setOrders((prev) => [newOrder, ...prev])
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: `Order Placed (${orderId})`,
        description: `${qty} ${product.unit} of ${product.title} — UGX ${total.toLocaleString()}`,
        time: 'Just now',
        href: '/dashboard/orders',
        read: false,
      },
      ...prev,
    ])
    return newOrder
  }

  const updateOrderStatus = (id: string, status: LiveOrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)))
    const apiStatus =
      status === 'In Transit' ? 'shipped' : status.toLowerCase()
    fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_number: id, status: apiStatus }),
    }).catch(() => {
      // ignore network error
    })
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: `Order ${id} → ${status}`,
        description: `Status updated successfully.`,
        time: 'Just now',
        href: '/dashboard/orders',
        read: false,
      },
      ...prev,
    ])
  }

  const toggleSaved = (productId: number) => {
    setSavedIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    )
  }

  const addListing = (listing: ProduceListing) => {
    setProducts((prev) => [listing, ...prev])
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: `New Listing: ${listing.title}`,
        description: `Listed in ${listing.district} at UGX ${listing.price_per_unit.toLocaleString()}/${listing.unit}.`,
        time: 'Just now',
        href: '/marketplace',
        read: false,
      },
      ...prev,
    ])
  }

  const toggleVerifyMethod = (productId: number) => {
    let nextValue = true
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          nextValue = !p.is_method_verified
          return { ...p, is_method_verified: nextValue }
        }
        return p
      })
    )
    fetch('/api/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: productId, is_method_verified: nextValue }),
    }).catch(() => {
      // ignore network error
    })
  }

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  const markMessagesRead = () => setUnreadMessages(0)
  const resetUnreadMessages = () => setUnreadMessages(3)

  const unreadNotifications = notifications.filter((n) => !n.read).length

  return (
    <AppDataContext.Provider
      value={{
        products,
        orders,
        savedIds,
        notifications,
        unreadMessages,
        unreadNotifications,
        placeOrder,
        updateOrderStatus,
        toggleSaved,
        addListing,
        toggleVerifyMethod,
        markAllNotificationsRead,
        markMessagesRead,
        resetUnreadMessages,
      }}
    >
      {children}
    </AppDataContext.Provider>
  )
}

export function useAppData() {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider')
  return ctx
}
