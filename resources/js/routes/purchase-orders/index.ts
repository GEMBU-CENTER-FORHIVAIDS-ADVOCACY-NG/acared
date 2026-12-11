import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../wayfinder'
import bulk from './bulk'
/**
* @see \App\Http\Controllers\PurchaseOrderController::index
* @see app/Http/Controllers/PurchaseOrderController.php:22
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders'
*/
export const index = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/purchase-orders',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PurchaseOrderController::index
* @see app/Http/Controllers/PurchaseOrderController.php:22
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders'
*/
index.url = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { current_team: args }
    }

    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
        }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
        "current_team",
    ])

    const parsedArgs = {
        current_team: args?.current_team ?? '$currentTeam',
    }

    return index.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PurchaseOrderController::index
* @see app/Http/Controllers/PurchaseOrderController.php:22
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders'
*/
index.get = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::index
* @see app/Http/Controllers/PurchaseOrderController.php:22
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders'
*/
index.head = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::index
* @see app/Http/Controllers/PurchaseOrderController.php:22
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders'
*/
const indexForm = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::index
* @see app/Http/Controllers/PurchaseOrderController.php:22
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders'
*/
indexForm.get = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::index
* @see app/Http/Controllers/PurchaseOrderController.php:22
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders'
*/
indexForm.head = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\PurchaseOrderController::create
* @see app/Http/Controllers/PurchaseOrderController.php:79
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/create'
*/
export const create = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(args, options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/purchase-orders/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PurchaseOrderController::create
* @see app/Http/Controllers/PurchaseOrderController.php:79
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/create'
*/
create.url = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { current_team: args }
    }

    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
        }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
        "current_team",
    ])

    const parsedArgs = {
        current_team: args?.current_team ?? '$currentTeam',
    }

    return create.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PurchaseOrderController::create
* @see app/Http/Controllers/PurchaseOrderController.php:79
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/create'
*/
create.get = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::create
* @see app/Http/Controllers/PurchaseOrderController.php:79
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/create'
*/
create.head = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::create
* @see app/Http/Controllers/PurchaseOrderController.php:79
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/create'
*/
const createForm = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::create
* @see app/Http/Controllers/PurchaseOrderController.php:79
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/create'
*/
createForm.get = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::create
* @see app/Http/Controllers/PurchaseOrderController.php:79
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/create'
*/
createForm.head = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: create.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

create.form = createForm

/**
* @see \App\Http\Controllers\PurchaseOrderController::store
* @see app/Http/Controllers/PurchaseOrderController.php:132
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders'
*/
export const store = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/{current_team?}/purchase-orders',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PurchaseOrderController::store
* @see app/Http/Controllers/PurchaseOrderController.php:132
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders'
*/
store.url = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { current_team: args }
    }

    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
        }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
        "current_team",
    ])

    const parsedArgs = {
        current_team: args?.current_team ?? '$currentTeam',
    }

    return store.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PurchaseOrderController::store
* @see app/Http/Controllers/PurchaseOrderController.php:132
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders'
*/
store.post = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::store
* @see app/Http/Controllers/PurchaseOrderController.php:132
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders'
*/
const storeForm = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::store
* @see app/Http/Controllers/PurchaseOrderController.php:132
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders'
*/
storeForm.post = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\PurchaseOrderController::edit
* @see app/Http/Controllers/PurchaseOrderController.php:84
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/edit'
*/
export const edit = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/{current_team?}/purchase-orders/{purchaseOrder}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PurchaseOrderController::edit
* @see app/Http/Controllers/PurchaseOrderController.php:84
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/edit'
*/
edit.url = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            purchaseOrder: args[1],
        }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
        "current_team",
    ])

    const parsedArgs = {
        current_team: args.current_team ?? '$currentTeam',
        purchaseOrder: typeof args.purchaseOrder === 'object'
        ? args.purchaseOrder.id
        : args.purchaseOrder,
    }

    return edit.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{purchaseOrder}', parsedArgs.purchaseOrder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PurchaseOrderController::edit
* @see app/Http/Controllers/PurchaseOrderController.php:84
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/edit'
*/
edit.get = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::edit
* @see app/Http/Controllers/PurchaseOrderController.php:84
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/edit'
*/
edit.head = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::edit
* @see app/Http/Controllers/PurchaseOrderController.php:84
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/edit'
*/
const editForm = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::edit
* @see app/Http/Controllers/PurchaseOrderController.php:84
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/edit'
*/
editForm.get = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::edit
* @see app/Http/Controllers/PurchaseOrderController.php:84
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/edit'
*/
editForm.head = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

edit.form = editForm

/**
* @see \App\Http\Controllers\PurchaseOrderController::approve
* @see app/Http/Controllers/PurchaseOrderController.php:224
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/approve'
*/
export const approve = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: approve.url(args, options),
    method: 'patch',
})

