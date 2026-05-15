import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\DocumentController::compose
 * @see app/Http/Controllers/DocumentController.php:227
 * @route '/documents/compose'
 */
export const compose = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: compose.url(options),
    method: 'get',
})

compose.definition = {
    methods: ["get","head"],
    url: '/documents/compose',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DocumentController::compose
 * @see app/Http/Controllers/DocumentController.php:227
 * @route '/documents/compose'
 */
compose.url = (options?: RouteQueryOptions) => {
    return compose.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\DocumentController::compose
 * @see app/Http/Controllers/DocumentController.php:227
 * @route '/documents/compose'
 */
compose.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: compose.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\DocumentController::compose
 * @see app/Http/Controllers/DocumentController.php:227
 * @route '/documents/compose'
 */
compose.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: compose.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\DocumentController::compose
 * @see app/Http/Controllers/DocumentController.php:227
 * @route '/documents/compose'
 */
    const composeForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: compose.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\DocumentController::compose
 * @see app/Http/Controllers/DocumentController.php:227
 * @route '/documents/compose'
 */
        composeForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: compose.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\DocumentController::compose
 * @see app/Http/Controllers/DocumentController.php:227
 * @route '/documents/compose'
 */
        composeForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: compose.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    compose.form = composeForm
/**
* @see \App\Http\Controllers\DocumentController::storeComposed
 * @see app/Http/Controllers/DocumentController.php:238
 * @route '/documents/compose'
 */
export const storeComposed = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeComposed.url(options),
    method: 'post',
})

storeComposed.definition = {
    methods: ["post"],
    url: '/documents/compose',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\DocumentController::storeComposed
 * @see app/Http/Controllers/DocumentController.php:238
 * @route '/documents/compose'
 */
storeComposed.url = (options?: RouteQueryOptions) => {
    return storeComposed.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\DocumentController::storeComposed
 * @see app/Http/Controllers/DocumentController.php:238
 * @route '/documents/compose'
 */
storeComposed.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeComposed.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\DocumentController::storeComposed
 * @see app/Http/Controllers/DocumentController.php:238
 * @route '/documents/compose'
 */
    const storeComposedForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeComposed.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DocumentController::storeComposed
 * @see app/Http/Controllers/DocumentController.php:238
 * @route '/documents/compose'
 */
        storeComposedForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeComposed.url(options),
            method: 'post',
        })
    
    storeComposed.form = storeComposedForm
/**
* @see \App\Http\Controllers\DocumentController::index
 * @see app/Http/Controllers/DocumentController.php:94
 * @route '/documents'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/documents',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DocumentController::index
 * @see app/Http/Controllers/DocumentController.php:94
 * @route '/documents'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\DocumentController::index
 * @see app/Http/Controllers/DocumentController.php:94
 * @route '/documents'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\DocumentController::index
 * @see app/Http/Controllers/DocumentController.php:94
 * @route '/documents'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\DocumentController::index
 * @see app/Http/Controllers/DocumentController.php:94
 * @route '/documents'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\DocumentController::index
 * @see app/Http/Controllers/DocumentController.php:94
 * @route '/documents'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\DocumentController::index
 * @see app/Http/Controllers/DocumentController.php:94
 * @route '/documents'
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
* @see \App\Http\Controllers\DocumentController::create
 * @see app/Http/Controllers/DocumentController.php:215
 * @route '/documents/create'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/documents/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DocumentController::create
 * @see app/Http/Controllers/DocumentController.php:215
 * @route '/documents/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\DocumentController::create
 * @see app/Http/Controllers/DocumentController.php:215
 * @route '/documents/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\DocumentController::create
 * @see app/Http/Controllers/DocumentController.php:215
 * @route '/documents/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\DocumentController::create
 * @see app/Http/Controllers/DocumentController.php:215
 * @route '/documents/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\DocumentController::create
 * @see app/Http/Controllers/DocumentController.php:215
 * @route '/documents/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\DocumentController::create
 * @see app/Http/Controllers/DocumentController.php:215
 * @route '/documents/create'
 */
        createForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    create.form = createForm
/**
* @see \App\Http\Controllers\DocumentController::store
 * @see app/Http/Controllers/DocumentController.php:314
 * @route '/documents'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/documents',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\DocumentController::store
 * @see app/Http/Controllers/DocumentController.php:314
 * @route '/documents'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\DocumentController::store
 * @see app/Http/Controllers/DocumentController.php:314
 * @route '/documents'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\DocumentController::store
 * @see app/Http/Controllers/DocumentController.php:314
 * @route '/documents'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DocumentController::store
 * @see app/Http/Controllers/DocumentController.php:314
 * @route '/documents'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\DocumentController::show
 * @see app/Http/Controllers/DocumentController.php:369
 * @route '/documents/{document}'
 */
