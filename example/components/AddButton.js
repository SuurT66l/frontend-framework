import { createElement, getById } from '../../framework/index.js'


export function AddButton(storage) {
    const addButton = createElement('button', 
                                    { class: 'add-btn'}, 
                                    'Add', 
                                    { click: () => {
                                        const current = storage.getState()
                                        const inputElem = getById('newToDo-item');
                                        storage.setState({ todos: [...current.todos, { text: inputElem.value, done: false }] });
                                        inputElem.value = ''; }}
                                    );

    return addButton;
}