"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./NavLinks.module.css";

const LINKS = [
  { href: "/academies", label: "학원 찾기", match: ["/academies", "/academy"] },
  { href: "/compare", label: "학원 비교", match: ["/compare"] },
  { href: "/stats", label: "수강료 시세", match: ["/stats"] },
  { href: "/community", label: "커뮤니티", match: ["/community"] },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className={styles.nav}>
      {LINKS.map((link) => {
        const isActive = link.match.some((prefix) => pathname.startsWith(prefix));
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`${styles.link} ${isActive ? styles.on : ""}`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
