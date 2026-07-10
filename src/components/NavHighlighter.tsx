"use client";
import { useEffect } from "react";

export default function NavHighlighter() {
  useEffect(() => {
    const sections = document.querySelectorAll("section[id]");
    const navLinks = document.querySelectorAll(".nav-link");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.getAttribute("id");
          const navItem = document.querySelector(`.nav-link[href="#${id}"]`);
          if (entry.isIntersecting && navItem) {
            navLinks.forEach((link) => link.classList.remove("text-yellow-600", "font-bold"));
            navItem.classList.add("text-yellow-600", "font-bold");
          }
        });
      },
      { threshold: 0.6 }
    );

    sections.forEach((section) => observer.observe(section));

    return () => {
      sections.forEach((section) => observer.unobserve(section));
    };
  }, []);

  return null;
}
