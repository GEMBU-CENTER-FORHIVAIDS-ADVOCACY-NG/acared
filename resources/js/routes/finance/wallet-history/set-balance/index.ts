import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults, validateParameters } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\WalletHistoryController::bulk
* @see app/Http/Controllers/WalletHistoryController.php:491
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/finance/wallet-history/set-balance/bulk'
*/
export const bulk = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bulk.url(args, options),
    method: 'post',
})

bulk.definition = {
    methods: ["post"],
    url: '/{current_team?}/finance/wallet-history/set-balance/bulk',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\WalletHistoryController::bulk
* @see app/Http/Controllers/WalletHistoryController.php:491
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/finance/wallet-history/set-balance/bulk'
*/
bulk.url = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return bulk.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\WalletHistoryController::bulk
* @see app/Http/Controllers/WalletHistoryController.php:491
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/finance/wallet-history/set-balance/bulk'
*/
bulk.post = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bulk.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\WalletHistoryController::bulk
* @see app/Http/Controllers/WalletHistoryController.php:491
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/finance/wallet-history/set-balance/bulk'
*/
const bulkForm = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: bulk.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\WalletHistoryController::bulk
* @see app/Http/Controllers/WalletHistoryController.php:491
* @param current_team - Default: '$currentTeam'
* @route '/{current_team?}/finance/wallet-history/set-balance/bulk'
*/
bulkForm.post = (args?: { current_team?: string | number } | [current_team: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: bulk.url(args, options),
    method: 'post',
})

bulk.form = bulkForm

const setBalance = {
    bulk: Object.assign(bulk, bulk),
}

export default setBalance