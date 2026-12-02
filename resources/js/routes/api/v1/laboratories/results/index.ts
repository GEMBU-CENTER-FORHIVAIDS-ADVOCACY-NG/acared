import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::store
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:104
* @route '/api/v1/laboratories/{laboratory}/results'
*/
export const store = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/v1/laboratories/{laboratory}/results',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::store
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:104
* @route '/api/v1/laboratories/{laboratory}/results'
*/
store.url = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return store.definition.url
            .replace('{laboratory}', parsedArgs.laboratory.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::store
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:104
* @route '/api/v1/laboratories/{laboratory}/results'
*/
store.post = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::store
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:104
* @route '/api/v1/laboratories/{laboratory}/results'
*/
const storeForm = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\LaboratoryController::store
* @see app/Http/Controllers/Api/V1/LaboratoryController.php:104
* @route '/api/v1/laboratories/{laboratory}/results'
*/
storeForm.post = (args: { laboratory: number | { id: number } } | [laboratory: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

const results = {
    store: Object.assign(store, store),
}

export default results