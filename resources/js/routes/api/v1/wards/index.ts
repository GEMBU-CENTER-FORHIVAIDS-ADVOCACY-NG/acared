import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\WardController::index
* @see app/Http/Controllers/Api/V1/WardController.php:19
* @route '/api/v1/wards'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/v1/wards',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\WardController::index
* @see app/Http/Controllers/Api/V1/WardController.php:19
* @route '/api/v1/wards'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\WardController::index
* @see app/Http/Controllers/Api/V1/WardController.php:19
* @route '/api/v1/wards'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::index
* @see app/Http/Controllers/Api/V1/WardController.php:19
* @route '/api/v1/wards'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::index
* @see app/Http/Controllers/Api/V1/WardController.php:19
* @route '/api/v1/wards'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::index
* @see app/Http/Controllers/Api/V1/WardController.php:19
* @route '/api/v1/wards'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::index
* @see app/Http/Controllers/Api/V1/WardController.php:19
* @route '/api/v1/wards'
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
* @see \App\Http\Controllers\Api\V1\WardController::store
* @see app/Http/Controllers/Api/V1/WardController.php:52
* @route '/api/v1/wards'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/v1/wards',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\WardController::store
* @see app/Http/Controllers/Api/V1/WardController.php:52
* @route '/api/v1/wards'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\WardController::store
* @see app/Http/Controllers/Api/V1/WardController.php:52
* @route '/api/v1/wards'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::store
* @see app/Http/Controllers/Api/V1/WardController.php:52
* @route '/api/v1/wards'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::store
* @see app/Http/Controllers/Api/V1/WardController.php:52
* @route '/api/v1/wards'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Api\V1\WardController::bulkDestroy
* @see app/Http/Controllers/Api/V1/WardController.php:145
* @route '/api/v1/wards/bulk-delete'
*/
export const bulkDestroy = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bulkDestroy.url(options),
    method: 'post',
})

bulkDestroy.definition = {
    methods: ["post"],
    url: '/api/v1/wards/bulk-delete',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\WardController::bulkDestroy
* @see app/Http/Controllers/Api/V1/WardController.php:145
* @route '/api/v1/wards/bulk-delete'
*/
bulkDestroy.url = (options?: RouteQueryOptions) => {
    return bulkDestroy.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\WardController::bulkDestroy
* @see app/Http/Controllers/Api/V1/WardController.php:145
* @route '/api/v1/wards/bulk-delete'
*/
bulkDestroy.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bulkDestroy.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::bulkDestroy
* @see app/Http/Controllers/Api/V1/WardController.php:145
* @route '/api/v1/wards/bulk-delete'
*/
const bulkDestroyForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: bulkDestroy.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::bulkDestroy
* @see app/Http/Controllers/Api/V1/WardController.php:145
* @route '/api/v1/wards/bulk-delete'
*/
bulkDestroyForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: bulkDestroy.url(options),
    method: 'post',
})

bulkDestroy.form = bulkDestroyForm

/**
* @see \App\Http\Controllers\Api\V1\WardController::restore
* @see app/Http/Controllers/Api/V1/WardController.php:169
* @route '/api/v1/wards/{ward}/restore'
*/
export const restore = (args: { ward: string | number } | [ward: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
})

