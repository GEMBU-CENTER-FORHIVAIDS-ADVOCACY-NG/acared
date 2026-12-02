import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::slots
* @see app/Http/Controllers/Api/V1/AppointmentController.php:72
* @route '/api/v1/appointments/slots'
*/
export const slots = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: slots.url(options),
    method: 'get',
})

slots.definition = {
    methods: ["get","head"],
    url: '/api/v1/appointments/slots',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::slots
* @see app/Http/Controllers/Api/V1/AppointmentController.php:72
* @route '/api/v1/appointments/slots'
*/
slots.url = (options?: RouteQueryOptions) => {
    return slots.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::slots
* @see app/Http/Controllers/Api/V1/AppointmentController.php:72
* @route '/api/v1/appointments/slots'
*/
slots.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: slots.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::slots
* @see app/Http/Controllers/Api/V1/AppointmentController.php:72
* @route '/api/v1/appointments/slots'
*/
slots.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: slots.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::slots
* @see app/Http/Controllers/Api/V1/AppointmentController.php:72
* @route '/api/v1/appointments/slots'
*/
const slotsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: slots.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::slots
* @see app/Http/Controllers/Api/V1/AppointmentController.php:72
* @route '/api/v1/appointments/slots'
*/
slotsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: slots.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::slots
* @see app/Http/Controllers/Api/V1/AppointmentController.php:72
* @route '/api/v1/appointments/slots'
*/
slotsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: slots.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

slots.form = slotsForm

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::index
* @see app/Http/Controllers/Api/V1/AppointmentController.php:19
* @route '/api/v1/appointments'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/v1/appointments',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::index
* @see app/Http/Controllers/Api/V1/AppointmentController.php:19
* @route '/api/v1/appointments'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::index
* @see app/Http/Controllers/Api/V1/AppointmentController.php:19
* @route '/api/v1/appointments'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::index
* @see app/Http/Controllers/Api/V1/AppointmentController.php:19
* @route '/api/v1/appointments'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::index
* @see app/Http/Controllers/Api/V1/AppointmentController.php:19
* @route '/api/v1/appointments'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::index
* @see app/Http/Controllers/Api/V1/AppointmentController.php:19
* @route '/api/v1/appointments'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::index
* @see app/Http/Controllers/Api/V1/AppointmentController.php:19
* @route '/api/v1/appointments'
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
* @see \App\Http\Controllers\Api\V1\AppointmentController::store
* @see app/Http/Controllers/Api/V1/AppointmentController.php:38
* @route '/api/v1/appointments'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/v1/appointments',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::store
* @see app/Http/Controllers/Api/V1/AppointmentController.php:38
* @route '/api/v1/appointments'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::store
* @see app/Http/Controllers/Api/V1/AppointmentController.php:38
* @route '/api/v1/appointments'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::store
* @see app/Http/Controllers/Api/V1/AppointmentController.php:38
* @route '/api/v1/appointments'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::store
* @see app/Http/Controllers/Api/V1/AppointmentController.php:38
* @route '/api/v1/appointments'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::show
* @see app/Http/Controllers/Api/V1/AppointmentController.php:46
* @route '/api/v1/appointments/{appointment}'
*/
export const show = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/v1/appointments/{appointment}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::show
* @see app/Http/Controllers/Api/V1/AppointmentController.php:46
* @route '/api/v1/appointments/{appointment}'
*/
show.url = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { appointment: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        appointment: typeof args.appointment === 'object'
        ? args.appointment.id
        : args.appointment,
    }

    return show.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::show
* @see app/Http/Controllers/Api/V1/AppointmentController.php:46
* @route '/api/v1/appointments/{appointment}'
*/
show.get = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::show
* @see app/Http/Controllers/Api/V1/AppointmentController.php:46
* @route '/api/v1/appointments/{appointment}'
*/
show.head = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::show
* @see app/Http/Controllers/Api/V1/AppointmentController.php:46
* @route '/api/v1/appointments/{appointment}'
*/
const showForm = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::show
* @see app/Http/Controllers/Api/V1/AppointmentController.php:46
* @route '/api/v1/appointments/{appointment}'
*/
showForm.get = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::show
* @see app/Http/Controllers/Api/V1/AppointmentController.php:46
* @route '/api/v1/appointments/{appointment}'
*/
showForm.head = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Api\V1\AppointmentController::transfer
* @see app/Http/Controllers/Api/V1/AppointmentController.php:53
* @route '/api/v1/appointments/{appointment}/transfer'
*/
export const transfer = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transfer.url(args, options),
    method: 'post',
})

transfer.definition = {
    methods: ["post"],
    url: '/api/v1/appointments/{appointment}/transfer',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::transfer
* @see app/Http/Controllers/Api/V1/AppointmentController.php:53
* @route '/api/v1/appointments/{appointment}/transfer'
*/
transfer.url = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { appointment: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        appointment: typeof args.appointment === 'object'
        ? args.appointment.id
        : args.appointment,
    }

    return transfer.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::transfer
* @see app/Http/Controllers/Api/V1/AppointmentController.php:53
* @route '/api/v1/appointments/{appointment}/transfer'
*/
transfer.post = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transfer.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::transfer
* @see app/Http/Controllers/Api/V1/AppointmentController.php:53
* @route '/api/v1/appointments/{appointment}/transfer'
*/
const transferForm = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: transfer.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::transfer
* @see app/Http/Controllers/Api/V1/AppointmentController.php:53
* @route '/api/v1/appointments/{appointment}/transfer'
*/
transferForm.post = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: transfer.url(args, options),
    method: 'post',
})

transfer.form = transferForm

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::cancel
* @see app/Http/Controllers/Api/V1/AppointmentController.php:61
* @route '/api/v1/appointments/{appointment}/cancel'
*/
export const cancel = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
})

cancel.definition = {
    methods: ["post"],
    url: '/api/v1/appointments/{appointment}/cancel',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::cancel
* @see app/Http/Controllers/Api/V1/AppointmentController.php:61
* @route '/api/v1/appointments/{appointment}/cancel'
*/
cancel.url = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { appointment: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        appointment: typeof args.appointment === 'object'
        ? args.appointment.id
        : args.appointment,
    }

    return cancel.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::cancel
* @see app/Http/Controllers/Api/V1/AppointmentController.php:61
* @route '/api/v1/appointments/{appointment}/cancel'
*/
cancel.post = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::cancel
* @see app/Http/Controllers/Api/V1/AppointmentController.php:61
* @route '/api/v1/appointments/{appointment}/cancel'
*/
const cancelForm = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: cancel.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Api\V1\AppointmentController::cancel
* @see app/Http/Controllers/Api/V1/AppointmentController.php:61
* @route '/api/v1/appointments/{appointment}/cancel'
*/
cancelForm.post = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: cancel.url(args, options),
    method: 'post',
})

cancel.form = cancelForm

const appointments = {
    slots: Object.assign(slots, slots),
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    show: Object.assign(show, show),
    transfer: Object.assign(transfer, transfer),
    cancel: Object.assign(cancel, cancel),
}

export default appointments