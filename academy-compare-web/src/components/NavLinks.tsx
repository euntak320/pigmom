"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CloseIcon, MenuIcon } from "./icons";
import styles from "./NavLinks.module.css";

const LINKS = [
  { href: "/academies", label: "학원 찾기", match: ["/academies", "/academy"] },
  { href: "/compare", label: "학원 비교", match: ["/compare"] },
  { href: "/stats", label: "수강료 시세", match: ["/stats"] },
  { href: "/community", label: "커뮤니티", match: ["/community"] },
];

export default function NavLinks() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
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

      <button
        type="button"
        className={styles.menuBtn}
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
        aria-expanded={open}
      >
        {open ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
      </button>

      {open && (
        <div className={styles.mobilePanel}>
          {LINKS.map((link) => {
            const isActive = link.match.some((prefix) => pathname.startsWith(prefix));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`${styles.mobileLink} ${isActive ? styles.mobileLinkOn : ""}`}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
