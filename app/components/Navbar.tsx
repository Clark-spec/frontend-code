import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-black/30 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        {/* Logo */}
        <div className="flex items-center gap-3">
          <img
            src="/classeye_logo.png"
            alt="Class Eye Logo"
            className="h-12 w-auto"
          />

          <h1 className="text-xl font-bold tracking-wide">
            Classeye
          </h1>
        </div>

        {/* Nav Links */}
        <div className="hidden items-center gap-8 md:flex">
          <Link
            href="#features"
            className="text-gray-300 transition hover:text-white"
          >
            Features
          </Link>

          <Link
            href="/login/instructor"
            className="rounded-xl bg-blue-600 px-5 py-2 font-medium transition hover:bg-blue-500"
          >
            Login
          </Link>
        </div>
      </div>
    </nav>
  );
}