interface Props<T> {
  children: (item: T, index: number) => HTMLElement;
  each: Array<T>
}

export default function For<T = unknown>(props: Props<T>) {
  return <slot>
    {props.each.map(props.children)}
  </slot>
}
