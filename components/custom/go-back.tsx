import Link from "next/link"
import { ArrowLeft } from "lucide-react"

interface GoBackButtonProps {
  href: string
}

const GoBackButton = ({ href }: GoBackButtonProps) => {
  return (
    <Link href={href} className="flex items-center gap-2">
      <ArrowLeft className="h-4 w-4" />
      <span className="text-sm font-semibold">Go back</span>
    </Link>
  )
}

export default GoBackButton