import { Workspace } from "@/components/features/Workspace";

export default function Home() {
  return (
    <div className="shell">
      <header className="topbar">
        <h1>Finance Desk</h1>
        <p>Upload transactions, ask a question, get a reviewed decision memo.</p>
      </header>
      <Workspace />
    </div>
  );
}