approve.definition = {
    methods: ["patch"],
    url: '/{current_team?}/purchase-orders/{purchaseOrder}/approve',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\PurchaseOrderController::approve
* @see app/Http/Controllers/PurchaseOrderController.php:224
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/approve'
*/
approve.url = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            purchaseOrder: args[1],
        }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
        "current_team",
    ])

    const parsedArgs = {
        current_team: args.current_team ?? '$currentTeam',
        purchaseOrder: typeof args.purchaseOrder === 'object'
        ? args.purchaseOrder.id
        : args.purchaseOrder,
    }

    return approve.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{purchaseOrder}', parsedArgs.purchaseOrder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PurchaseOrderController::approve
* @see app/Http/Controllers/PurchaseOrderController.php:224
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/approve'
*/
approve.patch = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: approve.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::approve
* @see app/Http/Controllers/PurchaseOrderController.php:224
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/approve'
*/
const approveForm = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: approve.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::approve
* @see app/Http/Controllers/PurchaseOrderController.php:224
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/approve'
*/
approveForm.patch = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: approve.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

approve.form = approveForm

/**
* @see \App\Http\Controllers\PurchaseOrderController::postInventory
* @see app/Http/Controllers/PurchaseOrderController.php:233
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/post-inventory'
*/
export const postInventory = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: postInventory.url(args, options),
    method: 'post',
})

postInventory.definition = {
    methods: ["post"],
    url: '/{current_team?}/purchase-orders/{purchaseOrder}/post-inventory',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PurchaseOrderController::postInventory
* @see app/Http/Controllers/PurchaseOrderController.php:233
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/post-inventory'
*/
postInventory.url = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            purchaseOrder: args[1],
        }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
        "current_team",
    ])

    const parsedArgs = {
        current_team: args.current_team ?? '$currentTeam',
        purchaseOrder: typeof args.purchaseOrder === 'object'
        ? args.purchaseOrder.id
        : args.purchaseOrder,
    }

    return postInventory.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{purchaseOrder}', parsedArgs.purchaseOrder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PurchaseOrderController::postInventory
* @see app/Http/Controllers/PurchaseOrderController.php:233
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/post-inventory'
*/
postInventory.post = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: postInventory.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::postInventory
* @see app/Http/Controllers/PurchaseOrderController.php:233
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/post-inventory'
*/
const postInventoryForm = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: postInventory.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::postInventory
* @see app/Http/Controllers/PurchaseOrderController.php:233
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}/post-inventory'
*/
postInventoryForm.post = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: postInventory.url(args, options),
    method: 'post',
})

postInventory.form = postInventoryForm

/**
* @see \App\Http\Controllers\PurchaseOrderController::update
* @see app/Http/Controllers/PurchaseOrderController.php:170
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}'
*/
export const update = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/{current_team?}/purchase-orders/{purchaseOrder}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\PurchaseOrderController::update
* @see app/Http/Controllers/PurchaseOrderController.php:170
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}'
*/
update.url = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            purchaseOrder: args[1],
        }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
        "current_team",
    ])

    const parsedArgs = {
        current_team: args.current_team ?? '$currentTeam',
        purchaseOrder: typeof args.purchaseOrder === 'object'
        ? args.purchaseOrder.id
        : args.purchaseOrder,
    }

    return update.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{purchaseOrder}', parsedArgs.purchaseOrder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PurchaseOrderController::update
* @see app/Http/Controllers/PurchaseOrderController.php:170
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}'
*/
update.patch = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::update
* @see app/Http/Controllers/PurchaseOrderController.php:170
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}'
*/
const updateForm = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::update
* @see app/Http/Controllers/PurchaseOrderController.php:170
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}'
*/
updateForm.patch = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

/**
* @see \App\Http\Controllers\PurchaseOrderController::destroy
* @see app/Http/Controllers/PurchaseOrderController.php:205
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}'
*/
export const destroy = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/{current_team?}/purchase-orders/{purchaseOrder}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\PurchaseOrderController::destroy
* @see app/Http/Controllers/PurchaseOrderController.php:205
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}'
*/
destroy.url = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            purchaseOrder: args[1],
        }
    }

    args = applyUrlDefaults(args)

    validateParameters(args, [
        "current_team",
    ])

    const parsedArgs = {
        current_team: args.current_team ?? '$currentTeam',
        purchaseOrder: typeof args.purchaseOrder === 'object'
        ? args.purchaseOrder.id
        : args.purchaseOrder,
    }

    return destroy.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{purchaseOrder}', parsedArgs.purchaseOrder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PurchaseOrderController::destroy
* @see app/Http/Controllers/PurchaseOrderController.php:205
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}'
*/
destroy.delete = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::destroy
* @see app/Http/Controllers/PurchaseOrderController.php:205
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}'
*/
const destroyForm = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\PurchaseOrderController::destroy
* @see app/Http/Controllers/PurchaseOrderController.php:205
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/purchase-orders/{purchaseOrder}'
*/
destroyForm.delete = (args: { current_team?: string | number, purchaseOrder: number | { id: number } } | [current_team: string | number, purchaseOrder: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const purchaseOrders = {
    index: Object.assign(index, index),
    create: Object.assign(create, create),
    store: Object.assign(store, store),
    edit: Object.assign(edit, edit),
    bulk: Object.assign(bulk, bulk),
    approve: Object.assign(approve, approve),
    postInventory: Object.assign(postInventory, postInventory),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default purchaseOrders