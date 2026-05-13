import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\BackupController::index
 * @see app/Http/Controllers/BackupController.php:16
 * @route '/backups'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/backups',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BackupController::index
 * @see app/Http/Controllers/BackupController.php:16
 * @route '/backups'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\BackupController::index
 * @see app/Http/Controllers/BackupController.php:16
 * @route '/backups'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\BackupController::index
 * @see app/Http/Controllers/BackupController.php:16
 * @route '/backups'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\BackupController::index
 * @see app/Http/Controllers/BackupController.php:16
 * @route '/backups'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\BackupController::index
 * @see app/Http/Controllers/BackupController.php:16
 * @route '/backups'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\BackupController::index
 * @see app/Http/Controllers/BackupController.php:16
 * @route '/backups'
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
* @see \App\Http\Controllers\BackupController::create
 * @see app/Http/Controllers/BackupController.php:88
 * @route '/backups'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: create.url(options),
    method: 'post',
})

create.definition = {
    methods: ["post"],
    url: '/backups',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\BackupController::create
 * @see app/Http/Controllers/BackupController.php:88
 * @route '/backups'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\BackupController::create
 * @see app/Http/Controllers/BackupController.php:88
 * @route '/backups'
 */
create.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: create.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\BackupController::create
 * @see app/Http/Controllers/BackupController.php:88
 * @route '/backups'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: create.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\BackupController::create
 * @see app/Http/Controllers/BackupController.php:88
 * @route '/backups'
 */
        createForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: create.url(options),
            method: 'post',
        })
    
    create.form = createForm
/**
* @see \App\Http\Controllers\BackupController::destroy
 * @see app/Http/Controllers/BackupController.php:99
 * @route '/backups/{backupId}'
 */
export const destroy = (args: { backupId: string | number } | [backupId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/backups/{backupId}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\BackupController::destroy
 * @see app/Http/Controllers/BackupController.php:99
 * @route '/backups/{backupId}'
 */
destroy.url = (args: { backupId: string | number } | [backupId: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { backupId: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    backupId: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        backupId: args.backupId,
                }

    return destroy.definition.url
            .replace('{backupId}', parsedArgs.backupId.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\BackupController::destroy
 * @see app/Http/Controllers/BackupController.php:99
 * @route '/backups/{backupId}'
 */
destroy.delete = (args: { backupId: string | number } | [backupId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\BackupController::destroy
 * @see app/Http/Controllers/BackupController.php:99
 * @route '/backups/{backupId}'
 */
    const destroyForm = (args: { backupId: string | number } | [backupId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\BackupController::destroy
 * @see app/Http/Controllers/BackupController.php:99
 * @route '/backups/{backupId}'
 */
        destroyForm.delete = (args: { backupId: string | number } | [backupId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const backups = {
    index: Object.assign(index, index),
create: Object.assign(create, create),
destroy: Object.assign(destroy, destroy),
}

export default backups