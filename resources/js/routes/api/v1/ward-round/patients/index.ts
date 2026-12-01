import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\WardRoundController::search
* @see app/Http/Controllers/Api/V1/WardRoundController.php:16
* @route '/api/v1/ward-round/patients/search'
*/
export const search = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

search.definition = {
    methods: ["get","head"],
    url: '/api/v1/ward-round/patients/search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\WardRoundController::search
* @see app/Http/Controllers/Api/V1/WardRoundController.php:16
* @route '/api/v1/ward-round/patients/search'
*/
search.url = (options?: RouteQueryOptions) => {
    return search.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\WardRoundController::search
* @see app/Http/Controllers/Api/V1/WardRoundController.php:16
* @route '/api/v1/ward-round/patients/search'
*/
search.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\WardRoundController::search
* @see app/Http/Controllers/Api/V1/WardRoundController.php:16
* @route '/api/v1/ward-round/patients/search'
*/
search.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: search.url(options),
    method: 'head',
})

const patients = {
    search: Object.assign(search, search),
}

export default patients