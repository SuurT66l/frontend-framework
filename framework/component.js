import { appendElement, clearBlock } from "./dom.js";

export function createComponent(host, storage, renderFn){
    function render(){
        clearBlock(host);
        const newContent = renderFn();
        appendElement(host, newContent);
    }

    storage.subscribe(render);
    render();
}
