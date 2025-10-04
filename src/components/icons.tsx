import type { LucideProps } from "lucide-react";

export const Icons = {
  logo: (props: LucideProps) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
      <path d="M12 12c-3 0-5 2.5-5 5 0 1.5.5 2.8 1.5 3.5" />
      <path d="M12 12c3 0 5 2.5 5 5 0 1.5-.5 2.8-1.5 3.5" />
      <path d="M12 2c-3 0-5 2.5-5 5 0 .8.2 1.6.6 2.3.4.8.9 1.5 1.4 2.2" />
      <path d="M12 2c3 0 5 2.5 5 5 0 .8-.2 1.6-.6 2.3-.4.8-.9 1.5-1.4 2.2" />
    </svg>
  ),
};
