import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\BillingController::index
* @see app/Http/Controllers/Api/V1/BillingController.php:26
* @route '/api/v1/billings'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/v1/billings',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\BillingController::index
* @see app/Http/Controllers/Api/V1/BillingController.php:26
* @route '/api/v1/billings'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\BillingController::index
* @see app/Http/Controllers/Api/V1/BillingController.php:26
* @route '/api/v1/billings'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::index
* @see app/Http/Controllers/Api/V1/BillingController.php:26
* @route '/api/v1/billings'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::index
* @see app/Http/Controllers/Api/V1/BillingController.php:26
* @route '/api/v1/billings'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::index
* @see app/Http/Controllers/Api/V1/BillingController.php:26
* @route '/api/v1/billings'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::index
* @see app/Http/Controllers/Api/V1/BillingController.php:26
* @route '/api/v1/billings'
*/
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\Api\V1\BillingController::history
* @see app/Http/Controllers/Api/V1/BillingController.php:56
* @route '/api/v1/billings/history'
*/
export const history = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: history.url(options),
    method: 'get',
})

history.definition = {
    methods: ["get","head"],
    url: '/api/v1/billings/history',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\BillingController::history
* @see app/Http/Controllers/Api/V1/BillingController.php:56
* @route '/api/v1/billings/history'
*/
history.url = (options?: RouteQueryOptions) => {
    return history.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\BillingController::history
* @see app/Http/Controllers/Api/V1/BillingController.php:56
* @route '/api/v1/billings/history'
*/
history.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: history.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::history
* @see app/Http/Controllers/Api/V1/BillingController.php:56
* @route '/api/v1/billings/history'
*/
history.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: history.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::history
* @see app/Http/Controllers/Api/V1/BillingController.php:56
* @route '/api/v1/billings/history'
*/
const historyForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: history.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::history
* @see app/Http/Controllers/Api/V1/BillingController.php:56
* @route '/api/v1/billings/history'
*/
historyForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: history.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::history
* @see app/Http/Controllers/Api/V1/BillingController.php:56
* @route '/api/v1/billings/history'
*/
historyForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: history.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

history.form = historyForm

/**
* @see \App\Http\Controllers\Api\V1\BillingController::options
* @see app/Http/Controllers/Api/V1/BillingController.php:78
* @route '/api/v1/billings/options'
*/
export const options = (routeOptions?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: options.url(routeOptions),
    method: 'get',
})

options.definition = {
    methods: ["get","head"],
    url: '/api/v1/billings/options',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\BillingController::options
* @see app/Http/Controllers/Api/V1/BillingController.php:78
* @route '/api/v1/billings/options'
*/
options.url = (routeOptions?: RouteQueryOptions) => {
    return options.definition.url
    + queryParams(routeOptions)
}

/**
* @see \App\Http\Controllers\Api\V1\BillingController::options
* @see app/Http/Controllers/Api/V1/BillingController.php:78
* @route '/api/v1/billings/options'
*/
options.get = (routeOptions?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: options.url(routeOptions),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::options
* @see app/Http/Controllers/Api/V1/BillingController.php:78
* @route '/api/v1/billings/options'
*/
options.head = (routeOptions?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: options.url(routeOptions),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::options
* @see app/Http/Controllers/Api/V1/BillingController.php:78
* @route '/api/v1/billings/options'
*/
const optionsForm = (routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: options.url(

    routeOptions
   ),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::options
* @see app/Http/Controllers/Api/V1/BillingController.php:78
* @route '/api/v1/billings/options'
*/
optionsForm.get = (routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: options.url(

    routeOptions
   ),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::options
* @see app/Http/Controllers/Api/V1/BillingController.php:78
* @route '/api/v1/billings/options'
*/
optionsForm.head = (routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: options.url({
        [routeOptions?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(routeOptions?.query ?? routeOptions?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

options.form = optionsForm

/**
* @see \App\Http\Controllers\Api\V1\BillingController::store
* @see app/Http/Controllers/Api/V1/BillingController.php:99
* @route '/api/v1/billings'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/v1/billings',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\BillingController::store
* @see app/Http/Controllers/Api/V1/BillingController.php:99
* @route '/api/v1/billings'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\BillingController::store
* @see app/Http/Controllers/Api/V1/BillingController.php:99
* @route '/api/v1/billings'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::store
* @see app/Http/Controllers/Api/V1/BillingController.php:99
* @route '/api/v1/billings'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::store
* @see app/Http/Controllers/Api/V1/BillingController.php:99
* @route '/api/v1/billings'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Api\V1\BillingController::show
* @see app/Http/Controllers/Api/V1/BillingController.php:49
* @route '/api/v1/billings/{billing}'
*/
export const show = (args: { billing: number | { id: number } } | [billing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/v1/billings/{billing}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\BillingController::show
* @see app/Http/Controllers/Api/V1/BillingController.php:49
* @route '/api/v1/billings/{billing}'
*/
show.url = (args: { billing: number | { id: number } } | [billing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { billing: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { billing: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            billing: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        billing: typeof args.billing === 'object'
        ? args.billing.id
        : args.billing,
    }

    return show.definition.url
            .replace('{billing}', parsedArgs.billing.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\BillingController::show
* @see app/Http/Controllers/Api/V1/BillingController.php:49
* @route '/api/v1/billings/{billing}'
*/
show.get = (args: { billing: number | { id: number } } | [billing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::show
* @see app/Http/Controllers/Api/V1/BillingController.php:49
* @route '/api/v1/billings/{billing}'
*/
show.head = (args: { billing: number | { id: number } } | [billing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::show
* @see app/Http/Controllers/Api/V1/BillingController.php:49
* @route '/api/v1/billings/{billing}'
*/
const showForm = (args: { billing: number | { id: number } } | [billing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::show
* @see app/Http/Controllers/Api/V1/BillingController.php:49
* @route '/api/v1/billings/{billing}'
*/
showForm.get = (args: { billing: number | { id: number } } | [billing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::show
* @see app/Http/Controllers/Api/V1/BillingController.php:49
* @route '/api/v1/billings/{billing}'
*/
showForm.head = (args: { billing: number | { id: number } } | [billing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

/**
* @see \App\Http\Controllers\Api\V1\BillingController::pay
* @see app/Http/Controllers/Api/V1/BillingController.php:143
* @route '/api/v1/billings/pay'
*/
export const pay = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: pay.url(options),
    method: 'post',
})

pay.definition = {
    methods: ["post"],
    url: '/api/v1/billings/pay',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\BillingController::pay
* @see app/Http/Controllers/Api/V1/BillingController.php:143
* @route '/api/v1/billings/pay'
*/
pay.url = (options?: RouteQueryOptions) => {
    return pay.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\BillingController::pay
* @see app/Http/Controllers/Api/V1/BillingController.php:143
* @route '/api/v1/billings/pay'
*/
pay.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: pay.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::pay
* @see app/Http/Controllers/Api/V1/BillingController.php:143
* @route '/api/v1/billings/pay'
*/
const payForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: pay.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\BillingController::pay
* @see app/Http/Controllers/Api/V1/BillingController.php:143
* @route '/api/v1/billings/pay'
*/
payForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: pay.url(options),
    method: 'post',
})

pay.form = payForm

const billings = {
    index: Object.assign(index, index),
    history: Object.assign(history, history),
    options: Object.assign(options, options),
    store: Object.assign(store, store),
    show: Object.assign(show, show),
    pay: Object.assign(pay, pay),
}

export default billings