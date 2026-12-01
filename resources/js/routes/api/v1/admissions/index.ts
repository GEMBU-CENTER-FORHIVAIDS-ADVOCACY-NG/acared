import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../wayfinder'
import records from './records'
/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::search
* @see app/Http/Controllers/Api/V1/AdmissionController.php:68
* @route '/api/v1/admissions/search'
*/
export const search = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

search.definition = {
    methods: ["get","head"],
    url: '/api/v1/admissions/search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::search
* @see app/Http/Controllers/Api/V1/AdmissionController.php:68
* @route '/api/v1/admissions/search'
*/
search.url = (options?: RouteQueryOptions) => {
    return search.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::search
* @see app/Http/Controllers/Api/V1/AdmissionController.php:68
* @route '/api/v1/admissions/search'
*/
search.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::search
* @see app/Http/Controllers/Api/V1/AdmissionController.php:68
* @route '/api/v1/admissions/search'
*/
search.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: search.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::history
* @see app/Http/Controllers/Api/V1/AdmissionController.php:48
* @route '/api/v1/admissions/history'
*/
export const history = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: history.url(options),
    method: 'get',
})

history.definition = {
    methods: ["get","head"],
    url: '/api/v1/admissions/history',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::history
* @see app/Http/Controllers/Api/V1/AdmissionController.php:48
* @route '/api/v1/admissions/history'
*/
history.url = (options?: RouteQueryOptions) => {
    return history.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::history
* @see app/Http/Controllers/Api/V1/AdmissionController.php:48
* @route '/api/v1/admissions/history'
*/
history.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: history.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::history
* @see app/Http/Controllers/Api/V1/AdmissionController.php:48
* @route '/api/v1/admissions/history'
*/
history.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: history.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::dashboardCounts
* @see app/Http/Controllers/Api/V1/AdmissionController.php:97
* @route '/api/v1/admissions/dashboard-counts'
*/
export const dashboardCounts = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: dashboardCounts.url(options),
    method: 'get',
})

dashboardCounts.definition = {
    methods: ["get","head"],
    url: '/api/v1/admissions/dashboard-counts',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::dashboardCounts
* @see app/Http/Controllers/Api/V1/AdmissionController.php:97
* @route '/api/v1/admissions/dashboard-counts'
*/
dashboardCounts.url = (options?: RouteQueryOptions) => {
    return dashboardCounts.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::dashboardCounts
* @see app/Http/Controllers/Api/V1/AdmissionController.php:97
* @route '/api/v1/admissions/dashboard-counts'
*/
dashboardCounts.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: dashboardCounts.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::dashboardCounts
* @see app/Http/Controllers/Api/V1/AdmissionController.php:97
* @route '/api/v1/admissions/dashboard-counts'
*/
dashboardCounts.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: dashboardCounts.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::index
* @see app/Http/Controllers/Api/V1/AdmissionController.php:20
* @route '/api/v1/admissions'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/v1/admissions',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::index
* @see app/Http/Controllers/Api/V1/AdmissionController.php:20
* @route '/api/v1/admissions'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::index
* @see app/Http/Controllers/Api/V1/AdmissionController.php:20
* @route '/api/v1/admissions'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::index
* @see app/Http/Controllers/Api/V1/AdmissionController.php:20
* @route '/api/v1/admissions'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::store
* @see app/Http/Controllers/Api/V1/AdmissionController.php:109
* @route '/api/v1/admissions'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/v1/admissions',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::store
* @see app/Http/Controllers/Api/V1/AdmissionController.php:109
* @route '/api/v1/admissions'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::store
* @see app/Http/Controllers/Api/V1/AdmissionController.php:109
* @route '/api/v1/admissions'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::show
* @see app/Http/Controllers/Api/V1/AdmissionController.php:143
* @route '/api/v1/admissions/{admission}'
*/
export const show = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/v1/admissions/{admission}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::show
* @see app/Http/Controllers/Api/V1/AdmissionController.php:143
* @route '/api/v1/admissions/{admission}'
*/
show.url = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { admission: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { admission: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            admission: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        admission: typeof args.admission === 'object'
        ? args.admission.id
        : args.admission,
    }

    return show.definition.url
            .replace('{admission}', parsedArgs.admission.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::show
* @see app/Http/Controllers/Api/V1/AdmissionController.php:143
* @route '/api/v1/admissions/{admission}'
*/
show.get = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::show
* @see app/Http/Controllers/Api/V1/AdmissionController.php:143
* @route '/api/v1/admissions/{admission}'
*/
show.head = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::discharge
* @see app/Http/Controllers/Api/V1/AdmissionController.php:184
* @route '/api/v1/admissions/{admission}/discharge'
*/
export const discharge = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: discharge.url(args, options),
    method: 'post',
})

discharge.definition = {
    methods: ["post"],
    url: '/api/v1/admissions/{admission}/discharge',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::discharge
* @see app/Http/Controllers/Api/V1/AdmissionController.php:184
* @route '/api/v1/admissions/{admission}/discharge'
*/
discharge.url = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { admission: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { admission: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            admission: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        admission: typeof args.admission === 'object'
        ? args.admission.id
        : args.admission,
    }

    return discharge.definition.url
            .replace('{admission}', parsedArgs.admission.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::discharge
* @see app/Http/Controllers/Api/V1/AdmissionController.php:184
* @route '/api/v1/admissions/{admission}/discharge'
*/
discharge.post = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: discharge.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::cancel
* @see app/Http/Controllers/Api/V1/AdmissionController.php:204
* @route '/api/v1/admissions/{admission}/cancel'
*/
export const cancel = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
})

cancel.definition = {
    methods: ["post"],
    url: '/api/v1/admissions/{admission}/cancel',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::cancel
* @see app/Http/Controllers/Api/V1/AdmissionController.php:204
* @route '/api/v1/admissions/{admission}/cancel'
*/
cancel.url = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { admission: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { admission: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            admission: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        admission: typeof args.admission === 'object'
        ? args.admission.id
        : args.admission,
    }

    return cancel.definition.url
            .replace('{admission}', parsedArgs.admission.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::cancel
* @see app/Http/Controllers/Api/V1/AdmissionController.php:204
* @route '/api/v1/admissions/{admission}/cancel'
*/
cancel.post = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::transfer
* @see app/Http/Controllers/Api/V1/AdmissionController.php:215
* @route '/api/v1/admissions/{admission}/transfer'
*/
export const transfer = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transfer.url(args, options),
    method: 'post',
})

transfer.definition = {
    methods: ["post"],
    url: '/api/v1/admissions/{admission}/transfer',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::transfer
* @see app/Http/Controllers/Api/V1/AdmissionController.php:215
* @route '/api/v1/admissions/{admission}/transfer'
*/
transfer.url = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { admission: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { admission: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            admission: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        admission: typeof args.admission === 'object'
        ? args.admission.id
        : args.admission,
    }

    return transfer.definition.url
            .replace('{admission}', parsedArgs.admission.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::transfer
* @see app/Http/Controllers/Api/V1/AdmissionController.php:215
* @route '/api/v1/admissions/{admission}/transfer'
*/
transfer.post = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transfer.url(args, options),
    method: 'post',
})

const admissions = {
    search: Object.assign(search, search),
    history: Object.assign(history, history),
    dashboardCounts: Object.assign(dashboardCounts, dashboardCounts),
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    show: Object.assign(show, show),
    discharge: Object.assign(discharge, discharge),
    cancel: Object.assign(cancel, cancel),
    transfer: Object.assign(transfer, transfer),
    records: Object.assign(records, records),
}

export default admissions