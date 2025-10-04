export type NavItem = {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  disabled?: boolean;
};

export type NavItemGroup = {
  title: string;
  items: NavItem[];
};
