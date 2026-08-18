export function createStorage(defaultValue) {

    // Holds list of Todos
    let value;

    // Array of subscribers, who need to be updated in case of State change. 
    // If somebody adds new todo item or removes it
    const subscribers = [];

    function getState(){
        return value;
    }

    function setState(newValue){
        value = newValue;
        localStorage.setItem('state', JSON.stringify(value));
        subscribers.forEach(func => func());
    }

    function subscribe(caller){
        subscribers.push(caller);
    }

    const saved = localStorage.getItem('state');
    value = saved ? JSON.parse(saved) : defaultValue;

    return { getState, setState, subscribe };
}

