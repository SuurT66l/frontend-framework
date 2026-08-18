# dot-js

A lightweight JavaScript framework for building interactive web applications. No dependencies, no build tools — just plain JavaScript.

## Architecture and Design Principles

### Framework vs library

dot-js is a **framework**, not a library. The difference is who is in control.

With a library, you call it when you need it. With a framework, it calls your code. In dot-js this is visible in `createComponent` — you hand it a render function, and the framework decides when to call it (on load and on every state change). You never call it yourself.

### Module structure

Each concern lives in its own file:

| File | Responsibility |
|---|---|
| `dom.js` | Creating and manipulating DOM elements |
| `store.js` | Managing application state |
| `router.js` | Handling URL changes |
| `component.js` | Reactive rendering tied to state |
| `http.js` | Fetching and sending data |

Everything is re-exported from `index.js` so consumers import from one place.

### State management — pub/sub pattern

`createStorage` implements a publish/subscribe pattern. Components subscribe to the store. When `setState` is called, the store notifies all subscribers. This is how UI stays in sync with data without components knowing about each other.

### Single source of truth

All application state lives in one store created at the top of the app. Components read from it and write to it — they never store data locally. This makes the app predictable: the UI always reflects exactly what is in the store.

### Declarative rendering

Components describe **what** the UI should look like, not **how** to update it. When state changes, `createComponent` clears the container and calls the render function again. The developer never writes update logic — only render logic.

### Event handling

Two patterns are provided intentionally:
- **Inline events** via `createElement` — declare the handler at the same time as the element, similar to how frontend frameworks handle events
- **Delegation** via `addListener` — one listener on a parent element handles events from many children, which is more efficient for dynamic lists

---

## Installation

1. Copy the `framework/` folder into your project
2. Import what you need from `framework/index.js`:

```js
import { createElement, createStorage, createComponent, createRouter } from './framework/index.js'
```

> Make sure your script tag uses `type="module"`:
> ```html
> <script type="module" src="app.js"></script>
> ```

---

## Getting Started

```js
import { createElement, getById, clearBlock, appendElements, createStorage, createComponent, createRouter } from './framework/index.js'

// 1. Create a store with initial state
const storage = createStorage({ items: [] })

// 2. Get the root element
const appDiv = getById('app')

// 3. Define routes
const routes = {
    '/': renderHome,
    '/about': renderAbout
}

// 4. Set up router
const router = createRouter(routes)

// 5. Define route render functions
function renderHome() {
    clearBlock(appDiv)
    appendElements(appDiv, [ MyComponent(storage) ])
}

// 6. Start the router
router.init()
```

---

## API Reference

### DOM

#### `createElement(type, attrs?, children?, events?)`
Creates an HTML element with optional attributes, children, and event listeners.

```js
// Simple element
const div = createElement('div')

// With attributes
const input = createElement('input', { id: 'my-input', type: 'text' })

// With text content
const button = createElement('button', { class: 'btn' }, 'Click me')

// With nested children
const card = createElement('div', { class: 'card' }, [
    createElement('h2', {}, 'Title'),
    createElement('p', {}, 'Description')
])

// With inline event listeners
const button = createElement('button', { class: 'btn' }, 'Click me', {
    click: (e) => console.log('clicked'),
    mouseenter: (e) => console.log('hovered')
})
```

#### `appendElement(parent, child)`
Appends a single child element to a parent.

```js
appendElement(appDiv, myComponent)
```

#### `appendElements(parent, children)`
Appends multiple children at once.

```js
appendElements(appDiv, [header, main, footer])
```

#### `getById(id)`
Returns an element by its ID. Simpler than writing a CSS selector.

```js
const app = getById('app')  // finds <div id="app">
```

#### `getByClass(parent, className)`
Returns all elements with the given class as an array. Pass `null` as parent to search the whole document.

```js
const buttons = getByClass(null, 'my-button')
const firstButton = getByClass(null, 'my-button')[0]
```

#### `getAttribute(elem, attr)`
Returns the value of a single attribute from an element.

```js
const index = getAttribute(button, 'data-index')
```

#### `setAttributes(elem, attrs)`
Sets multiple attributes at once using an object.

```js
setAttributes(input, { type: 'checkbox', id: 'todo-1', checked: true })
```

#### `setStyles(elem, styles)`
Sets multiple CSS styles at once.

```js
setStyles(div, { color: 'red', fontSize: '14px' })
```

#### `removeStyles(elem, styles)`
Removes CSS styles from an element by resetting them to empty string.

```js
removeStyles(div, { color: '', fontSize: '' })
```

#### `setClasses(elem, ...classNames)`
Adds one or more CSS classes.

```js
setClasses(div, 'active', 'highlighted')
```

#### `removeClasses(elem, ...classNames)`
Removes one or more CSS classes.

```js
removeClasses(div, 'active')
```

#### `setText(elem, text)`
Sets the text content of an element safely (no HTML injection).

```js
setText(div, 'Hello world')
```

#### `setHTML(elem, html)`
Sets the inner HTML of an element.

```js
setHTML(div, '<strong>Bold text</strong>')
```

