<?php

namespace App\Providers;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureUploads();
        if (config('app.env') === 'production') {
            \URL::forceScheme('https');
        }
    }

    /**
     * Configure PHP upload limits at runtime.
     */
    protected function configureUploads(): void
    {
        $maxKb = (int) config('uploads.max_file_size', 512000);
        $maxMb = (int) ceil($maxKb / 1024);
        $maxVal = $maxMb . 'M';

        @ini_set('upload_max_filesize', $maxVal);
        @ini_set('post_max_size', $maxVal);
        @ini_set('memory_limit', '1G');
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(
            fn(): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }

}
