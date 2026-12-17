<?php

namespace App\Providers;

use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        config([
            'database.connections.mysql.engine' => 'InnoDB',
            'database.connections.mariadb.engine' => 'InnoDB',
        ]);
    }

    public function boot(): void
    {
        Schema::defaultStringLength(191);
    }
}
