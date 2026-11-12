<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class SmsService
{
    public function send(?string $telephone, string $message): bool
    {
        $sid = config('services.twilio.account_sid');
        $token = config('services.twilio.auth_token');
        $from = config('services.twilio.from');
        $to = $this->normalizePhone($telephone);

        if (!$sid || !$token || !$from || !$to) {
            Log::info('SMS non envoyé : configuration Twilio ou numéro du destinataire manquant.');
            return false;
        }

        try {
            $response = Http::asForm()
                ->withBasicAuth($sid, $token)
                ->post("https://api.twilio.com/2010-04-01/Accounts/{$sid}/Messages.json", [
                    'From' => $from,
                    'To' => $to,
                    'Body' => $message,
                ]);

            if (!$response->successful()) {
                Log::warning('Échec de l’envoi SMS Twilio.', ['status' => $response->status()]);
            }

            return $response->successful();
        } catch (Throwable $exception) {
            Log::warning('Service SMS indisponible.', ['exception' => $exception->getMessage()]);
            return false;
        }
    }

    private function normalizePhone(?string $telephone): ?string
    {
        if (!$telephone) {
            return null;
        }

        $digits = preg_replace('/\D+/', '', $telephone);
        if (!$digits) {
            return null;
        }
        if (str_starts_with(trim($telephone), '+')) {
            return '+' . $digits;
        }

        $countryCode = preg_replace('/\D+/', '', (string) config('services.twilio.country_code', '+221'));
        if ($countryCode && str_starts_with($digits, $countryCode)) {
            return '+' . $digits;
        }

        return $countryCode ? '+' . $countryCode . ltrim($digits, '0') : null;
    }
}
