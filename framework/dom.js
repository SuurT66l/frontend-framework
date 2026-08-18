/* Basic DOM */

export function createElement(type, attrs, childrenOrContent, events){
    const elem = document.createElement(type);

    // Sets necesarry atributes to the elements
    if(attrs){
        Object.entries(attrs).forEach(([name, value]) => {
            elem.setAttribute(name, value);
        });
    }

    // If Child is a string we just insert value into element
    if(childrenOrContent){
        if(typeof childrenOrContent === 'string'){
            elem.textContent = childrenOrContent;
        }

        // Attaches childes to the parent 
        if(Array.isArray(childrenOrContent)){
            childrenOrContent.forEach(item => {
                elem.appendChild(item);
            });
        }
    }

    if(events) {
        Object.entries(events).forEach(([eventType, callback]) => {
            elem.addEventListener(eventType, callback)
        })
    }

    return elem;
}

// In case of multiple elements place them inside an array [elem1, elem2, elem3]
export function appendElement(parent, child){
    (parent ? parent : document).appendChild(child);
}

// In case of multiple elements place them inside an array [elem1, elem2, elem3]
export function appendElements(parent, child){
    const fragment = document.createDocumentFragment();
    child.forEach(item => fragment.appendChild(item));
    (parent ? parent : document).appendChild(fragment);
}

export function getById(id){
    return document.getElementById(id);
}

export function getByClass(host, className){
    return Array.from((host ? host : document).getElementsByClassName(className));
}

export function getAttribute(host, attr){
    return (host ? host : document).getAttribute(attr);
}
/* To set attributes or styles use an Object.
// setAttributes(checkbox, { type: 'checkbox', 
//                           id: 'todo-1', 
//                           checked: true })
*/
export function setAttributes(elem, attrs){
    Object.entries(attrs).forEach(([name, value]) => {
        elem.setAttribute(name, value);
    });
}

export function setStyles(elem, styles){
    Object.entries(styles).forEach(([name, value]) => {
        elem.style[name] = value;
    });
}

export function removeStyles(elem, styles){
    Object.entries(styles).forEach(([name]) => {
        elem.style[name] = "";
    });
}

export function setClasses(elem, ...className){
    elem.classList.add(...className);
}

export function removeClasses(elem, ...className){
    elem.classList.remove(...className);
}

export function setText(elem, text){
    elem.textContent = text;
}

export function setHTML(elem, html){
    elem.innerHTML = html;
}

export function clearBlock(elem){
    elem.innerHTML = '';
}

/* Event Handling */
// eventSource is needed if we have assigned a listener to a bigger (parent) object than our target element.
export function addListener(host, eventType, eventSource, callback, options = {preventDefault: true, stopPropagation: true}){
    (host ? host : document).addEventListener(eventType, (e) => {
        // If no eventSourse —  run in any case; If eventSourse is set — only run if the clicked element matches it
        if(!eventSource || e.target.matches(eventSource)){
            if(options.preventDefault) {
                e.preventDefault();
            }
            if(options.stopPropagation) {
                e.stopPropagation()
            }

            callback(e);
        }
    })
}