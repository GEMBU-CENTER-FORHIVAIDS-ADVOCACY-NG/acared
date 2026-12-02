import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
import results from './results'
/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::index
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:19
* @route '/api/v1/laboratories'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/v1/laboratories',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::index
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:19
* @route '/api/v1/laboratories'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::index
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:19
* @route '/api/v1/laboratories'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::index
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:19
* @route '/api/v1/laboratories'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::index
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:19
* @route '/api/v1/laboratories'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::index
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:19
* @route '/api/v1/laboratories'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::index
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:19
* @route '/api/v1/laboratories'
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
* @see \App\Http\Controllers\Api\V1\LaboratoryController::store
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:42
* @route '/api/v1/laboratories'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/v1/laboratories',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::store
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:42
* @route '/api/v1/laboratories'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::store
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:42
* @route '/api/v1/laboratories'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::store
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:42
* @route '/api/v1/laboratories'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::store
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:42
* @route '/api/v1/laboratories'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::show
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:35
* @route '/api/v1/laboratories/{laboratory}'
*/
export const show = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/v1/laboratories/{laboratory}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::show
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:35
* @route '/api/v1/laboratories/{laboratory}'
*/
show.url = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { laboratory: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { laboratory: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            laboratory: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        laboratory: typeof args.laboratory === 'object'
        ? args.laboratory.id
        : args.laboratory,
    }

    return show.definition.url
            .replace('{laboratory}', parsedArgs.laboratory.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::show
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:35
* @route '/api/v1/laboratories/{laboratory}'
*/
show.get = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::show
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:35
* @route '/api/v1/laboratories/{laboratory}'
*/
show.head = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::show
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:35
* @route '/api/v1/laboratories/{laboratory}'
*/
const showForm = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::show
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:35
* @route '/api/v1/laboratories/{laboratory}'
*/
showForm.get = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::show
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:35
* @route '/api/v1/laboratories/{laboratory}'
*/
showForm.head = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Api\V1\LaboratoryController::cancel
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:116
* @route '/api/v1/laboratories/{laboratory}/cancel'
*/
export const cancel = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
})

cancel.definition = {
    methods: ["post"],
    url: '/api/v1/laboratories/{laboratory}/cancel',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::cancel
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:116
* @route '/api/v1/laboratories/{laboratory}/cancel'
*/
cancel.url = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { laboratory: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { laboratory: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            laboratory: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        laboratory: typeof args.laboratory === 'object'
        ? args.laboratory.id
        : args.laboratory,
    }

    return cancel.definition.url
            .replace('{laboratory}', parsedArgs.laboratory.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::cancel
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:116
* @route '/api/v1/laboratories/{laboratory}/cancel'
*/
cancel.post = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::cancel
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:116
* @route '/api/v1/laboratories/{laboratory}/cancel'
*/
const cancelForm = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: cancel.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::cancel
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:116
* @route '/api/v1/laboratories/{laboratory}/cancel'
*/
cancelForm.post = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: cancel.url(args, options),
    method: 'post',
})

cancel.form = cancelForm

const laboratories = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    show: Object.assign(show, show),
    results: Object.assign(results, results),
    cancel: Object.assign(cancel, cancel),
}

export default laboratories