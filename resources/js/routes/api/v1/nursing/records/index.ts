import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::index
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:120
* @route '/api/v1/nursing/{nursing}/records'
*/
export const index = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/v1/nursing/{nursing}/records',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::index
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:120
* @route '/api/v1/nursing/{nursing}/records'
*/
index.url = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return index.definition.url
            .replace('{nursing}', parsedArgs.nursing.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::index
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:120
* @route '/api/v1/nursing/{nursing}/records'
*/
index.get = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::index
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:120
* @route '/api/v1/nursing/{nursing}/records'
*/
index.head = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::index
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:120
* @route '/api/v1/nursing/{nursing}/records'
*/
const indexForm = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::index
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:120
* @route '/api/v1/nursing/{nursing}/records'
*/
indexForm.get = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::index
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:120
* @route '/api/v1/nursing/{nursing}/records'
*/
indexForm.head = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::options
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:115
* @route '/api/v1/nursing/{nursing}/records/options'
*/
export const options = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, routeOptions?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: options.url(args, routeOptions),
    method: 'get',
})

options.definition = {
    methods: ["get","head"],
    url: '/api/v1/nursing/{nursing}/records/options',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::options
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:115
* @route '/api/v1/nursing/{nursing}/records/options'
*/
options.url = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, routeOptions?: RouteQueryOptions) => {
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

    return options.definition.url
            .replace('{nursing}', parsedArgs.nursing.toString())
            .replace(/\/+$/, '')
    + queryParams(routeOptions)
}

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::options
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:115
* @route '/api/v1/nursing/{nursing}/records/options'
*/
options.get = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, routeOptions?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: options.url(args, routeOptions),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::options
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:115
* @route '/api/v1/nursing/{nursing}/records/options'
*/
options.head = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, routeOptions?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: options.url(args, routeOptions),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::options
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:115
* @route '/api/v1/nursing/{nursing}/records/options'
*/
const optionsForm = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: options.url(
    args,
    routeOptions
   ),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::options
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:115
* @route '/api/v1/nursing/{nursing}/records/options'
*/
optionsForm.get = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: options.url(
    args,
    routeOptions
   ),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::options
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:115
* @route '/api/v1/nursing/{nursing}/records/options'
*/
optionsForm.head = (args: { nursing: number | { id: number } } | [nursing: number | { id: number } ] | number | { id: number }, routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: options.url(args, {
        [routeOptions?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(routeOptions?.query ?? routeOptions?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

options.form = optionsForm

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::store
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:135
* @route '/api/v1/nursing/{nursing}/records/{type}'
*/
export const store = (args: { nursing: number | { id: number }, type: string | number } | [nursing: number | { id: number }, type: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/v1/nursing/{nursing}/records/{type}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::store
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:135
* @route '/api/v1/nursing/{nursing}/records/{type}'
*/
store.url = (args: { nursing: number | { id: number }, type: string | number } | [nursing: number | { id: number }, type: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            nursing: args[0],
            type: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        nursing: typeof args.nursing === 'object'
        ? args.nursing.id
        : args.nursing,
        type: args.type,
    }

    return store.definition.url
            .replace('{nursing}', parsedArgs.nursing.toString())
            .replace('{type}', parsedArgs.type.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::store
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:135
* @route '/api/v1/nursing/{nursing}/records/{type}'
*/
store.post = (args: { nursing: number | { id: number }, type: string | number } | [nursing: number | { id: number }, type: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::store
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:135
* @route '/api/v1/nursing/{nursing}/records/{type}'
*/
const storeForm = (args: { nursing: number | { id: number }, type: string | number } | [nursing: number | { id: number }, type: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::store
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:135
* @route '/api/v1/nursing/{nursing}/records/{type}'
*/
storeForm.post = (args: { nursing: number | { id: number }, type: string | number } | [nursing: number | { id: number }, type: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::update
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:145
* @route '/api/v1/nursing/{nursing}/records/{type}/{record}'
*/
export const update = (args: { nursing: number | { id: number }, type: string | number, record: string | number } | [nursing: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put","patch"],
    url: '/api/v1/nursing/{nursing}/records/{type}/{record}',
} satisfies RouteDefinition<["put","patch"]>

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::update
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:145
* @route '/api/v1/nursing/{nursing}/records/{type}/{record}'
*/
update.url = (args: { nursing: number | { id: number }, type: string | number, record: string | number } | [nursing: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            nursing: args[0],
            type: args[1],
            record: args[2],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        nursing: typeof args.nursing === 'object'
        ? args.nursing.id
        : args.nursing,
        type: args.type,
        record: args.record,
    }

    return update.definition.url
            .replace('{nursing}', parsedArgs.nursing.toString())
            .replace('{type}', parsedArgs.type.toString())
            .replace('{record}', parsedArgs.record.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::update
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:145
* @route '/api/v1/nursing/{nursing}/records/{type}/{record}'
*/
update.put = (args: { nursing: number | { id: number }, type: string | number, record: string | number } | [nursing: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::update
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:145
* @route '/api/v1/nursing/{nursing}/records/{type}/{record}'
*/
update.patch = (args: { nursing: number | { id: number }, type: string | number, record: string | number } | [nursing: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::update
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:145
* @route '/api/v1/nursing/{nursing}/records/{type}/{record}'
*/
const updateForm = (args: { nursing: number | { id: number }, type: string | number, record: string | number } | [nursing: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::update
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:145
* @route '/api/v1/nursing/{nursing}/records/{type}/{record}'
*/
updateForm.put = (args: { nursing: number | { id: number }, type: string | number, record: string | number } | [nursing: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::update
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:145
* @route '/api/v1/nursing/{nursing}/records/{type}/{record}'
*/
updateForm.patch = (args: { nursing: number | { id: number }, type: string | number, record: string | number } | [nursing: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::destroy
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:155
* @route '/api/v1/nursing/{nursing}/records/{type}/{record}'
*/
export const destroy = (args: { nursing: number | { id: number }, type: string | number, record: string | number } | [nursing: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/api/v1/nursing/{nursing}/records/{type}/{record}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::destroy
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:155
* @route '/api/v1/nursing/{nursing}/records/{type}/{record}'
*/
destroy.url = (args: { nursing: number | { id: number }, type: string | number, record: string | number } | [nursing: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            nursing: args[0],
            type: args[1],
            record: args[2],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        nursing: typeof args.nursing === 'object'
        ? args.nursing.id
        : args.nursing,
        type: args.type,
        record: args.record,
    }

    return destroy.definition.url
            .replace('{nursing}', parsedArgs.nursing.toString())
            .replace('{type}', parsedArgs.type.toString())
            .replace('{record}', parsedArgs.record.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::destroy
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:155
* @route '/api/v1/nursing/{nursing}/records/{type}/{record}'
*/
destroy.delete = (args: { nursing: number | { id: number }, type: string | number, record: string | number } | [nursing: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::destroy
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:155
* @route '/api/v1/nursing/{nursing}/records/{type}/{record}'
*/
const destroyForm = (args: { nursing: number | { id: number }, type: string | number, record: string | number } | [nursing: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::destroy
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:155
* @route '/api/v1/nursing/{nursing}/records/{type}/{record}'
*/
destroyForm.delete = (args: { nursing: number | { id: number }, type: string | number, record: string | number } | [nursing: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const records = {
    index: Object.assign(index, index),
    options: Object.assign(options, options),
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default records