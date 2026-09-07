import { DragDropManager } from '@dnd-kit/dom';
import { isSortable, Sortable, OptimisticSortingPlugin } from '@dnd-kit/dom/sortable';
import { openIndexedDb, promisify, readTransaction, writeTransaction } from '@/indexed-db';
import { Store, StoreItem } from '@/migrate';
import { ago } from '@/lib/dates';
import { debounce } from '@tanstack/pacer';
import For from '@/components/For';

// in my jsx transform, components run once to template and callbacks are responsible for editing the dom or reloading the page.
// no automatic state rerenders like solid or react.
interface Props {
  db: IDBDatabase
  store: Store,
  items: StoreItem[];
}

export function loader(store: Store, db: IDBDatabase): Promise<StoreItem[]> {
  return promisify(readTransaction(db, "store_items").index("store_id").getAll(store.id))
}

export function Page(props: Props) {
  const getNeeded = () =>
    props.items.filter(item => !item.last_got_at)
      .toSorted((a, b) => a.order - b.order)
    ;

  const getGot = () =>
    props.items.filter(item => item.last_got_at)
      .toSorted((a, b) => a.description.toLowerCase().localeCompare(b.description.toLowerCase()))

  async function deleteStore() {
    console.log("TODO");
    // const storeId = props.store.id;
    // await promisify(writeTransaction(db, "stores").delete(storeId));
    //
    // navigate({ to: "/stores" });

  }


  async function handleCheckbox(e: Event) {
    // const el = e.currentTarget as HTMLInputElement
    // const id = Number(el.dataset.id);
    // const item = untrack(getItemMap)[id];
    // item.last_got_at = item.last_got_at ? null : new Date();
    // await promisify(writeTransaction(db, "store_items").put(item));
    // reload();
  }


  async function handleTextbox(e: Event) {
    // const el = e.currentTarget as HTMLInputElement
    // const id = Number(el.dataset.id);
    // const item = untrack(getItemMap)[id];
    // item.description = el.value;
    // await promisify(writeTransaction(db, "store_items").put(item));
    // reload();
  }

  async function handleKeydown(e: KeyboardEvent) {
    // const el = e.currentTarget as HTMLInputElement
    // const index = Number(el.dataset.index);
    // const needed = untrack(getNeeded);
    //
    // if (e.code === 'Enter') {
    //   if (index === needed.length - 1) {
    //     addNewItem();
    //   }
    //   // next is empty
    //   else if (!needed[index + 1].description) {
    //     // move focus down
    //     focus.set(f => f + 1);
    //   } else {
    //     // insert new between
    //     focus.set(index + 1);
    //     const current = needed[index];
    //     const next = needed[index + 1];
    //     const order = Math.floor((current.order + next.order) / 2);
    //     const newItem = { description: '', order, store_id: props.store.id }
    //
    //     await promisify(writeTransaction(db, "store_items").add(newItem));
    //     reload();
    //   }
    // }
    // else if (e.code === 'Backspace') {
    //   // if val is empty, delete the item
    //   if (!el.value) {
    //     e.preventDefault();
    //     const id = Number(el.dataset.id)
    //     focus.set(f => f - 1);
    //     await promisify(writeTransaction(db, "store_items").delete(id));
    //     reload();
    //   }
    // }
    // else if (e.code === 'ArrowUp') {
    //   // move focus up
    //   focus.set(f => f - 1);
    // }
    //
    // else if (e.code === 'ArrowDown') {
    //   // move focus down
    //   focus.set(f => f + 1);
    // }
  }

  async function addNewItem() {
    const lastOrder = getNeeded().at(-1)?.order ?? 0
    const item = {
      store_id: props.store.id,
      order: lastOrder + 1000,
      description: '',
    } as StoreItem;

    const id = await promisify(writeTransaction(props.db, "store_items").add(item));
    item.id = id as number;
    const parent = document.querySelector("#need-list")!;
    const needed = <Needed index={parent.children.length} item={item} />
    parent.appendChild(needed)
    needed.focus();
  }

  const manager = new DragDropManager();

  // onCleanup(() => manager.destroy());
  manager.monitor.addEventListener('dragend', event => {
    if (!isSortable(event.operation.source)) return

    const { initialIndex: oldIndex, index: newIndex } = event.operation.source;

    const edits: DndEdit[] = [];
    // const needed = untrack(getNeeded);
    // const activeItem = needed[oldIndex];
    // const targetItem = needed.at(newIndex);
    // if (newIndex === 0) {
    //   const order = needed[0].order - 1000;
    //   edits.push({ item: activeItem, order });
    // } else if (newIndex === needed.length - 1) {
    //   const order = needed.at(-1)!.order + 1000;
    //   edits.push({ item: activeItem, order });
    // }
    // else if (newIndex > oldIndex) {
    //   if (!targetItem) {
    //     console.warn("newIndex doesn't exist", { oldIndex, newIndex });
    //     return;
    //   }
    //   const adjacentIndex = newIndex + 1;
    //   const targetOrder = targetItem.order;
    //   const adjacentOrder = needed[adjacentIndex].order;
    //   let order = Math.ceil((targetOrder + adjacentOrder) / 2);
    //   edits.push({ item: activeItem, order });
    //
    //   if (order === adjacentOrder) {
    //     for (let i = adjacentIndex; i < needed.length; i++) {
    //       if (needed[i].order - order < 1000) {
    //         order += 1000;
    //         edits.push({ item: needed[i], order });
    //       } else break;
    //     }
    //   }
    // }
    // else if (newIndex < oldIndex) {
    //   if (!targetItem) {
    //     console.warn("newIndex doesn't exist", { oldIndex, newIndex });
    //     return;
    //   }
    //   const adjacentIndex = newIndex - 1;
    //   const targetOrder = targetItem.order;
    //   const adjacentOrder = needed[adjacentIndex].order;
    //   let order = Math.floor((targetOrder + adjacentOrder) / 2);
    //   edits.push({ item: activeItem, order });
    //
    //   if (order === adjacentOrder) {
    //     for (let i = adjacentIndex; i >= 0; i--) {
    //       if (order - needed[i].order < 1000) {
    //         order -= 1000;
    //         edits.push({ item: needed[i], order });
    //       } else break;
    //     }
    //   }
    // }
    //
    // batchDndEdit(db, edits)
    //   .catch(e => {
    //     console.error(e);
    //   }).finally(() => {
    //     reload();
    //   });
  })

  function registerDndRef(element: HTMLElement) {
    // onSettled(() => {
    //   const index = Number(element.dataset.index);
    //   const item = untrack(getNeeded)[index]
    //   const sortable = new Sortable({
    //     id: item.id,
    //     index,
    //     element,
    //     plugins: [OptimisticSortingPlugin],
    //     handle: element.querySelector('[data-role="grip"]')!,
    //   }, manager);
    // });
  }

  function Needed(props: { index: number, item: StoreItem }) {
    return (<div
      ref={registerDndRef}
      data-index={props.index}
      class="flex flex-row m-2">
      <input
        data-id={props.item.id}
        tabindex={-1}
        type="checkbox"
        class="checkbox p-2"
        checked={!!props.item.last_got_at}
        onChange={handleCheckbox}
      />
      <input
        data-id={props.item.id}
        data-index={props.index}
        type="text"
        class="w-80 mx-2 outline-hidden"
        value={props.item.description}
        onKeyDown={handleKeydown}
        onChange={handleTextbox}
      />
      <div
        data-role="grip"
        class="px-4 cursor-grab"
        style={{
          "touch-action": "none",
        }}
      >
        <img src={`${import.meta.env.BASE_URL}grip-bars.svg`} />
      </div>
    </div>
    )
  }

  function Got(props: { item: StoreItem }) {
    <div class="flex flex-row m-2">
      <input
        data-id={props.item.id}
        tabindex={-1}
        type="checkbox"
        class="checkbox p-2 "
        checked={!!props.item.last_got_at}
        onChange={handleCheckbox}
      />
      <input
        data-id={props.item.id}
        type="text"
        class="mx-2 flex-1 outline-hidden overflow-x-hidden"
        value={props.item.description}
        readonly
      />
      <div class="italic text-nowrap">
        {ago(props.item.last_got_at)}
      </div>
    </div>
  }

  return (
    <div>
      <header class="relative flex items-center justify-center w-full">
        <h2 class="text-center underline" >
          {props.store.name}
        </h2>

        <details class="dropdown dropdown-end absolute right-0">
          <summary class="btn m-1">
            <img src={`${import.meta.env.BASE_URL}wrench.svg`} alt="settings" />
          </summary>
          <ul class="menu dropdown-content bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm">
            <li>
              <button
                class="btn btn-error"
                onClick={deleteStore}
              >
                Delete
              </button>
            </li>
          </ul>
        </details>
      </header>
      <h3 class="my-3 text-xl">Need</h3>

      <div id="need-list">
        <For each={getNeeded()}>
          {(item, index) => <Needed item={item} index={index} />}
        </For>
      </div>
      <button
        type="button"
        class="btn btn-ghost w-100"
        onClick={addNewItem}
      >
        +
      </button>
      {getGot().length ? <h3 class="my-3 text-xl">Got</h3> : null}
      <div id="got-list">
        <For each={getGot()}>
          {(item) => <Got item={item} />}
        </For>
      </div>
    </div>
  )
}

function focus(index) {
  const el = document.querySelector(`[data-index="${index}"][type="text"`) as HTMLElement;

  if (el) {
    el.focus();
  }
}

interface DndEdit {
  item: StoreItem,
  order: number
}

function batchDndEdit(db: IDBDatabase, edits: DndEdit[]): Promise<void> {
  // batch edits
  const tx = db.transaction("store_items", "readwrite");
  const table = tx.objectStore("store_items");
  for (const edit of edits) {
    table.put({
      ...edit.item,
      order: edit.order
    });
  }
  return new Promise((resolve, reject) => {
    tx.onerror = () => {
      reject(tx.error);
    }
    tx.oncomplete = () => {
      resolve();
    }
  });
}
