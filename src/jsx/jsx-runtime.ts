import type { JSX as Solid } from "@solidjs/web";

declare global {
  namespace JSX {
    export interface IntrinsicElements extends Solid.IntrinsicElements {
    }
  }
}

export function jsx(type, props, ...rest) {
  if (typeof type === 'function') {
    console.log(rest);
    return type(props);
  }
  else if (typeof type === 'string') {
    const el = document.createElement(type, {});

    el.setAttribute("hello", "world");
    return el;

  }
  else {
    console.log(type, typeof type);
  }
  console.log(props, rest);

}

export function jsxs(type, props, ...rest) {
  console.log("jsxs", type, props, rest);
}
