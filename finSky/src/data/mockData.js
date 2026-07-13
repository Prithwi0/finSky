import {
  Utensils, ShoppingBag, Bus, Tv, Receipt,
  ShoppingCart, Banknote
} from 'lucide-react'

// Category definitions - these are shared UI constants, not mock data
export const categories = [
  { name: 'Food', icon: Utensils, color: '#ef4444' },
  { name: 'Groceries', icon: ShoppingCart, color: '#f59e0b' },
  { name: 'Transport', icon: Bus, color: '#3b82f6' },
  { name: 'Shopping', icon: ShoppingBag, color: '#8b5cf6' },
  { name: 'Bills', icon: Receipt, color: '#06b6d4' },
  { name: 'Entertainment', icon: Tv, color: '#ec4899' },
  { name: 'Income', icon: Banknote, color: '#0a8c60' },
]

export const getCategoryByName = (name) => categories.find(c => c.name === name)
