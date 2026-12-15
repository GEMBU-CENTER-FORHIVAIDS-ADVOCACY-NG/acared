<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tables whose `patient_id` column references `patients.slug` (the
     * hospital number), mapped to their existing ON DELETE rule. Changing
     * a patient's hospital number must rewrite `patient_id` in every one
     * of these tables, so each foreign key gets ON UPDATE CASCADE.
     *
     * Some databases may be missing the foreign key on a table (for
     * example after a dump/restore); those are skipped here and their
     * `patient_id` values are rewritten by the application instead.
     *
     * @return array<string, string>
     */
    private function patientIdTables(): array
    {
        return [
            'admissions' => 'restrict',
            'appointments' => 'cascade',
            'billings' => 'cascade',
            'complaints' => 'restrict',
            'consultations' => 'cascade',
            'coupons' => 'cascade',
            'diagnoses' => 'restrict',
            'examinations' => 'restrict',
            'histories' => 'restrict',
            'laboratories' => 'cascade',
            'lines' => 'cascade',
            'nursings' => 'cascade',
            'payments' => 'cascade',
            'present_pregnancies' => 'restrict',
            'prescriptions' => 'cascade',
            'previous_pregnancies' => 'restrict',
            'test_results' => 'cascade',
            'treatments' => 'cascade',
            'vitals' => 'cascade',
            'wallet_histories' => 'cascade',
        ];
    }

    /**
     * Whether the table has a `patient_id` foreign key to `patients`.
     */
    private function hasPatientForeignKey(string $table): bool
    {
        return collect(Schema::getForeignKeys($table))->contains(function (array $foreignKey): bool {
            $foreignTable = $foreignKey['foreign_table'] ?? $foreignKey['on'] ?? null;

            return in_array('patient_id', $foreignKey['columns'] ?? [], true)
                && $foreignTable === 'patients';
        });
    }

    /**
     * Replace the `patient_id` foreign key on each table, optionally
     * cascading updates of the referenced hospital number.
     */
    private function replacePatientForeignKeys(bool $cascadeOnUpdate): void
    {
        foreach ($this->patientIdTables() as $table => $onDelete) {
            if (! $this->hasPatientForeignKey($table)) {
                continue;
            }

            Schema::table($table, function (Blueprint $table): void {
                $table->dropForeign(['patient_id']);
            });

            Schema::table($table, function (Blueprint $table) use ($onDelete, $cascadeOnUpdate): void {
                $foreign = $table->foreign('patient_id')
                    ->references('slug')
                    ->on('patients');

                if ($cascadeOnUpdate) {
                    $foreign->cascadeOnUpdate();
                }

                $foreign->{$onDelete.'OnDelete'}();
            });
        }
    }

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $this->replacePatientForeignKeys(cascadeOnUpdate: true);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $this->replacePatientForeignKeys(cascadeOnUpdate: false);
    }
};
