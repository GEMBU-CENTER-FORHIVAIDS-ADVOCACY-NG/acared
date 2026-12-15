<?php

use Illuminate\Database\Migrations\Migration;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar as SpatiePermissionRegistrar;

return new class extends Migration
{
    /**
     * The wallet adjustment permission backing the wallet history
     * "Set balance" action. Granting it to a role (from the Roles page)
     * lets users with that role set exact wallet balances.
     */
    private const PERMISSION_NAME = 'adjust wallet';

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $permission = Permission::firstOrCreate([
            'name' => self::PERMISSION_NAME,
            'guard_name' => 'web',
        ]);

        // Keep the Administrator role working as before: grant the new
        // permission to it if it exists. Other roles can be granted the
        // permission from the Roles page.
        $administrator = Role::where('name', 'Administrator')->first();

        if ($administrator) {
            $administrator->givePermissionTo($permission);
        }

        app(SpatiePermissionRegistrar::class)->forgetCachedPermissions();
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Permission::where('name', self::PERMISSION_NAME)->delete();

        app(SpatiePermissionRegistrar::class)->forgetCachedPermissions();
    }
};