#### `clearBlock(elem)`
Removes all children from an element. Useful for clearing a page container before rendering new content.

```js
clearBlock(appDiv)
```

#### `addListener(host, eventType, eventSource, callback, options?)`
Adds an event listener with support for event delegation.

- `host` — the element to listen on
- `eventType` — e.g. `'click'`, `'input'`
- `eventSource` — CSS selector to filter which child triggered the event. Pass `null` for no filtering.
- `callback` — function to call when event fires
- `options` — `{ preventDefault, stopPropagation }` (both default to `true`)

```js
// Direct listener (no delegation)
addListener(button, 'click', null, (e) => {
    console.log('clicked')
})

// Delegated listener — one listener handles all .delete-btn clicks
addListener(list, 'click', '.delete-btn', (e) => {
    const index = e.target.getAttribute('data-index')
    // handle delete
})
```

---

### State

#### `createStorage(initialState)`
Creates a global state store. State is automatically persisted to `localStorage`.

Returns: `{ getState, setState, subscribe }`

```js
const storage = createStorage({ todos: [] })

// Read state
const todos = storage.getState().todos

// Update state
storage.setState({ todos: [...todos, { text: 'Buy milk', done: false }] })

// Subscribe to changes
storage.subscribe(() => {
    console.log('State changed:', storage.getState())
})
```

---

### Components

#### `createComponent(host, storage, renderFn)`
Creates a reactive component that automatically re-renders when state changes.

- `host` — the container element to render into
- `storage` — the store to watch
- `renderFn` — function that builds and returns a DOM element

```js
function MyList(storage) {
    const container = createElement('div', { id: 'my-list' })

    createComponent(container, storage, () => {
        const wrapper = createElement('div')
        const items = storage.getState().todos

        items.forEach(item => {
            appendElement(wrapper, createElement('p', {}, item.text))
        })

        return wrapper
    })

    return container
}
```

> The `renderFn` must return a **new** DOM element each time — not the container itself.

---

### Routing

#### `createRouter(routes)`
Creates a client-side router using the browser History API.

- `routes` — object mapping paths to render functions

Returns: `{ navigate, init }`

```js
const router = createRouter({
    '/': renderHome,
    '/about': renderAbout,
    '/contact': renderContact
})

// Start the router (renders the current route immediately)
router.init()

// Navigate programmatically
router.navigate('/about')
```

> The app must be served by an HTTP server with SPA fallback (all unknown paths return `index.html`). Run `npm install` then `npm start` to start the included server.

---

## Best Practices

- Create one store at the top of your app and pass it to components that need it
- Use `createComponent` for UI that reacts to state changes
- Use plain functions that return elements for static UI
- Keep components in separate files under a `components/` folder
- The `renderFn` in `createComponent` should always return a fresh element — never modify the host directly

---

## Performance

Two deliberate performance decisions were made in dot-js, each with a measurable effect.

### Decision 1: DocumentFragment for batch DOM insertion

`appendElements` uses a `DocumentFragment` to insert multiple elements in a single DOM operation instead of one by one.

```js
// Without fragment — triggers layout recalculation after each insert
children.forEach(child => parent.appendChild(child))

// With fragment — one insert, one layout recalculation
const fragment = document.createDocumentFragment()
children.forEach(child => fragment.appendChild(child))
parent.appendChild(fragment)
```

**Validated:** inserting 5000 elements one by one took **6ms**. With a DocumentFragment it took **0ms** — at least 6x faster. For a todo list this difference is imperceptible, but for larger lists it scales significantly.

### Decision 2: Event delegation over per-element listeners

In a list of N items, attaching a separate event listener to each item means N listeners created and destroyed on every re-render.

dot-js uses `addListener` with a CSS selector instead — one listener sits on the parent and filters events by target. With 100 todo items, this means **2 listeners total** (delete + checkbox) instead of **200**, regardless of how many items are added, removed, or reordered.

```js
// Without delegation — 100 listeners for 100 items, recreated on every render
todos.forEach(todo => {
    addListener(todoElem, 'click', null, handleDelete)
})

// With delegation — 1 listener handles all 100 items, forever
addListener(wrapper, 'click', '.delete-btn', handleDelete)
```

### Decision 3: Declarative re-render

`createComponent` clears and rebuilds the component on every state change. The developer writes one render function — the same function handles every possible state: empty list, full list, filtered list, reordered list.

**Benefit:** Zero conditional update logic. `setState` is the only operation needed for add, delete, edit, and reorder. This eliminates an entire class of bugs where the UI gets out of sync with the data.

**Tradeoff:** The full component re-renders even if only one item changed. For a todo list this is imperceptible. For very large lists this would need optimization — but that is a deliberate simplicity choice for this framework's scope.

---

## HTTP

dot-js includes a simple HTTP module for fetching and sending data.

```js
import { getRequest, postRequest } from './framework/index.js'

// Fetch data
const todos = await getRequest('https://api.example.com/todos')

// Send data
const result = await postRequest('https://api.example.com/todos', { text: 'Buy milk' })
```

Both functions return a Promise that resolves to parsed JSON.