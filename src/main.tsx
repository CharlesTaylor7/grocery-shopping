import Example from "@/components/Example";
import "@/styles.css";

// hook into all anchor tags and change url with full page reload.
window.addEventListener('click', event => {
  console.log(location.hash);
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


// fixme: implement a mini router for my app


document.querySelector("#root")?.appendChild(
  <Example a={'a'} />
);
