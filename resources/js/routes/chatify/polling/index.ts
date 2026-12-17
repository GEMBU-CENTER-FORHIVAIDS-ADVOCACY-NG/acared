import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\ChatifyTypingPollController::typing
* @see app/Http/Controllers/ChatifyTypingPollController.php:13
* @route '/api/chatify/v1/conversations/{conversation}/typing'
*/
export const typing = (args: { conversation: string | { id: string } } | [conversation: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: typing.url(args, options),
    method: 'get',
})

typing.definition = {
    methods: ["get","head"],
    url: '/api/chatify/v1/conversations/{conversation}/typing',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ChatifyTypingPollController::typing
* @see app/Http/Controllers/ChatifyTypingPollController.php:13
* @route '/api/chatify/v1/conversations/{conversation}/typing'
*/
typing.url = (args: { conversation: string | { id: string } } | [conversation: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { conversation: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { conversation: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            conversation: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        conversation: typeof args.conversation === 'object'
        ? args.conversation.id
        : args.conversation,
    }

    return typing.definition.url
            .replace('{conversation}', parsedArgs.conversation.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ChatifyTypingPollController::typing
* @see app/Http/Controllers/ChatifyTypingPollController.php:13
* @route '/api/chatify/v1/conversations/{conversation}/typing'
*/
typing.get = (args: { conversation: string | { id: string } } | [conversation: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: typing.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ChatifyTypingPollController::typing
* @see app/Http/Controllers/ChatifyTypingPollController.php:13
* @route '/api/chatify/v1/conversations/{conversation}/typing'
*/
typing.head = (args: { conversation: string | { id: string } } | [conversation: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: typing.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\ChatifyTypingPollController::typing
* @see app/Http/Controllers/ChatifyTypingPollController.php:13
* @route '/api/chatify/v1/conversations/{conversation}/typing'
*/
const typingForm = (args: { conversation: string | { id: string } } | [conversation: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: typing.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ChatifyTypingPollController::typing
* @see app/Http/Controllers/ChatifyTypingPollController.php:13
* @route '/api/chatify/v1/conversations/{conversation}/typing'
*/
typingForm.get = (args: { conversation: string | { id: string } } | [conversation: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: typing.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\ChatifyTypingPollController::typing
* @see app/Http/Controllers/ChatifyTypingPollController.php:13
* @route '/api/chatify/v1/conversations/{conversation}/typing'
*/
typingForm.head = (args: { conversation: string | { id: string } } | [conversation: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: typing.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

typing.form = typingForm

const polling = {
    typing: Object.assign(typing, typing),
}

export default polling