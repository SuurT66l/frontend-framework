import { createElement } from '../../framework/index.js'

export function Input(){
    const input = createElement('input', { id: 'newToDo-item' });
    return input;
 }
