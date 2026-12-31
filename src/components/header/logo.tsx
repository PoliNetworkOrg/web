import logo from "@/assets/images/logo.png?img"
import { Image } from "@/components/image"
import { Link } from "@/components/link"

export const Logo = ({ href = "/" }: { href?: string }) => {
  const content = (
    <>
      <Image src={logo} alt="" width={24} height={24} loading="eager" decoding="sync" />
      {/* Not a heading: every page has its own h1, the logo repeats on all of them. On the dark page the name is a soft
          white, and the icon alone keeps the brand blue: full white looked heavier than the same text on the light page */}
      <span className="font-normal font-poppins text-[20px] text-logo leading-[100%] dark:text-slate-300">
        PoliNetwork
      </span>
    </>
  )

  return (
    <Link
      href={href}
      className="flex h-7.5 items-center space-x-2.25 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-blue-secondary focus-visible:ring-offset-4"
    >
      {content}
    </Link>
  )
}
