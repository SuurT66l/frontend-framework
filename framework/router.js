
/* routes
// holds an object with a route path as key,
// and "what ot render" as a value
// Example:
// {    '/': renderAllTodos,
//      '/active': renderActive,
//      '/completed': renderCompleted
// }
*/

export function createRouter(routes){

    function render(){
        const path = location.pathname || '/'
        // If such path exsits in Routes then it executes function assigned to this path
        if(routes[path]) routes[path]();
    }

    // If we wanna navigate user somewhere
    function navigate(path){
        history.pushState({}, '', path);
        render();
    }

    // On the first run, and if user uses back and forward buttons
    function init(){
        //Listen for browser back/forward buttons
        window.addEventListener('popstate', render);
        render();
    }

    return { navigate, init };
}
