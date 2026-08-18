import { getAttribute, removeClasses, createElement, appendElement, addListener, setClasses } from '../../framework/index.js'
import { createComponent } from '../../framework/index.js'

export function TodoList(storage, sorting){
    // Todolist with re-render
    const todoList = createElement('div', { id: 'todo-list' });

    createComponent(todoList, storage, () => {
        const wrapper = createElement('div')
        const allTodos = storage.getState().todos
        const todos = sorting === 'completed' ? allTodos.filter(t => t.done)
                    : sorting === 'active'    ? allTodos.filter(t => !t.done)
                    : allTodos

        todos.forEach((todo, originalIndex) => {
            const todoItem = createElement('div', {
                class: 'todo-item-wrapper',
                draggable: 'true',
                'data-index': originalIndex // index in the filtered list
            }, [
                createElement('input', {type: 'checkbox', class: 'todo-check', 'data-index': originalIndex}),
                createElement('span', { class: 'todo-text' }, todo.text),
                createElement('button', { class: 'delete-btn', 'data-index': originalIndex }, 'X'),
            ]);
            
            const checkbox = todoItem.querySelector('.todo-check')
            checkbox.checked = todo.done

            appendElement(wrapper, todoItem);
        });

        // Listen for delete button
                addListener(wrapper, 'click', '.delete-btn', (e) => {
            const index = e.target.getAttribute('data-index');
            const visibleTodos = sorting === 'completed' ? storage.getState().todos.filter(t => t.done)
                                 : sorting === 'active'    ? storage.getState().todos.filter(t => !t.done)
                                 : [...storage.getState().todos];
            const todoToDelete = visibleTodos[index];
            const newTodos = storage.getState().todos.filter(t => t !== todoToDelete);
            storage.setState({ todos: newTodos });
        });

        addListener(wrapper, 'change', '.todo-check', (e) => {
            const index = e.target.getAttribute('data-index');
            const visibleTodos = sorting === 'completed' ? storage.getState().todos.filter(t => t.done)
                                 : sorting === 'active'    ? storage.getState().todos.filter(t => !t.done)
                                 : [...storage.getState().todos];
            const todo = visibleTodos[index];
            const newTodos = storage.getState().todos.map(t =>
                t === todo ? { ...t, done: !t.done } : t
            );
            storage.setState({ todos: newTodos });
        }, { preventDefault: false });


    // drag & drop functionality

    //dragstart - store the dragged item's index
    addListener(wrapper, 'dragstart', '.todo-item-wrapper', (e) => {
        const draggedItem = e.target.closest('.todo-item-wrapper');
        if (!draggedItem) return;
        const index = getAttribute(draggedItem, 'data-index');
        e.dataTransfer.setData('text/plain', index);
        // add class for visual feedback
        setClasses(draggedItem, 'dragging')
        e.dataTransfer.effectAllowed = 'move';
    }, { preventDefault:false, stopPropagation: false });

    //dragend - remove the dragging class
    addListener(wrapper, 'dragend', '.todo-item-wrapper', (e) => {
        const draggedItem = e.target.closest('.todo-item-wrapper');
        if (draggedItem) removeClasses(draggedItem, 'dragging');
    }, { preventDefault: false, stopPropagation: false});

    //dragover - necessary to allow dropping
    addListener(wrapper, 'dragover', '.todo-item-wrapper', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    }, {preventDefault: true, stopPropagation: false});

    //drop - reorder items
    addListener(wrapper, 'drop', '.todo-item-wrapper', (e) => {
        e.preventDefault();
        const dropTarget = e.target.closest('.todo-item-wrapper');
        if (!dropTarget) return;

        const draggedIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
        if (isNaN(draggedIndex)) return;

        const dropIndex = parseInt(dropTarget.getAttribute('data-index'), 10);
        if (isNaN(dropIndex) || draggedIndex === dropIndex) return;

        //reorder the todos array
        const currentTodos = storage.getState().todos;

        const visibleTodos = sorting === 'completed' ? currentTodos.filter(t => t.done)
                            : sorting === 'active'   ? currentTodos.filter(t => !t.done)
                            : [...currentTodos];
        
        // get the actual todo object being dragged and dropped on
        const draggedTodo = visibleTodos[draggedIndex];
        const dropTodo = visibleTodos[dropIndex];

        // find their position in the main todos array
        const globalDraggedIndex = currentTodos.findIndex(t => t === draggedTodo);
        const globalDropIndex = currentTodos.findIndex(t => t === dropTodo);

        if (globalDraggedIndex === -1 || globalDropIndex === -1) return;

        //reorder the full array
        const newTodos = [...currentTodos];
        const [movedItem] = newTodos.splice(globalDraggedIndex, 1);
        newTodos.splice(globalDropIndex, 0, movedItem);

        storage.setState({ todos: newTodos });
    }, {preventDefault: true, stopPropagation: false});

        return wrapper;
    })

    return todoList;
}