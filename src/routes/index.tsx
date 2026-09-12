import { createFileRoute } from "@tanstack/solid-router";

export const Route = createFileRoute("/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div class="flex flex-col gap-4 items-start">
      <div>
        Welcome to my web zone!
      </div>

      <details class="mt-10 cursor-pointer">
        <summary>
          Release info
        </summary>
        <div class="italic">
          <div>Last Released: {import.meta.env.VITE_BUILD_TIME}</div>
          <a
            href={`https://github.com/charlestaylor7/grocery-shopping/commit/${import.meta.env.VITE_COMMIT_SHA}}`}
          >
            Git Commit: {import.meta.env.VITE_COMMIT_SHA}
          </a>
        </div>
      </details>
    </div>
  );
}
