"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./NavLinks.module.css";

const LINKS = [
  { href: "/", label: "홈" },
  { href: "/academies", label: "학원 찾기" },
  { href: "/compare", label: "학원 비교" },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className={styles.nav}>
      {LINKS.map((link) => {
        const isActive =
          link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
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
