import Link from "next/link";
import { ArrowRight, Target, Users } from "lucide-react";
import { PageHeaderComposed } from "@/components/page-header";

const sections = [
  {
    href: "/staff-orientation",
    icon: Users,
    title: "Staff Orientation",
    titleKm: "ការណែនាំបុគ្គលិកថ្មី",
    description:
      "Access the interactive presentation deck detailing our core values, the 6S+ guidelines, and our operational work culture.",
    action: "Start slide deck",
  },
  {
    href: "/department-mission",
    icon: Target,
    title: "Department Missions",
    titleKm: "បេសកកម្មនាយកដ្ឋាន",
    description:
      "Review the core mandates, operating pillars, and specific objectives set for each functional department at SCC Group.",
    action: "View departments",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeaderComposed
        title="Welcome to SCC Group Staff Portal"
        description={
          <>
            <span lang="km" className="block text-base text-foreground">
              សូមស្វាគមន៍មកកាន់ប្រព័ន្ធព័ត៌មានបុគ្គលិក SCC Group
            </span>
            <span className="mt-1 block">&ldquo;Keep Doing, Keep Creating.&rdquo;</span>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        {sections.map(({ href, icon: Icon, title, titleKm, description, action }) => (
          <Link key={href} href={href} className="group flex flex-col rounded-xl bg-card p-5">
            <span className="mb-4 flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Icon aria-hidden className="size-5" />
            </span>
            <h2 className="text-lg font-semibold">{title}</h2>
            <p lang="km" className="text-sm text-muted-foreground">
              {titleKm}
            </p>
            <p className="mt-3 mb-5 text-sm text-muted-foreground">{description}</p>
            <span className="mt-auto flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 group-hover:underline">
              {action}
              <ArrowRight aria-hidden className="size-4" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
