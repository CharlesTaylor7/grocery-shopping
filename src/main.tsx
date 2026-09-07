import Example from "@/components/Example";
import "@/styles.css";
import StorePage from '@/routes/store/$storeId.tsx'
import { openIndexedDb } from "./indexed-db";

// hook into all anchor tags and change url with full page reload.
window.addEventListener('click', event => {
  const html = event.target as HTMLElement;
  if (html.nodeName === 'a') {
    event.preventDefault();
    const target = html.getAttribute('href');
    history.pushState(null, '', `${import.meta.env.BASE_URL}${target}`);
  }
});

// listen for hash changes into all anchor tags and change url with full page reload.
window.addEventListener('hashchange', event => {
  event.preventDefault();
  console.log(event);
});

const db = await openIndexedDb();
// fixme: implement a mini router for my app
const page = <StorePage db={db} items={[]} store={{ name: 'aldi', id: 2 }} />

document.querySelector("#root")?.appendChild(
  page
);
