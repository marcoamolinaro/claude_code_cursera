import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto mt-12 max-w-md p-8 text-center">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="mt-2 text-muted">There&apos;s nothing at this address.</p>
      <Link href="/" className="btn-primary mt-6">
        Go to dashboard
      </Link>
    </div>
  );
}
