import { promisify, readTransaction, writeTransaction } from '@/indexed-db';
import { Store } from '@/migrate';
import For from '@/components/For';

interface Props {
  db: IDBDatabase
  stores: Store[],
}

export async function loader(db: IDBDatabase): Promise<Store[]> {
  const stores =
    await promisify(readTransaction(db, "stores").index("name").getAll())
  return stores;
}

export function Page(props: Props) {
  let input: HTMLInputElement;
  async function createStore() {
    const name = input.value;
    if (!name) return;
    const id = await promisify(
      writeTransaction(props.db, "stores").add({ name })
    );
    input.value = '';
    document.startViewTransition(() =>
      document.querySelector("#store-list")?.appendChild(
        <Store store={{ id, name }} />
      )
    );
  }

  function Store(props: { store: Store }) {
    return <a
      class="btn btn-ghost"
      href={`#/store/${props.store.id}`}
    >
      <h2>
        {props.store.name}
      </h2>
    </a>

  }

  return (
    <div>
      <input
        type="text"
        name="name"
        id="name"
        placeholder="Store Name"
        ref={(el) => void (input = el)}
        onKeyDown={(e) => e.code === "Enter"
          ? createStore()
          : null
        }
      />
      <button
        type="button"
        class="btn btn-primary"
        onClick={createStore}
      >
        + New Store
      </button>
      <div id="store-list" class="flex flex-col items-start">
        <For each={props.stores}>
          {(s) => <Store store={s} />}
        </For>
      </div>
    </div>
  );
}