export const show = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/documents/{document}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DocumentController::show
 * @see app/Http/Controllers/DocumentController.php:369
 * @route '/documents/{document}'
 */
show.url = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { document: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { document: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    document: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        document: typeof args.document === 'object'
                ? args.document.id
                : args.document,
                }

    return show.definition.url
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DocumentController::show
 * @see app/Http/Controllers/DocumentController.php:369
 * @route '/documents/{document}'
 */
show.get = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\DocumentController::show
 * @see app/Http/Controllers/DocumentController.php:369
 * @route '/documents/{document}'
 */
show.head = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\DocumentController::show
 * @see app/Http/Controllers/DocumentController.php:369
 * @route '/documents/{document}'
 */
    const showForm = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\DocumentController::show
 * @see app/Http/Controllers/DocumentController.php:369
 * @route '/documents/{document}'
 */
        showForm.get = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\DocumentController::show
 * @see app/Http/Controllers/DocumentController.php:369
 * @route '/documents/{document}'
 */
        showForm.head = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\DocumentController::edit
 * @see app/Http/Controllers/DocumentController.php:502
 * @route '/documents/{document}/edit'
 */
export const edit = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/documents/{document}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DocumentController::edit
 * @see app/Http/Controllers/DocumentController.php:502
 * @route '/documents/{document}/edit'
 */
edit.url = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { document: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { document: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    document: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        document: typeof args.document === 'object'
                ? args.document.id
                : args.document,
                }

    return edit.definition.url
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DocumentController::edit
 * @see app/Http/Controllers/DocumentController.php:502
 * @route '/documents/{document}/edit'
 */
edit.get = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\DocumentController::edit
 * @see app/Http/Controllers/DocumentController.php:502
 * @route '/documents/{document}/edit'
 */
edit.head = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\DocumentController::edit
 * @see app/Http/Controllers/DocumentController.php:502
 * @route '/documents/{document}/edit'
 */
    const editForm = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\DocumentController::edit
 * @see app/Http/Controllers/DocumentController.php:502
 * @route '/documents/{document}/edit'
 */
        editForm.get = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\DocumentController::edit
 * @see app/Http/Controllers/DocumentController.php:502
 * @route '/documents/{document}/edit'
 */
        editForm.head = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    edit.form = editForm
/**
* @see \App\Http\Controllers\DocumentController::update
 * @see app/Http/Controllers/DocumentController.php:516
 * @route '/documents/{document}'
 */
export const update = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put","patch"],
    url: '/documents/{document}',
} satisfies RouteDefinition<["put","patch"]>

/**
* @see \App\Http\Controllers\DocumentController::update
 * @see app/Http/Controllers/DocumentController.php:516
 * @route '/documents/{document}'
 */
update.url = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { document: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { document: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    document: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        document: typeof args.document === 'object'
                ? args.document.id
                : args.document,
                }

    return update.definition.url
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DocumentController::update
 * @see app/Http/Controllers/DocumentController.php:516
 * @route '/documents/{document}'
 */
update.put = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})
/**
* @see \App\Http\Controllers\DocumentController::update
 * @see app/Http/Controllers/DocumentController.php:516
 * @route '/documents/{document}'
 */
update.patch = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\DocumentController::update
 * @see app/Http/Controllers/DocumentController.php:516
 * @route '/documents/{document}'
 */
    const updateForm = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DocumentController::update
 * @see app/Http/Controllers/DocumentController.php:516
 * @route '/documents/{document}'
 */
        updateForm.put = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
            /**
* @see \App\Http\Controllers\DocumentController::update
 * @see app/Http/Controllers/DocumentController.php:516
 * @route '/documents/{document}'
 */
        updateForm.patch = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\DocumentController::destroy
 * @see app/Http/Controllers/DocumentController.php:567
 * @route '/documents/{document}'
 */
export const destroy = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/documents/{document}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\DocumentController::destroy
 * @see app/Http/Controllers/DocumentController.php:567
 * @route '/documents/{document}'
 */
destroy.url = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { document: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { document: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    document: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        document: typeof args.document === 'object'
                ? args.document.id
                : args.document,
                }

    return destroy.definition.url
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DocumentController::destroy
 * @see app/Http/Controllers/DocumentController.php:567
 * @route '/documents/{document}'
 */
destroy.delete = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\DocumentController::destroy
 * @see app/Http/Controllers/DocumentController.php:567
 * @route '/documents/{document}'
 */
    const destroyForm = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DocumentController::destroy
 * @see app/Http/Controllers/DocumentController.php:567
 * @route '/documents/{document}'
 */
        destroyForm.delete = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\DocumentController::view
 * @see app/Http/Controllers/DocumentController.php:403
 * @route '/documents/{document}/view'
 */
export const view = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: view.url(args, options),
    method: 'get',
})

