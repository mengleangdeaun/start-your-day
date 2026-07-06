import { FloatingBackButton } from "@/components/floating-back-button";

export default function BareLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-full w-full">
      {children}
      <FloatingBackButton />
    </div>
  );
}
