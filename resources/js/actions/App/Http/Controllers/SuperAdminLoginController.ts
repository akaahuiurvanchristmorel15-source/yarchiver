import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\SuperAdminLoginController::show
 * @see app/Http/Controllers/SuperAdminLoginController.php:17
 * @route '/super-admin/login'
 */
export const show = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/super-admin/login',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SuperAdminLoginController::show
 * @see app/Http/Controllers/SuperAdminLoginController.php:17
 * @route '/super-admin/login'
 */
show.url = (options?: RouteQueryOptions) => {
    return show.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminLoginController::show
 * @see app/Http/Controllers/SuperAdminLoginController.php:17
 * @route '/super-admin/login'
 */
show.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\SuperAdminLoginController::show
 * @see app/Http/Controllers/SuperAdminLoginController.php:17
 * @route '/super-admin/login'
 */
show.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\SuperAdminLoginController::show
 * @see app/Http/Controllers/SuperAdminLoginController.php:17
 * @route '/super-admin/login'
 */
    const showForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\SuperAdminLoginController::show
 * @see app/Http/Controllers/SuperAdminLoginController.php:17
 * @route '/super-admin/login'
 */
        showForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\SuperAdminLoginController::show
 * @see app/Http/Controllers/SuperAdminLoginController.php:17
 * @route '/super-admin/login'
 */
        showForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
/**
* @see \App\Http\Controllers\SuperAdminLoginController::store
 * @see app/Http/Controllers/SuperAdminLoginController.php:30
 * @route '/super-admin/login'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/super-admin/login',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SuperAdminLoginController::store
 * @see app/Http/Controllers/SuperAdminLoginController.php:30
 * @route '/super-admin/login'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminLoginController::store
 * @see app/Http/Controllers/SuperAdminLoginController.php:30
 * @route '/super-admin/login'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SuperAdminLoginController::store
 * @see app/Http/Controllers/SuperAdminLoginController.php:30
 * @route '/super-admin/login'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminLoginController::store
 * @see app/Http/Controllers/SuperAdminLoginController.php:30
 * @route '/super-admin/login'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\SuperAdminLoginController::destroy
 * @see app/Http/Controllers/SuperAdminLoginController.php:98
 * @route '/super-admin/logout'
 */
export const destroy = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: destroy.url(options),
    method: 'post',
})

destroy.definition = {
    methods: ["post"],
    url: '/super-admin/logout',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SuperAdminLoginController::destroy
 * @see app/Http/Controllers/SuperAdminLoginController.php:98
 * @route '/super-admin/logout'
 */
destroy.url = (options?: RouteQueryOptions) => {
    return destroy.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SuperAdminLoginController::destroy
 * @see app/Http/Controllers/SuperAdminLoginController.php:98
 * @route '/super-admin/logout'
 */
destroy.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: destroy.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SuperAdminLoginController::destroy
 * @see app/Http/Controllers/SuperAdminLoginController.php:98
 * @route '/super-admin/logout'
 */
    const destroyForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SuperAdminLoginController::destroy
 * @see app/Http/Controllers/SuperAdminLoginController.php:98
 * @route '/super-admin/logout'
 */
        destroyForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(options),
            method: 'post',
        })
    
    destroy.form = destroyForm
const SuperAdminLoginController = { show, store, destroy }

export default SuperAdminLoginController