view.definition = {
    methods: ["get","head"],
    url: '/documents/{document}/view',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DocumentController::view
 * @see app/Http/Controllers/DocumentController.php:403
 * @route '/documents/{document}/view'
 */
view.url = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { document: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { document: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    document: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        document: typeof args.document === 'object'
                ? args.document.id
                : args.document,
                }

    return view.definition.url
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DocumentController::view
 * @see app/Http/Controllers/DocumentController.php:403
 * @route '/documents/{document}/view'
 */
view.get = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: view.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\DocumentController::view
 * @see app/Http/Controllers/DocumentController.php:403
 * @route '/documents/{document}/view'
 */
view.head = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: view.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\DocumentController::view
 * @see app/Http/Controllers/DocumentController.php:403
 * @route '/documents/{document}/view'
 */
    const viewForm = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: view.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\DocumentController::view
 * @see app/Http/Controllers/DocumentController.php:403
 * @route '/documents/{document}/view'
 */
        viewForm.get = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: view.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\DocumentController::view
 * @see app/Http/Controllers/DocumentController.php:403
 * @route '/documents/{document}/view'
 */
        viewForm.head = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: view.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    view.form = viewForm
/**
* @see \App\Http\Controllers\DocumentController::viewer
 * @see app/Http/Controllers/DocumentController.php:441
 * @route '/documents/{document}/viewer'
 */
export const viewer = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: viewer.url(args, options),
    method: 'get',
})

viewer.definition = {
    methods: ["get","head"],
    url: '/documents/{document}/viewer',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DocumentController::viewer
 * @see app/Http/Controllers/DocumentController.php:441
 * @route '/documents/{document}/viewer'
 */
viewer.url = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { document: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { document: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    document: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        document: typeof args.document === 'object'
                ? args.document.id
                : args.document,
                }

    return viewer.definition.url
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DocumentController::viewer
 * @see app/Http/Controllers/DocumentController.php:441
 * @route '/documents/{document}/viewer'
 */
viewer.get = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: viewer.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\DocumentController::viewer
 * @see app/Http/Controllers/DocumentController.php:441
 * @route '/documents/{document}/viewer'
 */
viewer.head = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: viewer.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\DocumentController::viewer
 * @see app/Http/Controllers/DocumentController.php:441
 * @route '/documents/{document}/viewer'
 */
    const viewerForm = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: viewer.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\DocumentController::viewer
 * @see app/Http/Controllers/DocumentController.php:441
 * @route '/documents/{document}/viewer'
 */
        viewerForm.get = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: viewer.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\DocumentController::viewer
 * @see app/Http/Controllers/DocumentController.php:441
 * @route '/documents/{document}/viewer'
 */
        viewerForm.head = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: viewer.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    viewer.form = viewerForm
/**
* @see \App\Http\Controllers\DocumentController::verifyPassword
 * @see app/Http/Controllers/DocumentController.php:654
 * @route '/documents/{document}/verify-password'
 */
export const verifyPassword = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verifyPassword.url(args, options),
    method: 'post',
})

verifyPassword.definition = {
    methods: ["post"],
    url: '/documents/{document}/verify-password',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\DocumentController::verifyPassword
 * @see app/Http/Controllers/DocumentController.php:654
 * @route '/documents/{document}/verify-password'
 */
verifyPassword.url = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { document: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { document: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    document: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        document: typeof args.document === 'object'
                ? args.document.id
                : args.document,
                }

    return verifyPassword.definition.url
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DocumentController::verifyPassword
 * @see app/Http/Controllers/DocumentController.php:654
 * @route '/documents/{document}/verify-password'
 */
verifyPassword.post = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verifyPassword.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\DocumentController::verifyPassword
 * @see app/Http/Controllers/DocumentController.php:654
 * @route '/documents/{document}/verify-password'
 */
    const verifyPasswordForm = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: verifyPassword.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DocumentController::verifyPassword
 * @see app/Http/Controllers/DocumentController.php:654
 * @route '/documents/{document}/verify-password'
 */
        verifyPasswordForm.post = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: verifyPassword.url(args, options),
            method: 'post',
        })
    
    verifyPassword.form = verifyPasswordForm
/**
* @see \App\Http\Controllers\DocumentController::verifyIntegrity
 * @see app/Http/Controllers/DocumentController.php:631
 * @route '/documents/{document}/integrity'
 */
export const verifyIntegrity = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: verifyIntegrity.url(args, options),
    method: 'get',
})

