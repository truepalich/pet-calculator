/** Decorative paw mark shown next to the app title; colour follows `currentColor`. */
export function PawIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse
        cx="4.8"
        cy="10.2"
        rx="2.1"
        ry="2.6"
        transform="rotate(-20 4.8 10.2)"
      />
      <ellipse
        cx="9.2"
        cy="5.6"
        rx="2.2"
        ry="2.8"
        transform="rotate(-8 9.2 5.6)"
      />
      <ellipse
        cx="14.8"
        cy="5.6"
        rx="2.2"
        ry="2.8"
        transform="rotate(8 14.8 5.6)"
      />
      <ellipse
        cx="19.2"
        cy="10.2"
        rx="2.1"
        ry="2.6"
        transform="rotate(20 19.2 10.2)"
      />
      <path d="M12 11.5c-2.6 0-4.4 2.5-5.6 4.6-1.1 1.9-.6 4.4 1.7 4.9 1.4.3 2.6-.5 3.9-.5s2.5.8 3.9.5c2.3-.5 2.8-3 1.7-4.9-1.2-2.1-3-4.6-5.6-4.6z" />
    </svg>
  );
}
