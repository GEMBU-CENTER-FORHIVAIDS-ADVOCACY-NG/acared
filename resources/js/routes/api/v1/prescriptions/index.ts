import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::index
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:22
* @route '/api/v1/prescriptions'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/v1/prescriptions',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::index
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:22
* @route '/api/v1/prescriptions'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::index
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:22
* @route '/api/v1/prescriptions'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::index
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:22
* @route '/api/v1/prescriptions'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::store
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:45
* @route '/api/v1/prescriptions'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/v1/prescriptions',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::store
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:45
* @route '/api/v1/prescriptions'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::store
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:45
* @route '/api/v1/prescriptions'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::show
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:38
* @route '/api/v1/prescriptions/{prescription}'
*/
export const show = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/v1/prescriptions/{prescription}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::show
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:38
* @route '/api/v1/prescriptions/{prescription}'
*/
show.url = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { prescription: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { prescription: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            prescription: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        prescription: typeof args.prescription === 'object'
        ? args.prescription.id
        : args.prescription,
    }

    return show.definition.url
            .replace('{prescription}', parsedArgs.prescription.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::show
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:38
* @route '/api/v1/prescriptions/{prescription}'
*/
show.get = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::show
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:38
* @route '/api/v1/prescriptions/{prescription}'
*/
show.head = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::dispense
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:99
* @route '/api/v1/prescriptions/{prescription}/dispense'
*/
export const dispense = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: dispense.url(args, options),
    method: 'post',
})

dispense.definition = {
    methods: ["post"],
    url: '/api/v1/prescriptions/{prescription}/dispense',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::dispense
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:99
* @route '/api/v1/prescriptions/{prescription}/dispense'
*/
dispense.url = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { prescription: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { prescription: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            prescription: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        prescription: typeof args.prescription === 'object'
        ? args.prescription.id
        : args.prescription,
    }

    return dispense.definition.url
            .replace('{prescription}', parsedArgs.prescription.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::dispense
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:99
* @route '/api/v1/prescriptions/{prescription}/dispense'
*/
dispense.post = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: dispense.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::refund
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:135
* @route '/api/v1/prescriptions/{prescription}/refund'
*/
export const refund = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: refund.url(args, options),
    method: 'post',
})

refund.definition = {
    methods: ["post"],
    url: '/api/v1/prescriptions/{prescription}/refund',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::refund
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:135
* @route '/api/v1/prescriptions/{prescription}/refund'
*/
refund.url = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { prescription: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { prescription: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            prescription: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        prescription: typeof args.prescription === 'object'
        ? args.prescription.id
        : args.prescription,
    }

    return refund.definition.url
            .replace('{prescription}', parsedArgs.prescription.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\PrescriptionController::refund
* @see app/Http/Controllers/Api/V1/PrescriptionController.php:135
* @route '/api/v1/prescriptions/{prescription}/refund'
*/
refund.post = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: refund.url(args, options),
    method: 'post',
})

const prescriptions = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    show: Object.assign(show, show),
    dispense: Object.assign(dispense, dispense),
    refund: Object.assign(refund, refund),
}

export default prescriptions