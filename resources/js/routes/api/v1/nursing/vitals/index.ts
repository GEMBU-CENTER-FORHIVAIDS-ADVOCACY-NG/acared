import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\NursingController::store
* @see app/Http/Controllers/Api/V1/NursingController.php:70
* @route '/api/v1/nursing/{nursing}/vitals'
*/
export const store = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/v1/nursing/{nursing}/vitals',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\NursingController::store
* @see app/Http/Controllers/Api/V1/NursingController.php:70
* @route '/api/v1/nursing/{nursing}/vitals'
*/
store.url = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return store.definition.url
            .replace('{nursing}', parsedArgs.nursing.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\NursingController::store
* @see app/Http/Controllers/Api/V1/NursingController.php:70
* @route '/api/v1/nursing/{nursing}/vitals'
*/
store.post = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\NursingController::store
* @see app/Http/Controllers/Api/V1/NursingController.php:70
* @route '/api/v1/nursing/{nursing}/vitals'
*/
const storeForm = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\NursingController::store
* @see app/Http/Controllers/Api/V1/NursingController.php:70
* @route '/api/v1/nursing/{nursing}/vitals'
*/
storeForm.post = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

const vitals = {
    store: Object.assign(store, store),
}

export default vitals