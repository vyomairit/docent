import type { ComponentProps } from "react";

interface Props extends ComponentProps<"button"> {
  /** Secondary buttons are for navy surfaces. */
  variant?: "primary" | "secondary";
}

const styles = {
  primary: "border-navy bg-lime text-navy enabled:hover:bg-cream in-[.on-navy]:border-lime",
  secondary: "border-cream-muted text-cream enabled:hover:bg-navy-light",
};

const disabledStyles =
  "disabled:border-line disabled:bg-transparent disabled:text-navy-muted " +
  "in-[.on-navy]:disabled:border-navy-light in-[.on-navy]:disabled:text-cream-muted";

export function Button({ variant = "primary", type = "button", className = "", ...props }: Props) {
  return (
    <button
      type={type}
      className={`min-h-11 rounded-md border-2 px-5 font-semibold ${styles[variant]} ${disabledStyles} ${className}`}
      {...props}
    />
  );
}
