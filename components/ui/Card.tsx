import { cn } from "@/lib/cn";

type Props = {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
};

export function Card({ title, description, action, className, children }: Props) {
  return (
    <section className={cn("ui-card", className)}>
      {(title || action) && (
        <header className="ui-card__head">
          <div>
            {title && <h2 className="ui-card__title">{title}</h2>}
            {description && <p className="ui-card__desc">{description}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
