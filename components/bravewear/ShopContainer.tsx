// Product/category grid. Lives here, not in a client component, because server
// pages can't read plain constants exported from "use client" files.
export const GRID = "grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4";

// 1260px content column (90px → 1350px on the 1440px design).
export function ShopContainer({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-[1380px] px-6 lg:px-[60px] ${className}`}>{children}</div>
  );
}
