<?php

namespace App\Providers;

use App\Models\CouponUsage;
use App\Models\WalletHistory;
use App\Observers\CouponUsageObserver;
use App\Observers\WalletHistoryObserver;
use App\Service\ChatifyTypingService;
use Carbon\CarbonImmutable;
use Chatify\Events\UserTyping;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\View;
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
        WalletHistory::observe(WalletHistoryObserver::class);
        CouponUsage::observe(CouponUsageObserver::class);

        if (config('chatify.polling.enabled', true)) {
            config(['broadcasting.default' => 'null']);
        }

        Event::listen(UserTyping::class, function (UserTyping $event): void {
            app(ChatifyTypingService::class)->setTyping(
                $event->conversationId,
                $event->userId,
                $event->isTyping,
            );
        });

        // Chatify registers its views after the app's published overrides,
        // so they would never win. Re-prepend the app paths once every
        // provider has booted, making resources/views/vendor/chatify
        // effective again (it carries the crypto.randomUUID polyfill).
        $this->app->booted(function (): void {
            $finder = View::getFinder();
            $overridePath = resource_path('views/vendor/chatify');

            if (is_dir($overridePath)) {
                $hints = array_values(array_unique(array_merge(
                    [$overridePath],
                    $finder->getHints()['Chatify'] ?? [],
                )));

                $finder->replaceNamespace('Chatify', $hints);
            }
        });

        $this->configureRateLimiting();
        $this->configureDefaults();
    }

    /**
     * Configure the rate limiters used by the application.
     */
    protected function configureRateLimiting(): void
    {
        RateLimiter::for('api', function (Request $request): Limit {
            return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
        });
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

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(7)
            : null,
        );
    }
}
