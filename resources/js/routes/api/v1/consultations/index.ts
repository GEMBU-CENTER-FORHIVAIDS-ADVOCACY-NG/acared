import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
import records from './records'
/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::index
* @see app/Http/Controllers/Api/V1/ConsultationController.php:19
* @route '/api/v1/consultations'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/v1/consultations',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::index
* @see app/Http/Controllers/Api/V1/ConsultationController.php:19
* @route '/api/v1/consultations'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::index
* @see app/Http/Controllers/Api/V1/ConsultationController.php:19
* @route '/api/v1/consultations'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::index
* @see app/Http/Controllers/Api/V1/ConsultationController.php:19
* @route '/api/v1/consultations'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::index
* @see app/Http/Controllers/Api/V1/ConsultationController.php:19
* @route '/api/v1/consultations'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::index
* @see app/Http/Controllers/Api/V1/ConsultationController.php:19
* @route '/api/v1/consultations'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::index
* @see app/Http/Controllers/Api/V1/ConsultationController.php:19
* @route '/api/v1/consultations'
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
* @see \App\Http\Controllers\Api\V1\ConsultationController::store
* @see app/Http/Controllers/Api/V1/ConsultationController.php:35
* @route '/api/v1/consultations'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/v1/consultations',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::store
* @see app/Http/Controllers/Api/V1/ConsultationController.php:35
* @route '/api/v1/consultations'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::store
* @see app/Http/Controllers/Api/V1/ConsultationController.php:35
* @route '/api/v1/consultations'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::store
* @see app/Http/Controllers/Api/V1/ConsultationController.php:35
* @route '/api/v1/consultations'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::store
* @see app/Http/Controllers/Api/V1/ConsultationController.php:35
* @route '/api/v1/consultations'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::show
* @see app/Http/Controllers/Api/V1/ConsultationController.php:62
* @route '/api/v1/consultations/{consultation}'
*/
export const show = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/v1/consultations/{consultation}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::show
* @see app/Http/Controllers/Api/V1/ConsultationController.php:62
* @route '/api/v1/consultations/{consultation}'
*/
show.url = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { consultation: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { consultation: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            consultation: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        consultation: typeof args.consultation === 'object'
        ? args.consultation.id
        : args.consultation,
    }

    return show.definition.url
            .replace('{consultation}', parsedArgs.consultation.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::show
* @see app/Http/Controllers/Api/V1/ConsultationController.php:62
* @route '/api/v1/consultations/{consultation}'
*/
show.get = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::show
* @see app/Http/Controllers/Api/V1/ConsultationController.php:62
* @route '/api/v1/consultations/{consultation}'
*/
show.head = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::show
* @see app/Http/Controllers/Api/V1/ConsultationController.php:62
* @route '/api/v1/consultations/{consultation}'
*/
const showForm = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::show
* @see app/Http/Controllers/Api/V1/ConsultationController.php:62
* @route '/api/v1/consultations/{consultation}'
*/
showForm.get = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::show
* @see app/Http/Controllers/Api/V1/ConsultationController.php:62
* @route '/api/v1/consultations/{consultation}'
*/
showForm.head = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Api\V1\ConsultationController::start
* @see app/Http/Controllers/Api/V1/ConsultationController.php:69
* @route '/api/v1/consultations/{consultation}/start'
*/
export const start = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: start.url(args, options),
    method: 'post',
})

start.definition = {
    methods: ["post"],
    url: '/api/v1/consultations/{consultation}/start',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::start
* @see app/Http/Controllers/Api/V1/ConsultationController.php:69
* @route '/api/v1/consultations/{consultation}/start'
*/
start.url = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { consultation: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { consultation: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            consultation: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        consultation: typeof args.consultation === 'object'
        ? args.consultation.id
        : args.consultation,
    }

    return start.definition.url
            .replace('{consultation}', parsedArgs.consultation.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::start
* @see app/Http/Controllers/Api/V1/ConsultationController.php:69
* @route '/api/v1/consultations/{consultation}/start'
*/
start.post = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: start.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::start
* @see app/Http/Controllers/Api/V1/ConsultationController.php:69
* @route '/api/v1/consultations/{consultation}/start'
*/
const startForm = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: start.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::start
* @see app/Http/Controllers/Api/V1/ConsultationController.php:69
* @route '/api/v1/consultations/{consultation}/start'
*/
startForm.post = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: start.url(args, options),
    method: 'post',
})

start.form = startForm

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::end
* @see app/Http/Controllers/Api/V1/ConsultationController.php:80
* @route '/api/v1/consultations/{consultation}/end'
*/
export const end = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: end.url(args, options),
    method: 'post',
})

end.definition = {
    methods: ["post"],
    url: '/api/v1/consultations/{consultation}/end',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::end
* @see app/Http/Controllers/Api/V1/ConsultationController.php:80
* @route '/api/v1/consultations/{consultation}/end'
*/
end.url = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { consultation: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { consultation: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            consultation: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        consultation: typeof args.consultation === 'object'
        ? args.consultation.id
        : args.consultation,
    }

    return end.definition.url
            .replace('{consultation}', parsedArgs.consultation.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::end
* @see app/Http/Controllers/Api/V1/ConsultationController.php:80
* @route '/api/v1/consultations/{consultation}/end'
*/
end.post = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: end.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::end
* @see app/Http/Controllers/Api/V1/ConsultationController.php:80
* @route '/api/v1/consultations/{consultation}/end'
*/
const endForm = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: end.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::end
* @see app/Http/Controllers/Api/V1/ConsultationController.php:80
* @route '/api/v1/consultations/{consultation}/end'
*/
endForm.post = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: end.url(args, options),
    method: 'post',
})

end.form = endForm

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::transfer
* @see app/Http/Controllers/Api/V1/ConsultationController.php:91
* @route '/api/v1/consultations/{consultation}/transfer'
*/
export const transfer = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transfer.url(args, options),
    method: 'post',
})

transfer.definition = {
    methods: ["post"],
    url: '/api/v1/consultations/{consultation}/transfer',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::transfer
* @see app/Http/Controllers/Api/V1/ConsultationController.php:91
* @route '/api/v1/consultations/{consultation}/transfer'
*/
transfer.url = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { consultation: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { consultation: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            consultation: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        consultation: typeof args.consultation === 'object'
        ? args.consultation.id
        : args.consultation,
    }

    return transfer.definition.url
            .replace('{consultation}', parsedArgs.consultation.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::transfer
* @see app/Http/Controllers/Api/V1/ConsultationController.php:91
* @route '/api/v1/consultations/{consultation}/transfer'
*/
transfer.post = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transfer.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::transfer
* @see app/Http/Controllers/Api/V1/ConsultationController.php:91
* @route '/api/v1/consultations/{consultation}/transfer'
*/
const transferForm = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: transfer.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\ConsultationController::transfer
* @see app/Http/Controllers/Api/V1/ConsultationController.php:91
* @route '/api/v1/consultations/{consultation}/transfer'
*/
transferForm.post = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: transfer.url(args, options),
    method: 'post',
})

transfer.form = transferForm

const consultations = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    show: Object.assign(show, show),
    records: Object.assign(records, records),
    start: Object.assign(start, start),
    end: Object.assign(end, end),
    transfer: Object.assign(transfer, transfer),
}

export default consultations