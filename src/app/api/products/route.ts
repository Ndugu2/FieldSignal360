import { NextResponse } from 'next/server'
import { MARKETPLACE_PRODUCTS, getCropImage } from '@/lib/mock-data'
import type { ProduceListing, ApiResponse } from '@/types'

const products: ProduceListing[] = [...MARKETPLACE_PRODUCTS]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')
  const district = searchParams.get('district')
  const search = searchParams.get('search')

  let filteredProducts = products.filter((p) => p.is_active)

  if (category && category !== 'All') {
    filteredProducts = filteredProducts.filter(
      (p) => p.category?.toLowerCase() === category.toLowerCase()
    )
  }

  if (district && district !== 'All Districts') {
    filteredProducts = filteredProducts.filter(
      (p) => p.district?.toLowerCase() === district.toLowerCase()
    )
  }

  if (search) {
    const q = search.toLowerCase()
    filteredProducts = filteredProducts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.district?.toLowerCase().includes(q) ||
        p.farmer_name?.toLowerCase().includes(q)
    )
  }

  const response: ApiResponse<ProduceListing[]> = {
    success: true,
    data: filteredProducts,
  }
  return NextResponse.json(response)
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const title = body.title || body.product_name
    const available_quantity = Number(body.available_quantity ?? body.quantity)
    const unit = body.unit || 'kg'
    const price_per_unit = Number(body.price_per_unit ?? body.price)
    const district = body.district || body.location || 'Kampala'
    const category = body.category || 'Vegetables'
    const description = body.description || ''

    if (!title || !available_quantity || !price_per_unit) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Crop name, quantity, and price per unit are required',
      }
      return NextResponse.json(response, { status: 400 })
    }

    const imageList = Array.isArray(body.images) && body.images.length > 0
      ? body.images
      : [getCropImage(title)]

    const newProduct: ProduceListing = {
      id: products.length + 1,
      farmer_profile_id: Number(body.farmer_profile_id ?? body.farmer_id ?? 1),
      farm_crop_id: Number(body.farm_crop_id ?? 1),
      title,
      category,
      farmer_name: body.farmer_name || 'John Okello',
      district,
      description,
      available_quantity,
      unit: unit.toLowerCase(),
      price_per_unit,
      currency: 'UGX',
      min_order_quantity: Number(body.min_order_quantity ?? 10),
      is_negotiable: body.is_negotiable ?? body.negotiable ?? true,
      harvest_date: body.harvest_date || new Date().toISOString().split('T')[0],
      quality_grade: body.quality_grade || 'A',
      rating: 4.8,
      reviews_count: 1,
      images: JSON.stringify(imageList),
      is_active: true,
      views_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    products.unshift(newProduct)

    const response: ApiResponse<ProduceListing> = {
      success: true,
      data: newProduct,
      message: 'Listing published successfully',
    }
    return NextResponse.json(response, { status: 201 })
  } catch {
    const response: ApiResponse<null> = {
      success: false,
      error: 'Internal server error',
    }
    return NextResponse.json(response, { status: 500 })
  }
}