verifyIntegrity.definition = {
    methods: ["get","head"],
    url: '/documents/{document}/integrity',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DocumentController::verifyIntegrity
 * @see app/Http/Controllers/DocumentController.php:631
 * @route '/documents/{document}/integrity'
 */
verifyIntegrity.url = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { document: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { document: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    document: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        document: typeof args.document === 'object'
                ? args.document.id
                : args.document,
                }

    return verifyIntegrity.definition.url
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DocumentController::verifyIntegrity
 * @see app/Http/Controllers/DocumentController.php:631
 * @route '/documents/{document}/integrity'
 */
verifyIntegrity.get = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: verifyIntegrity.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\DocumentController::verifyIntegrity
 * @see app/Http/Controllers/DocumentController.php:631
 * @route '/documents/{document}/integrity'
 */
verifyIntegrity.head = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: verifyIntegrity.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\DocumentController::verifyIntegrity
 * @see app/Http/Controllers/DocumentController.php:631
 * @route '/documents/{document}/integrity'
 */
    const verifyIntegrityForm = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: verifyIntegrity.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\DocumentController::verifyIntegrity
 * @see app/Http/Controllers/DocumentController.php:631
 * @route '/documents/{document}/integrity'
 */
        verifyIntegrityForm.get = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: verifyIntegrity.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\DocumentController::verifyIntegrity
 * @see app/Http/Controllers/DocumentController.php:631
 * @route '/documents/{document}/integrity'
 */
        verifyIntegrityForm.head = (args: { document: string | number | { id: string | number } } | [document: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: verifyIntegrity.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    verifyIntegrity.form = verifyIntegrityForm
/**
* @see \App\Http\Controllers\DocumentController::restore
 * @see app/Http/Controllers/DocumentController.php:582
 * @route '/documents/{document}/restore'
 */
export const restore = (args: { document: string | number } | [document: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
})

restore.definition = {
    methods: ["post"],
    url: '/documents/{document}/restore',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\DocumentController::restore
 * @see app/Http/Controllers/DocumentController.php:582
 * @route '/documents/{document}/restore'
 */
restore.url = (args: { document: string | number } | [document: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { document: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    document: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        document: args.document,
                }

    return restore.definition.url
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DocumentController::restore
 * @see app/Http/Controllers/DocumentController.php:582
 * @route '/documents/{document}/restore'
 */
restore.post = (args: { document: string | number } | [document: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\DocumentController::restore
 * @see app/Http/Controllers/DocumentController.php:582
 * @route '/documents/{document}/restore'
 */
    const restoreForm = (args: { document: string | number } | [document: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: restore.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DocumentController::restore
 * @see app/Http/Controllers/DocumentController.php:582
 * @route '/documents/{document}/restore'
 */
        restoreForm.post = (args: { document: string | number } | [document: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: restore.url(args, options),
            method: 'post',
        })
    
    restore.form = restoreForm
/**
* @see \App\Http\Controllers\DocumentController::forceDeleteDocument
 * @see app/Http/Controllers/DocumentController.php:597
 * @route '/documents/{document}/force'
 */
export const forceDeleteDocument = (args: { document: string | number } | [document: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: forceDeleteDocument.url(args, options),
    method: 'delete',
})

forceDeleteDocument.definition = {
    methods: ["delete"],
    url: '/documents/{document}/force',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\DocumentController::forceDeleteDocument
 * @see app/Http/Controllers/DocumentController.php:597
 * @route '/documents/{document}/force'
 */
forceDeleteDocument.url = (args: { document: string | number } | [document: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { document: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    document: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        document: args.document,
                }

    return forceDeleteDocument.definition.url
            .replace('{document}', parsedArgs.document.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DocumentController::forceDeleteDocument
 * @see app/Http/Controllers/DocumentController.php:597
 * @route '/documents/{document}/force'
 */
forceDeleteDocument.delete = (args: { document: string | number } | [document: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: forceDeleteDocument.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\DocumentController::forceDeleteDocument
 * @see app/Http/Controllers/DocumentController.php:597
 * @route '/documents/{document}/force'
 */
    const forceDeleteDocumentForm = (args: { document: string | number } | [document: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: forceDeleteDocument.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DocumentController::forceDeleteDocument
 * @see app/Http/Controllers/DocumentController.php:597
 * @route '/documents/{document}/force'
 */
        forceDeleteDocumentForm.delete = (args: { document: string | number } | [document: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: forceDeleteDocument.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    forceDeleteDocument.form = forceDeleteDocumentForm
const DocumentController = { compose, storeComposed, index, create, store, show, edit, update, destroy, view, viewer, verifyPassword, verifyIntegrity, restore, forceDeleteDocument }

export default DocumentController