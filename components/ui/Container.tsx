import type { ReactNode } from "react";

type ContainerProps = {
  className?: string;
  children: ReactNode;
};

/**
 * The content box of DS §5.2: 20 px outer margins below 768 px, 40 px from
 * 768 px, 96 px from 1024 px, and 1200 px wide at most, centred.
 * `box-content` puts the margins outside `max-w-content`, so the content
 * itself is capped at 1200 px (reached at 1392 px) and centred from there.
 */
export function Container({ className, children }: ContainerProps) {
  return (
    <div
      className={[
        "mx-auto box-content max-w-content px-5 md:px-10 lg:px-24",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}
