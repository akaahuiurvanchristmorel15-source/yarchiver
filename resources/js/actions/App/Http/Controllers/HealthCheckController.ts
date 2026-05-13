import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\HealthCheckController::ping
 * @see app/Http/Controllers/HealthCheckController.php:13
 * @route '/api/ping'
 */
export const ping = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ping.url(options),
    method: 'get',
})

ping.definition = {
    methods: ["get","head"],
    url: '/api/ping',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HealthCheckController::ping
 * @see app/Http/Controllers/HealthCheckController.php:13
 * @route '/api/ping'
 */
ping.url = (options?: RouteQueryOptions) => {
    return ping.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HealthCheckController::ping
 * @see app/Http/Controllers/HealthCheckController.php:13
 * @route '/api/ping'
 */
ping.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ping.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HealthCheckController::ping
 * @see app/Http/Controllers/HealthCheckController.php:13
 * @route '/api/ping'
 */
ping.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ping.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HealthCheckController::ping
 * @see app/Http/Controllers/HealthCheckController.php:13
 * @route '/api/ping'
 */
    const pingForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: ping.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HealthCheckController::ping
 * @see app/Http/Controllers/HealthCheckController.php:13
 * @route '/api/ping'
 */
        pingForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: ping.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HealthCheckController::ping
 * @see app/Http/Controllers/HealthCheckController.php:13
 * @route '/api/ping'
 */
        pingForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: ping.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    ping.form = pingForm
const HealthCheckController = { ping }

export default HealthCheckController