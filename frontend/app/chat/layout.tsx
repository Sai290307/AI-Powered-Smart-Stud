"use client";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
