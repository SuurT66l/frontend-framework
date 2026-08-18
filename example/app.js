import { setStyles, getRequest, createStorage, getById, appendElement, appendElements, clearBlock, createElement, postRequest, addListener, setHTML, getByClass } from '../framework/index.js'
import { AddButton } from './components/AddButton.js';
import { Input } from './components/Input.js';
import { TodoList } from './components/ToDoList.js';
import { Navigation } from './components/Navigation.js';
import { createRouter } from '../framework/index.js';

// Gives access to methods like getState, setState and subscribe
const storage = createStorage({ todos: [] });

/*Setting up web-page */
const appDiv = getById("app");

/* Router setting-up */
const routes = {'/': renderApp, 
                '/active': renderApp, 
                '/completed': renderApp }
                
const router = createRouter(routes);
router.init();

// Test HTTP getRequest
// Loads mock data from remote server only if there is no todo items in the storage list.
if(storage.getState().todos.length === 0) {
    getRequest('https://jsonplaceholder.typicode.com/todos?_limit=5')
        .then(data => {
            const todos = data.map(item => ({ text: item.title, done: item.completed }))
            storage.setState({ todos: [...storage.getState().todos, ...todos] })
        })
        .catch(err => console.error('Failed to load initial todos:', err));
}

function renderApp() {
    const host = getById('app');
    clearBlock(host);

    // sorting from URL
    const path = location.pathname;
    let sorting = 'all';
    if (path === '/active') sorting = 'active';
    else if (path === '/completed') sorting = 'completed';

    // UI
    const input = Input();
    const addBtn = AddButton(storage);
    const nav = Navigation(router, sorting); //sorting is used for button-highliting
    const list = TodoList(storage, sorting);

    const title = createElement('p', {class: 'title'});
    setHTML(title, "<b>Todo App</b>");
    setStyles(title, { fontSize: '22px' , marginTop: '0px', marginBottom: '10px', textAlign: 'center' });
    appendElement(host, title);

    const header = createElement('div', { class: 'header' }, [input, addBtn]);
    const main = createElement('div', { class: 'main', }, [header, nav, list]);
    appendElement(host, main);

    // sync to server button placeholder (just to use postRequest for test requirements)
    const syncBtn = createElement('button', { class: 'sync-btn' }, 'Sync to server');
    addListener(syncBtn, 'click', null, syncToServer, { preventDefault: false, stopPropagation: false});
    appendElement(host, syncBtn);
}

async function syncToServer() { //placeholder function to use postRequest
    try {
        const todos = storage.getState().todos;
        const response = await postRequest('https://jsonplaceholder.typicode.com/posts', {
            title: 'Current TODO snapshot',
            body: JSON.stringify(todos),
            userId: 1
        });
        console.log('Synced to server (fake):', response)
        alert('Todos saved to server (check console)');
    } catch (err) {
        console.error('Sync failed', err);
    }
}

