import Link from "next/link";
import { buttonClass, type ButtonSize, type ButtonVariant } from "./buttonStyles";

type Props = {
  href: string;
  children: React.ReactNode;
  variant?: Exclude<ButtonVariant, "danger">;
  size?: ButtonSize;
  external?: boolean;
};

/** A link that looks and behaves like a button. */
export function Button({ href, children, variant = "solid", size = "md", external = false }: Props) {
  const className = buttonClass(variant, size);
  if (external) {
    return (
      <a href={href} className={className} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
