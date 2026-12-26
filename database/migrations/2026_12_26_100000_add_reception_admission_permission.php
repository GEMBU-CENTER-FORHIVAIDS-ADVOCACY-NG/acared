<?php

use Illuminate\Database\Migrations\Migration;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar as SpatiePermissionRegistrar;

return new class extends Migration
{
    /**
     * The reception-owned permission behind the "Admission" destination of the
     * reception schedule appointment form. Granting it to a role (from the
     * Roles page) lets that role send a patient straight to a ward without
     * holding any nursing/admission permission.
     */
    private const PERMISSION_NAME = 'admit from reception';

    /**
     * Permissions the Receptionist role no longer needs: it schedules its own
     * admissions now. "view nursing" is the one that pulled the whole Nursing
     * group into the sidebar for reception.
     */
    private const OBSOLETE_PERMISSIONS = [
        'viewAny admission',
        'view admission',
        'create admission',
        'view nursing',
    ];

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $permission = Permission::firstOrCreate([
            'name' => self::PERMISSION_NAME,
            'guard_name' => 'web',
        ]);

        $receptionist = Role::where('name', 'Receptionist')->first();

        if ($receptionist) {
            $receptionist->givePermissionTo($permission);

            $obsolete = Permission::query()
                ->whereIn('name', self::OBSOLETE_PERMISSIONS)
                ->pluck('name')
                ->all();

            if ($obsolete !== []) {
                $receptionist->revokePermissionTo($obsolete);
            }
        }

        app(SpatiePermissionRegistrar::class)->forgetCachedPermissions();
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $receptionist = Role::where('name', 'Receptionist')->first();

        if ($receptionist) {
            $receptionist->revokePermissionTo([self::PERMISSION_NAME]);
        }

        Permission::where('name', self::PERMISSION_NAME)->delete();

        app(SpatiePermissionRegistrar::class)->forgetCachedPermissions();
    }
};
