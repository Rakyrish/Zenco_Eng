import {
  Building2,
  Layers,
  Layers3,
  Zap,
  FlaskConical,
  Droplets,
  UtensilsCrossed,
  Pill,
  Sprout,
  Scissors,
  Circle,
  Pickaxe,
  Waves,
  Factory,
  Wrench,
  Sliders,
  Wind,
  Power,
  Shield,
  Cpu,
  Thermometer,
  Hammer,
  HardHat,
  Package,
  Disc,
  Gauge,
  Flame,
  Truck,
  Cable,
  Activity,
  Radio,
} from 'lucide-react'

const iconMap: Record<string, any> = {
  Building2,
  Layers,
  Layers3,
  Zap,
  FlaskConical,
  Droplets,
  UtensilsCrossed,
  Pill,
  Sprout,
  Scissors,
  Circle,
  Pickaxe,
  Waves,
  Factory,
  Wrench,
  Sliders,
  Wind,
  Power,
  Shield,
  Cpu,
  Thermometer,
  Hammer,
  HardHat,
  Package,
  Disc,
  Gauge,
  Flame,
  Truck,
  Cable,
  Activity,
  Radio,
}

interface DynamicIconProps {
  name: string
  size?: number
  className?: string
}

export default function DynamicIcon({ name, size = 16, className }: DynamicIconProps) {
  // Handle casing differences by searching key-insensitively or standardizing keys
  const standardizedName = Object.keys(iconMap).find(
    key => key.toLowerCase() === name.toLowerCase()
  )
  
  const IconComponent = standardizedName ? iconMap[standardizedName] : Factory

  return <IconComponent size={size} className={className} />
}
