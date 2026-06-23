"use client";

import { BellRing, CalendarDays } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const navigationItems = [
  {
    href: "/admin",
    label: "Appointments",
    icon: CalendarDays,
  },
  {
    href: "/patient-alerts",
    label: "Patient Alerts",
    icon: BellRing,
  },
];

export const AdminNavigation = () => {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin navigation">
      <ul className="flex items-center gap-1 rounded-lg border border-dark-400 bg-dark-300 p-1">
        {navigationItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-14-medium transition-colors",
                  isActive
                    ? "bg-green-600 text-green-500"
                    : "text-dark-700 hover:bg-dark-400 hover:text-white"
                )}
              >
                <Icon className="size-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
