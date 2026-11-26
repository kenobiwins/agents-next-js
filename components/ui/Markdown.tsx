import ReactMarkdown from "react-markdown";

// react-markdown does not render raw HTML, so model output is safe to display.
export function Markdown({ children }: { children: string }) {
  return (
    <div className="ui-prose">
      <ReactMarkdown>{children}</ReactMarkdown>
    </div>
  );
}
