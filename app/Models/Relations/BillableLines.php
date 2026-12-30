<?php

namespace App\Models\Relations;

use App\Models\Billing;
use App\Models\Line;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Lines attached to whatever a billing was raised against.
 *
 * The line's morph type comes from the parent billing, but eager loads build
 * relations on a blank instance where the parent's attributes are absent, so
 * the type cannot be read while the relation is constructed. The pairs are
 * therefore applied per parent in addEagerConstraints() instead.
 *
 * @extends HasMany<Line, Billing>
 */
class BillableLines extends HasMany
{
    /**
     * Set the constraints for an eager load of the relation.
     *
     * @param  array<int, Model>  $models
     */
    public function addEagerConstraints(array $models): void
    {
        $this->query
            ->whereNotNull($this->getForeignKeyName())
            ->where(function (Builder $query) use ($models): void {
                foreach ($models as $model) {
                    $query->orWhere(function (Builder $query) use ($model): void {
                        $query
                            ->where('lineable_type', $model->getAttribute('category_id'))
                            ->where($this->getForeignKeyName(), $model->getAttribute('billable_id'));
                    });
                }
            });
    }
}
