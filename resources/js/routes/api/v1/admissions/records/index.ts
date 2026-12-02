import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::index
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:73
* @route '/api/v1/admissions/{admission}/records'
*/
export const index = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/v1/admissions/{admission}/records',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::index
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:73
* @route '/api/v1/admissions/{admission}/records'
*/
index.url = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { admission: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { admission: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            admission: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        admission: typeof args.admission === 'object'
        ? args.admission.id
        : args.admission,
    }

    return index.definition.url
            .replace('{admission}', parsedArgs.admission.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::index
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:73
* @route '/api/v1/admissions/{admission}/records'
*/
index.get = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::index
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:73
* @route '/api/v1/admissions/{admission}/records'
*/
index.head = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::index
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:73
* @route '/api/v1/admissions/{admission}/records'
*/
const indexForm = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::index
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:73
* @route '/api/v1/admissions/{admission}/records'
*/
indexForm.get = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::index
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:73
* @route '/api/v1/admissions/{admission}/records'
*/
indexForm.head = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:68
* @route '/api/v1/admissions/{admission}/records/options'
*/
export const options = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, routeOptions?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: options.url(args, routeOptions),
    method: 'get',
})

options.definition = {
    methods: ["get","head"],
    url: '/api/v1/admissions/{admission}/records/options',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::options
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:68
* @route '/api/v1/admissions/{admission}/records/options'
*/
options.url = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, routeOptions?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { admission: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { admission: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            admission: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        admission: typeof args.admission === 'object'
        ? args.admission.id
        : args.admission,
    }

    return options.definition.url
            .replace('{admission}', parsedArgs.admission.toString())
            .replace(/\/+$/, '')
    + queryParams(routeOptions)
}

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::options
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:68
* @route '/api/v1/admissions/{admission}/records/options'
*/
options.get = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, routeOptions?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: options.url(args, routeOptions),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::options
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:68
* @route '/api/v1/admissions/{admission}/records/options'
*/
options.head = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, routeOptions?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: options.url(args, routeOptions),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::options
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:68
* @route '/api/v1/admissions/{admission}/records/options'
*/
const optionsForm = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: options.url(
    args,
    routeOptions
   ),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::options
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:68
* @route '/api/v1/admissions/{admission}/records/options'
*/
optionsForm.get = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: options.url(
    args,
    routeOptions
   ),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::options
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:68
* @route '/api/v1/admissions/{admission}/records/options'
*/
optionsForm.head = (args: { admission: number | { id: number } } | [admission: number | { id: number } ] | number | { id: number }, routeOptions?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:88
* @route '/api/v1/admissions/{admission}/records/{type}'
*/
export const store = (args: { admission: number | { id: number }, type: string | number } | [admission: number | { id: number }, type: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/v1/admissions/{admission}/records/{type}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::store
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:88
* @route '/api/v1/admissions/{admission}/records/{type}'
*/
store.url = (args: { admission: number | { id: number }, type: string | number } | [admission: number | { id: number }, type: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            admission: args[0],
            type: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        admission: typeof args.admission === 'object'
        ? args.admission.id
        : args.admission,
        type: args.type,
    }

    return store.definition.url
            .replace('{admission}', parsedArgs.admission.toString())
            .replace('{type}', parsedArgs.type.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::store
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:88
* @route '/api/v1/admissions/{admission}/records/{type}'
*/
store.post = (args: { admission: number | { id: number }, type: string | number } | [admission: number | { id: number }, type: string | number ], options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::store
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:88
* @route '/api/v1/admissions/{admission}/records/{type}'
*/
const storeForm = (args: { admission: number | { id: number }, type: string | number } | [admission: number | { id: number }, type: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::store
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:88
* @route '/api/v1/admissions/{admission}/records/{type}'
*/
storeForm.post = (args: { admission: number | { id: number }, type: string | number } | [admission: number | { id: number }, type: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::update
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:98
* @route '/api/v1/admissions/{admission}/records/{type}/{record}'
*/
export const update = (args: { admission: number | { id: number }, type: string | number, record: string | number } | [admission: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put","patch"],
    url: '/api/v1/admissions/{admission}/records/{type}/{record}',
} satisfies RouteDefinition<["put","patch"]>

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::update
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:98
* @route '/api/v1/admissions/{admission}/records/{type}/{record}'
*/
update.url = (args: { admission: number | { id: number }, type: string | number, record: string | number } | [admission: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            admission: args[0],
            type: args[1],
            record: args[2],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        admission: typeof args.admission === 'object'
        ? args.admission.id
        : args.admission,
        type: args.type,
        record: args.record,
    }

    return update.definition.url
            .replace('{admission}', parsedArgs.admission.toString())
            .replace('{type}', parsedArgs.type.toString())
            .replace('{record}', parsedArgs.record.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::update
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:98
* @route '/api/v1/admissions/{admission}/records/{type}/{record}'
*/
update.put = (args: { admission: number | { id: number }, type: string | number, record: string | number } | [admission: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::update
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:98
* @route '/api/v1/admissions/{admission}/records/{type}/{record}'
*/
update.patch = (args: { admission: number | { id: number }, type: string | number, record: string | number } | [admission: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::update
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:98
* @route '/api/v1/admissions/{admission}/records/{type}/{record}'
*/
const updateForm = (args: { admission: number | { id: number }, type: string | number, record: string | number } | [admission: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:98
* @route '/api/v1/admissions/{admission}/records/{type}/{record}'
*/
updateForm.put = (args: { admission: number | { id: number }, type: string | number, record: string | number } | [admission: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:98
* @route '/api/v1/admissions/{admission}/records/{type}/{record}'
*/
updateForm.patch = (args: { admission: number | { id: number }, type: string | number, record: string | number } | [admission: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:108
* @route '/api/v1/admissions/{admission}/records/{type}/{record}'
*/
export const destroy = (args: { admission: number | { id: number }, type: string | number, record: string | number } | [admission: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/api/v1/admissions/{admission}/records/{type}/{record}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::destroy
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:108
* @route '/api/v1/admissions/{admission}/records/{type}/{record}'
*/
destroy.url = (args: { admission: number | { id: number }, type: string | number, record: string | number } | [admission: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            admission: args[0],
            type: args[1],
            record: args[2],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        admission: typeof args.admission === 'object'
        ? args.admission.id
        : args.admission,
        type: args.type,
        record: args.record,
    }

    return destroy.definition.url
            .replace('{admission}', parsedArgs.admission.toString())
            .replace('{type}', parsedArgs.type.toString())
            .replace('{record}', parsedArgs.record.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::destroy
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:108
* @route '/api/v1/admissions/{admission}/records/{type}/{record}'
*/
destroy.delete = (args: { admission: number | { id: number }, type: string | number, record: string | number } | [admission: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Api\V1\ClinicalRecordController::destroy
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:108
* @route '/api/v1/admissions/{admission}/records/{type}/{record}'
*/
const destroyForm = (args: { admission: number | { id: number }, type: string | number, record: string | number } | [admission: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see app/Http/Controllers/Api/V1/ClinicalRecordController.php:108
* @route '/api/v1/admissions/{admission}/records/{type}/{record}'
*/
destroyForm.delete = (args: { admission: number | { id: number }, type: string | number, record: string | number } | [admission: number | { id: number }, type: string | number, record: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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