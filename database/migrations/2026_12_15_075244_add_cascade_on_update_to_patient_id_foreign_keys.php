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
     * The foreign key is (re)added with foreign key checks disabled so
     * pre-existing orphan rows (a `patient_id` with no matching patient,
     * possible after dump/restores) cannot fail the migration, and so a
     * previously failed run — which may have dropped a foreign key
     * before failing to re-add it — resumes cleanly on re-run.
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
            if ($this->hasPatientForeignKey($table)) {
                Schema::table($table, function (Blueprint $table): void {
                    $table->dropForeign(['patient_id']);
                });
            }

            // Re-add with checks disabled: existing orphan rows must not
            // fail validation (error 1452), and a table whose foreign key
            // was dropped by an earlier failed run gets it back.
            Schema::disableForeignKeyConstraints();

            try {
                Schema::table($table, function (Blueprint $table) use ($onDelete, $cascadeOnUpdate): void {
                    $foreign = $table->foreign('patient_id')
                        ->references('slug')
                        ->on('patients');

                    if ($cascadeOnUpdate) {
                        $foreign->cascadeOnUpdate();
                    }

                    $foreign->{$onDelete.'OnDelete'}();
                });
            } finally {
                Schema::enableForeignKeyConstraints();
            }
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
