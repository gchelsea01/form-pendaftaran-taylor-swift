<?php

namespace Tests\Feature;

use App\Mail\RegistrationEmail;
use App\Models\ConcertRegistration;
use App\Models\ConcertTicketType;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ConcertRegistrationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config()->set('services.supabase.url', 'https://example.supabase.co');
        config()->set('services.supabase.key', 'test-publishable-key');
    }

    public function test_registration_page_displays_ticket_categories_and_simulation_notice(): void
    {
        $response = $this->get('/');

        $response->assertOk()
            ->assertSee('BUKAN SITUS RESMI TAYLOR SWIFT')
            ->assertSee('Front Row')
            ->assertSee('Rp 4.500.000');
    }

    public function test_guest_can_register_for_tickets_and_receives_a_booking_code(): void
    {
        Mail::fake();
        Http::fake([
            '*/auth/v1/user' => Http::response([
                'id' => '11111111-1111-4111-8111-111111111111',
                'email' => 'fan@example.com',
                'user_metadata' => ['full_name' => 'Taylor Fan'],
            ], 200),
        ]);

        $ticketType = ConcertTicketType::query()->where('slug', 'cat-1')->firstOrFail();

        $response = $this->post(route('concert.register'), [
            'supabase_access_token' => 'valid-supabase-jwt',
            'phone' => '+62 812 3456 7890',
            'ticket_type' => $ticketType->slug,
            'quantity' => 2,
            'terms' => '1',
        ]);

        $response->assertRedirect(route('concert.index'))
            ->assertSessionHas('booking', function (array $booking): bool {
                return $booking['name'] === 'Taylor Fan'
                    && $booking['ticket'] === 'CAT 1'
                    && $booking['quantity'] === 2
                    && $booking['total'] === 6400000
                    && strlen($booking['code']) === 12;
            });

        Mail::assertSent(RegistrationEmail::class, function (RegistrationEmail $mail): bool {
            $content = $mail->render();

            return $mail->hasTo('fan@example.com')
                && str_contains($content, 'Taylor Fan')
                && str_contains($content, 'CAT 1')
                && str_contains($content, 'Minggu, 13 Desember 2026')
                && str_contains($content, '18.30 WIB')
                && str_contains($content, '6.400.000');
        });

        $this->assertDatabaseHas('concert_registrations', [
            'name' => 'Taylor Fan',
            'email' => 'fan@example.com',
            'ticket_type_id' => $ticketType->id,
            'quantity' => 2,
            'total_price' => 6400000,
        ]);
        $this->assertSame(2, $ticketType->fresh()->sold);
    }

    public function test_registration_rejects_missing_consent_and_invalid_ticket_quantity(): void
    {
        Http::fake([
            '*/auth/v1/user' => Http::response([
                'id' => '11111111-1111-4111-8111-111111111111',
                'email' => 'fan@example.com',
            ], 200),
        ]);

        $response = $this->from('/')
            ->post(route('concert.register'), [
                'supabase_access_token' => 'valid-supabase-jwt',
                'name' => 'Taylor Fan',
                'email' => 'fan@example.com',
                'phone' => '+62 812 3456 7890',
                'ticket_type' => 'cat-1',
                'quantity' => 5,
            ]);

        $response->assertRedirect('/')
            ->assertSessionHasErrors(['quantity', 'terms']);
        $this->assertSame(0, ConcertRegistration::query()->count());
    }

    public function test_registration_cannot_exceed_remaining_ticket_quota(): void
    {
        Http::fake([
            '*/auth/v1/user' => Http::response([
                'id' => '11111111-1111-4111-8111-111111111111',
                'email' => 'fan@example.com',
            ], 200),
        ]);

        $ticketType = ConcertTicketType::query()->where('slug', 'front-row')->firstOrFail();
        $ticketType->update(['sold' => $ticketType->quota - 1]);

        $response = $this->from('/')
            ->post(route('concert.register'), [
                'supabase_access_token' => 'valid-supabase-jwt',
                'name' => 'Taylor Fan',
                'email' => 'fan@example.com',
                'phone' => '+62 812 3456 7890',
                'ticket_type' => $ticketType->slug,
                'quantity' => 2,
                'terms' => '1',
            ]);

        $response->assertRedirect('/')
            ->assertSessionHasErrors('quantity');
        $this->assertSame(0, ConcertRegistration::query()->count());
        $this->assertSame($ticketType->quota - 1, $ticketType->fresh()->sold);
    }

    public function test_registration_requires_valid_supabase_authentication(): void
    {
        Http::fake([
            '*/auth/v1/user' => Http::response(['message' => 'Invalid JWT'], 401),
        ]);

        $response = $this->from('/')
            ->post(route('concert.register'), [
                'supabase_access_token' => 'invalid-jwt',
                'name' => 'Taylor Fan',
                'email' => 'fan@example.com',
                'phone' => '+62 812 3456 7890',
                'ticket_type' => 'cat-1',
                'quantity' => 1,
                'terms' => '1',
            ]);

        $response->assertRedirect('/')
            ->assertSessionHasErrors('auth');
        $this->assertSame(0, ConcertRegistration::query()->count());
    }
}
