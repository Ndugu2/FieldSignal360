import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { ShoppingCart } from "lucide-react"

interface ProductCardProps {
  name: string
  description: string
  price: number
  unit: string
  origin: string
  image: string
  category?: string
}

export default function ProductCard({ name, description, price, unit, origin, image }: ProductCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative h-48 bg-gray-100">
        <Image src={image} alt={name} fill unoptimized sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
        <div className="absolute bottom-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded">
          {origin}
        </div>
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-lg mb-2">{name}</h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{description}</p>
        <div className="flex items-baseline justify-between">
          <div>
            <span className="text-2xl font-bold text-green-600">${price}</span>
            <span className="text-gray-500 text-sm">/{unit}</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button className="w-full bg-green-600 hover:bg-green-700">
          <ShoppingCart className="w-4 h-4 mr-2" />
          Add to Cart
        </Button>
      </CardFooter>
    </Card>
  )
}
