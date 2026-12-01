import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../wayfinder'
import records from './records'
import vitals from './vitals'
/**
* @see \App\Http\Controllers\Api\V1\NursingController::index
* @see app/Http/Controllers/Api/V1/NursingController.php:21
* @route '/api/v1/nursing'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/v1/nursing',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\NursingController::index
* @see app/Http/Controllers/Api/V1/NursingController.php:21
* @route '/api/v1/nursing'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\NursingController::index
* @see app/Http/Controllers/Api/V1/NursingController.php:21
* @route '/api/v1/nursing'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\NursingController::index
* @see app/Http/Controllers/Api/V1/NursingController.php:21
* @route '/api/v1/nursing'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\NursingController::store
* @see app/Http/Controllers/Api/V1/NursingController.php:37
* @route '/api/v1/nursing'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/v1/nursing',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\NursingController::store
* @see app/Http/Controllers/Api/V1/NursingController.php:37
* @route '/api/v1/nursing'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\NursingController::store
* @see app/Http/Controllers/Api/V1/NursingController.php:37
* @route '/api/v1/nursing'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\NursingController::show
* @see app/Http/Controllers/Api/V1/NursingController.php:52
* @route '/api/v1/nursing/{nursing}'
*/
export const show = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/v1/nursing/{nursing}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\NursingController::show
* @see app/Http/Controllers/Api/V1/NursingController.php:52
* @route '/api/v1/nursing/{nursing}'
*/
show.url = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { nursing: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { nursing: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            nursing: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        nursing: typeof args.nursing === 'object'
        ? args.nursing.id
        : args.nursing,
    }

    return show.definition.url
            .replace('{nursing}', parsedArgs.nursing.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\NursingController::show
* @see app/Http/Controllers/Api/V1/NursingController.php:52
* @route '/api/v1/nursing/{nursing}'
*/
show.get = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\NursingController::show
* @see app/Http/Controllers/Api/V1/NursingController.php:52
* @route '/api/v1/nursing/{nursing}'
*/
show.head = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\NursingController::start
* @see app/Http/Controllers/Api/V1/NursingController.php:59
* @route '/api/v1/nursing/{nursing}/start'
*/
export const start = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: start.url(args, options),
    method: 'post',
})

start.definition = {
    methods: ["post"],
    url: '/api/v1/nursing/{nursing}/start',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\NursingController::start
* @see app/Http/Controllers/Api/V1/NursingController.php:59
* @route '/api/v1/nursing/{nursing}/start'
*/
start.url = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { nursing: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { nursing: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            nursing: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        nursing: typeof args.nursing === 'object'
        ? args.nursing.id
        : args.nursing,
    }

    return start.definition.url
            .replace('{nursing}', parsedArgs.nursing.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\NursingController::start
* @see app/Http/Controllers/Api/V1/NursingController.php:59
* @route '/api/v1/nursing/{nursing}/start'
*/
start.post = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: start.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\NursingController::complete
* @see app/Http/Controllers/Api/V1/NursingController.php:101
* @route '/api/v1/nursing/{nursing}/complete'
*/
export const complete = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: complete.url(args, options),
    method: 'post',
})

complete.definition = {
    methods: ["post"],
    url: '/api/v1/nursing/{nursing}/complete',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\NursingController::complete
* @see app/Http/Controllers/Api/V1/NursingController.php:101
* @route '/api/v1/nursing/{nursing}/complete'
*/
complete.url = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { nursing: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { nursing: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            nursing: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        nursing: typeof args.nursing === 'object'
        ? args.nursing.id
        : args.nursing,
    }

    return complete.definition.url
            .replace('{nursing}', parsedArgs.nursing.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\NursingController::complete
* @see app/Http/Controllers/Api/V1/NursingController.php:101
* @route '/api/v1/nursing/{nursing}/complete'
*/
complete.post = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: complete.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\NursingController::transfer
* @see app/Http/Controllers/Api/V1/NursingController.php:108
* @route '/api/v1/nursing/{nursing}/transfer'
*/
export const transfer = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transfer.url(args, options),
    method: 'post',
})

transfer.definition = {
    methods: ["post"],
    url: '/api/v1/nursing/{nursing}/transfer',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\NursingController::transfer
* @see app/Http/Controllers/Api/V1/NursingController.php:108
* @route '/api/v1/nursing/{nursing}/transfer'
*/
transfer.url = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { nursing: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { nursing: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            nursing: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        nursing: typeof args.nursing === 'object'
        ? args.nursing.id
        : args.nursing,
    }

    return transfer.definition.url
            .replace('{nursing}', parsedArgs.nursing.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\NursingController::transfer
* @see app/Http/Controllers/Api/V1/NursingController.php:108
* @route '/api/v1/nursing/{nursing}/transfer'
*/
transfer.post = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transfer.url(args, options),
    method: 'post',
})

const nursing = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    show: Object.assign(show, show),
    records: Object.assign(records, records),
    start: Object.assign(start, start),
    vitals: Object.assign(vitals, vitals),
    complete: Object.assign(complete, complete),
    transfer: Object.assign(transfer, transfer),
}

export default nursing