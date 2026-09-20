import { createFileRoute } from "@tanstack/solid-router";

export const Route = createFileRoute("/")({
  component: RouteComponent,
});

function RouteComponent() {
  const debounce = () => !!localStorage.getItem("debounce")
  return (
    <div class="flex flex-col gap-4 items-start">
      <div>
        Welcome to my web zone!
      </div>
      <div>Last Released: {import.meta.env.VITE_BUILD_TIME}</div>


      <h2>Settings</h2>
      <label>
        <input
          type="checkbox"
          name="debounce"
          class="checkbox mr-2"
          checked={debounce()}
          onChange={() =>
            debounce()
              ? localStorage.removeItem("debounce")
              : localStorage.setItem("debounce", "true")
          }
        />
        Debounce?</label>

    </div>
  );
}
