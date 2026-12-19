"use client";
import { useEffect, useRef, useState, ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";

interface Props {
  id: string;
  children: ReactNode;
  className?: string;
}

export default function SectionWrapper({ id, children, className = "" }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Reduced motion: reveal immediately rather than animating in on scroll.
    if (prefersReducedMotion()) {
      setVisible(true);
      return;
    }

    // Deep links (/#projects) scroll the section into view before React
    // hydrates, so the observer may never report a crossing and the section
    // would stay at opacity-0. Reveal anything already on screen at mount.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setVisible(true);
      return;
    }

    // Very old browsers without IntersectionObserver: show content rather
    // than leaving it permanently invisible.
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id={id}
      ref={ref}
      className={`py-24 px-6 reveal-section ${
        visible ? "is-revealed" : ""
      } ${className}`}
    >
      <div className="max-w-5xl mx-auto">{children}</div>
    </section>
  );
}
