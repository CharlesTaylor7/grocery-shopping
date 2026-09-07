import type { JSX as Solid } from "@solidjs/web";

declare global {
  namespace JSX {
    export interface IntrinsicElements extends Solid.IntrinsicElements {
    }
  }
}

export function jsx(type: any, props: any) {
  console.log(props.children);
  if (typeof type === 'function') {
    return type(props);
  }
  else if (typeof type === 'string') {
    const el = document.createElement(type, {});
    const { ref, children, ...rest } = props;

    for (const [key, val] of Object.entries(rest)) {
      if (typeof val === 'function') {
        el.addEventListener(key.slice(2).toLowerCase() as any, val as any)
      }
      else {
        el.setAttribute(key, val as string);
      }
    }

    if (Array.isArray(children)) {
      for (const child of children) {
        if (child) {
          el.append(child);
        }
      }
    } else if (children) {
      el.append(children);
    }

    if (ref !== undefined) {
      if (typeof ref === 'function') {
        ref(el);
      }
      else {
        throw new Error("only callback refs are supported")
      }
    }

    return el;
  }
}

// export function jsxs(type, props, ...rest) {
//   console.log("jsxs", type, props, rest);
// }
