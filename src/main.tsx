import "@/styles.css";
import * as StoreItemsPage from '@/routes/store/$storeId.tsx'
import * as StoreListPage from "@/routes/stores.tsx"
import { openIndexedDb } from "./indexed-db";
import { Store } from "./migrate";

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
  renderRoute(new URL(event.newURL).hash);
});


const db = await openIndexedDb();
const root = document.querySelector("#root")!;
renderRoute(window.location.hash);

async function renderRoute(hash: string) {
  const parts = hash.split("/")
  if (parts[1] == "store") {
    renderStoreItems({ name: "", id: Number(parts[2]) });
  } else if (parts[1] === "stores") {
    renderStoreList();
  }
}

async function renderStoreList() {
  const stores = await StoreListPage.loader(db);
  document.startViewTransition(() =>
    root.replaceChildren(
      <StoreListPage.Page db={db} stores={stores} />
    )
  );
}

async function renderStoreItems(store: Store) {
  const items = await StoreItemsPage.loader(store, db);
  document.startViewTransition(() =>
    root.replaceChildren(
      <StoreItemsPage.Page db={db} store={store} items={items} />

    )
  )
}
