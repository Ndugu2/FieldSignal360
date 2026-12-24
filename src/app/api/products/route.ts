import { NextResponse } from 'next/server'
import { MARKETPLACE_PRODUCTS, getCropImage, getCategoryForCrop } from '@/lib/mock-data'
import type { ProduceListing, ApiResponse } from '@/types'

const products: ProduceListing[] = [...MARKETPLACE_PRODUCTS]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')
  const district = searchParams.get('district')
  const search = searchParams.get('search')

  let filteredProducts = products.filter((p) => p.is_active)

  if (category && category !== 'All' && category !== 'All produce') {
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
        p.farmer_name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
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
    const district = body.district || body.location || 'Mbale'
    const category = body.category || getCategoryForCrop(title)
    const description = body.description || ''

    if (!title || !available_quantity || !price_per_unit) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'Crop name, quantity, and price per unit are required',
      }
      return NextResponse.json(response, { status: 400 })
    }

    const imageList =
      Array.isArray(body.images) && body.images.length > 0
        ? body.images
        : [getCropImage(title)]

    const farming_method: 'Organic' | 'Conventional' =
      body.farming_method === 'Organic' ? 'Organic' : 'Conventional'

    const product_form: 'Fresh' | 'Dried' | 'Processed' =
      body.product_form === 'Dried' || body.product_form === 'Processed'
        ? body.product_form
        : 'Fresh'

    const newProduct: ProduceListing = {
      id: Math.max(...products.map((p) => p.id), 12) + 1,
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
      farming_method,
      // New listings start unverified until Admin approves
      is_method_verified: Boolean(body.is_method_verified ?? false),
      product_form,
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

export async function PATCH(request: Request) {
  try {
    const body = await request.json()
    const { id, is_method_verified } = body
    const target = products.find((p) => p.id === Number(id))
    if (!target) {
      return NextResponse.json({ success: false, error: 'Listing not found' }, { status: 404 })
    }
    if (typeof is_method_verified === 'boolean') {
      target.is_method_verified = is_method_verified
    }
    target.updated_at = new Date().toISOString()
    return NextResponse.json({ success: true, data: target })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
