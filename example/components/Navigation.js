import { createElement, getByClass, setStyles } from "../../framework/index.js";

export function Navigation(router, sorting) {
    const navMenu = createElement('div', {}, [
        createElement(  'button', 
                        { class: 'all-list-btn'}, 
                        'All', 
                        {click: () => router.navigate('/')}),

        createElement(  'button', 
                        { class: 'active-list-btn' }, 
                        'Active', 
                        {click: () => router.navigate('/active')}),

        createElement(  'button', 
                        { class: 'completed-list-btn' },
                        'Completed', 
                        {click: () => router.navigate('/completed')})
                    ]);
    
    // For highliting
    if(sorting === 'all'){
        setStyles(getByClass(navMenu, 'all-list-btn')[0], { backgroundColor: 'orange'});
    } else if(sorting === 'active') {
        setStyles(getByClass(navMenu, 'active-list-btn')[0], { backgroundColor: 'orange' });
    } else if(sorting === 'completed'){
        setStyles(getByClass(navMenu, 'completed-list-btn')[0], { backgroundColor: 'orange' });
    }

    return navMenu;
}