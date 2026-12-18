<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;

class SupabaseAuthService
{
    /**
     * Verify a Supabase access token against the Supabase Auth API and return the user payload.
     *
     * @return array<string, mixed>|null
     */
    public function verifyAccessToken(?string $accessToken): ?array
    {
        $url = rtrim((string) config('services.supabase.url'), '/');
        $key = (string) config('services.supabase.key');

        if ($url === '' || $key === '' || ! is_string($accessToken) || trim($accessToken) === '') {
            return null;
        }

        $endpoint = $url.'/auth/v1/user';
        $token = trim($accessToken);

        try {
            $response = Http::withHeaders([
                'apikey' => $key,
                'Authorization' => 'Bearer '.$token,
            ])->timeout(10)->get($endpoint);

            if (! $response->successful()) {
                return null;
            }

            $user = $response->json();

            return is_array($user) && is_string($user['id'] ?? null) ? $user : null;
        } catch (ConnectionException $exception) {
            if (! str_contains($exception->getMessage(), 'cURL error 60')) {
                throw $exception;
            }

            return $this->verifyWithNativeCa($endpoint, $key, $token);
        }
    }

    /**
     * Fallback for Windows PHP environments without curl.cainfo using the OS native certificate store.
     *
     * @return array<string, mixed>|null
     */
    private function verifyWithNativeCa(string $endpoint, string $key, string $token): ?array
    {
        if (! function_exists('curl_init') || ! defined('CURLOPT_SSL_OPTIONS') || ! defined('CURLSSLOPT_NATIVE_CA')) {
            return null;
        }

        $ch = curl_init($endpoint);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 10,
            CURLOPT_SSL_OPTIONS => CURLSSLOPT_NATIVE_CA,
            CURLOPT_HTTPHEADER => [
                'apikey: '.$key,
                'Authorization: Bearer '.$token,
            ],
        ]);

        $body = curl_exec($ch);
        $statusCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if (! is_string($body) || $statusCode < 200 || $statusCode >= 300) {
            return null;
        }

        $user = json_decode($body, true);

        return is_array($user) && is_string($user['id'] ?? null) ? $user : null;
    }
}
