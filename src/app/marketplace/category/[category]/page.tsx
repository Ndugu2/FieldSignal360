import CategoryScreen from "./CategoryScreen"
import { CROP_CATEGORIES_META } from "@/lib/mock-data"

export function generateStaticParams() {
  return CROP_CATEGORIES_META.map((category) => ({ category: category.id }))
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>
}) {
  const { category } = await params
  return <CategoryScreen category={category} />
}
