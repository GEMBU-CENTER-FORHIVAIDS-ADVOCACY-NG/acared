import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
import patients from './patients'
/**
* @see \App\Http\Controllers\Api\V1\WardRoundController::options
* @see app/Http/Controllers/Api/V1/WardRoundController.php:45
* @route '/api/v1/ward-round/options'
*/
export const options = (routeOptions?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: options.url(routeOptions),
    method: 'get',
})

options.definition = {
    methods: ["get","head"],
    url: '/api/v1/ward-round/options',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\WardRoundController::options
* @see app/Http/Controllers/Api/V1/WardRoundController.php:45
* @route '/api/v1/ward-round/options'
*/
options.url = (routeOptions?: RouteQueryOptions) => {
    return options.definition.url
    + queryParams(routeOptions)
}

/**
* @see \App\Http\Controllers\Api\V1\WardRoundController::options
* @see app/Http/Controllers/Api/V1/WardRoundController.php:45
* @route '/api/v1/ward-round/options'
*/
options.get = (routeOptions?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: options.url(routeOptions),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\WardRoundController::options
* @see app/Http/Controllers/Api/V1/WardRoundController.php:45
* @route '/api/v1/ward-round/options'
*/
options.head = (routeOptions?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: options.url(routeOptions),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\WardRoundController::options
* @see app/Http/Controllers/Api/V1/WardRoundController.php:45
* @route '/api/v1/ward-round/options'
*/
const optionsForm = (routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: options.url(

    routeOptions
   ),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\WardRoundController::options
* @see app/Http/Controllers/Api/V1/WardRoundController.php:45
* @route '/api/v1/ward-round/options'
*/
optionsForm.get = (routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: options.url(

    routeOptions
   ),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\WardRoundController::options
* @see app/Http/Controllers/Api/V1/WardRoundController.php:45
* @route '/api/v1/ward-round/options'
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

const wardRound = {
    patients: Object.assign(patients, patients),
    options: Object.assign(options, options),
}

export default wardRound