restore.definition = {
    methods: ["post"],
    url: '/api/v1/wards/{ward}/restore',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\WardController::restore
* @see app/Http/Controllers/Api/V1/WardController.php:169
* @route '/api/v1/wards/{ward}/restore'
*/
restore.url = (args: { ward: string | number } | [ward: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { ward: args }
    }

    if (Array.isArray(args)) {
        args = {
            ward: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        ward: args.ward,
    }

    return restore.definition.url
            .replace('{ward}', parsedArgs.ward.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\WardController::restore
* @see app/Http/Controllers/Api/V1/WardController.php:169
* @route '/api/v1/wards/{ward}/restore'
*/
restore.post = (args: { ward: string | number } | [ward: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::restore
* @see app/Http/Controllers/Api/V1/WardController.php:169
* @route '/api/v1/wards/{ward}/restore'
*/
const restoreForm = (args: { ward: string | number } | [ward: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: restore.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::restore
* @see app/Http/Controllers/Api/V1/WardController.php:169
* @route '/api/v1/wards/{ward}/restore'
*/
restoreForm.post = (args: { ward: string | number } | [ward: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: restore.url(args, options),
    method: 'post',
})

restore.form = restoreForm

/**
* @see \App\Http\Controllers\Api\V1\WardController::forceDestroy
* @see app/Http/Controllers/Api/V1/WardController.php:179
* @route '/api/v1/wards/{ward}/force'
*/
export const forceDestroy = (args: { ward: string | number } | [ward: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: forceDestroy.url(args, options),
    method: 'delete',
})

forceDestroy.definition = {
    methods: ["delete"],
    url: '/api/v1/wards/{ward}/force',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Api\V1\WardController::forceDestroy
* @see app/Http/Controllers/Api/V1/WardController.php:179
* @route '/api/v1/wards/{ward}/force'
*/
forceDestroy.url = (args: { ward: string | number } | [ward: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { ward: args }
    }

    if (Array.isArray(args)) {
        args = {
            ward: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        ward: args.ward,
    }

    return forceDestroy.definition.url
            .replace('{ward}', parsedArgs.ward.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\WardController::forceDestroy
* @see app/Http/Controllers/Api/V1/WardController.php:179
* @route '/api/v1/wards/{ward}/force'
*/
forceDestroy.delete = (args: { ward: string | number } | [ward: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: forceDestroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::forceDestroy
* @see app/Http/Controllers/Api/V1/WardController.php:179
* @route '/api/v1/wards/{ward}/force'
*/
const forceDestroyForm = (args: { ward: string | number } | [ward: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: forceDestroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::forceDestroy
* @see app/Http/Controllers/Api/V1/WardController.php:179
* @route '/api/v1/wards/{ward}/force'
*/
forceDestroyForm.delete = (args: { ward: string | number } | [ward: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: forceDestroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

forceDestroy.form = forceDestroyForm

/**
* @see \App\Http\Controllers\Api\V1\WardController::show
* @see app/Http/Controllers/Api/V1/WardController.php:43
* @route '/api/v1/wards/{ward}'
*/
export const show = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/v1/wards/{ward}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\WardController::show
* @see app/Http/Controllers/Api/V1/WardController.php:43
* @route '/api/v1/wards/{ward}'
*/
show.url = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { ward: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { ward: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            ward: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        ward: typeof args.ward === 'object'
        ? args.ward.id
        : args.ward,
    }

    return show.definition.url
            .replace('{ward}', parsedArgs.ward.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\WardController::show
* @see app/Http/Controllers/Api/V1/WardController.php:43
* @route '/api/v1/wards/{ward}'
*/
show.get = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::show
* @see app/Http/Controllers/Api/V1/WardController.php:43
* @route '/api/v1/wards/{ward}'
*/
show.head = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::show
* @see app/Http/Controllers/Api/V1/WardController.php:43
* @route '/api/v1/wards/{ward}'
*/
const showForm = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::show
* @see app/Http/Controllers/Api/V1/WardController.php:43
* @route '/api/v1/wards/{ward}'
*/
showForm.get = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::show
* @see app/Http/Controllers/Api/V1/WardController.php:43
* @route '/api/v1/wards/{ward}'
*/
showForm.head = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Api\V1\WardController::update
* @see app/Http/Controllers/Api/V1/WardController.php:89
* @route '/api/v1/wards/{ward}'
*/
export const update = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put","patch"],
    url: '/api/v1/wards/{ward}',
} satisfies RouteDefinition<["put","patch"]>

/**
* @see \App\Http\Controllers\Api\V1\WardController::update
* @see app/Http/Controllers/Api/V1/WardController.php:89
* @route '/api/v1/wards/{ward}'
*/
update.url = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { ward: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { ward: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            ward: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        ward: typeof args.ward === 'object'
        ? args.ward.id
        : args.ward,
    }

    return update.definition.url
            .replace('{ward}', parsedArgs.ward.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\WardController::update
* @see app/Http/Controllers/Api/V1/WardController.php:89
* @route '/api/v1/wards/{ward}'
*/
update.put = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::update
* @see app/Http/Controllers/Api/V1/WardController.php:89
* @route '/api/v1/wards/{ward}'
*/
update.patch = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::update
* @see app/Http/Controllers/Api/V1/WardController.php:89
* @route '/api/v1/wards/{ward}'
*/
const updateForm = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::update
* @see app/Http/Controllers/Api/V1/WardController.php:89
* @route '/api/v1/wards/{ward}'
*/
updateForm.put = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::update
* @see app/Http/Controllers/Api/V1/WardController.php:89
* @route '/api/v1/wards/{ward}'
*/
updateForm.patch = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Api\V1\WardController::destroy
* @see app/Http/Controllers/Api/V1/WardController.php:132
* @route '/api/v1/wards/{ward}'
*/
export const destroy = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/api/v1/wards/{ward}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Api\V1\WardController::destroy
* @see app/Http/Controllers/Api/V1/WardController.php:132
* @route '/api/v1/wards/{ward}'
*/
destroy.url = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { ward: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { ward: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            ward: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        ward: typeof args.ward === 'object'
        ? args.ward.id
        : args.ward,
    }

    return destroy.definition.url
            .replace('{ward}', parsedArgs.ward.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\WardController::destroy
* @see app/Http/Controllers/Api/V1/WardController.php:132
* @route '/api/v1/wards/{ward}'
*/
destroy.delete = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::destroy
* @see app/Http/Controllers/Api/V1/WardController.php:132
* @route '/api/v1/wards/{ward}'
*/
const destroyForm = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\WardController::destroy
* @see app/Http/Controllers/Api/V1/WardController.php:132
* @route '/api/v1/wards/{ward}'
*/
destroyForm.delete = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::admit
* @see app/Http/Controllers/Api/V1/AdmissionController.php:150
* @route '/api/v1/wards/{ward}/admit'
*/
export const admit = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: admit.url(args, options),
    method: 'post',
})

admit.definition = {
    methods: ["post"],
    url: '/api/v1/wards/{ward}/admit',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::admit
* @see app/Http/Controllers/Api/V1/AdmissionController.php:150
* @route '/api/v1/wards/{ward}/admit'
*/
admit.url = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { ward: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { ward: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            ward: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        ward: typeof args.ward === 'object'
        ? args.ward.id
        : args.ward,
    }

    return admit.definition.url
            .replace('{ward}', parsedArgs.ward.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::admit
* @see app/Http/Controllers/Api/V1/AdmissionController.php:150
* @route '/api/v1/wards/{ward}/admit'
*/
admit.post = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: admit.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::admit
* @see app/Http/Controllers/Api/V1/AdmissionController.php:150
* @route '/api/v1/wards/{ward}/admit'
*/
const admitForm = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: admit.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\AdmissionController::admit
* @see app/Http/Controllers/Api/V1/AdmissionController.php:150
* @route '/api/v1/wards/{ward}/admit'
*/
admitForm.post = (args: { ward: number | { id: number } } | [ward: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: admit.url(args, options),
    method: 'post',
})

admit.form = admitForm

const wards = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    bulkDestroy: Object.assign(bulkDestroy, bulkDestroy),
    restore: Object.assign(restore, restore),
    forceDestroy: Object.assign(forceDestroy, forceDestroy),
    show: Object.assign(show, show),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
    admit: Object.assign(admit, admit),
}

export default wards