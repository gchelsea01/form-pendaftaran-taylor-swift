<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#241746">
    <meta name="description" content="Pendaftaran tiket konser Taylor Swift — halaman simulasi penggemar.">
    <title>The Eras Night — Pendaftaran Tiket</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{{ asset('css/concert.css') }}">
</head>
<body>
    <div class="announcement">
        <span class="announcement-dot"></span>
        SIMULASI FAN-MADE · BUKAN SITUS RESMI TAYLOR SWIFT
    </div>

    <header class="site-header">
        <div class="site-header-inner">
            <a class="brand" href="{{ route('concert.index') }}" aria-label="The Eras Night beranda">
                <span class="brand-star">✳</span>
                <span>the eras <em>night</em></span>
            </a>

            <div class="header-actions">
                <a class="header-link" href="#daftar">Daftar tiket <span aria-hidden="true">↗</span></a>

                <div class="profile-menu" id="profile-menu">
                    <button
                        type="button"
                        class="profile-trigger"
                        id="profile-trigger"
                        aria-expanded="false"
                        aria-controls="profile-dropdown"
                    >
                        <span class="profile-label" id="profile-label">Masuk / Daftar</span>
                        <span class="profile-caret" aria-hidden="true">▾</span>
                    </button>

                    <div class="profile-dropdown" id="profile-dropdown" hidden>
                        <div id="auth-logged-out">
                            <div class="auth-dropdown-head">
                                <strong>Akun Supabase</strong>
                                <p>Masuk atau daftar akun untuk membeli tiket.</p>
                            </div>

                            <div class="auth-tabs" role="tablist" aria-label="Mode autentikasi">
                                <button type="button" class="auth-tab is-active" data-auth-mode="signin" aria-selected="true">Masuk</button>
                                <button type="button" class="auth-tab" data-auth-mode="signup" aria-selected="false">Daftar Akun</button>
                            </div>

                            <div class="auth-dropdown-fields">
                                <div class="field" id="auth-name-field" hidden>
                                    <label for="auth-name">Nama lengkap</label>
                                    <input id="auth-name" type="text" placeholder="Nama sesuai identitas" autocomplete="name" maxlength="100">
                                </div>
                                <div class="field">
                                    <label for="auth-email">Email akun</label>
                                    <input id="auth-email" type="email" placeholder="nama@email.com" autocomplete="email" maxlength="255">
                                </div>
                                <div class="field">
                                    <label for="auth-password">Password</label>
                                    <input id="auth-password" type="password" placeholder="Minimal 6 karakter" autocomplete="current-password" minlength="6">
                                </div>
                            </div>

                            <button type="button" class="button auth-submit-btn" id="auth-submit-btn">Masuk dengan Supabase</button>
                            <p class="auth-feedback" id="auth-feedback" role="status" aria-live="polite"></p>
                        </div>

                        <div class="auth-logged-in" id="auth-logged-in" hidden>
                            <div class="auth-logged-in-info">
                                <div>
                                    <p class="success-eyebrow">Akun aktif</p>
                                    <strong id="auth-user-email"></strong>
                                </div>
                            </div>
                            <button type="button" class="button auth-logout-btn" id="auth-logout-btn">Keluar</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </header>

    <main>
        <section class="hero" aria-labelledby="hero-title">
            <div class="hero-glow hero-glow-one"></div>
            <div class="hero-glow hero-glow-two"></div>
            <div class="hero-content">
                <p class="eyebrow"><span></span> Satu malam. Semua era.</p>
                <h1 id="hero-title">A night to<br><em>remember.</em></h1>
                <p class="hero-copy">Rayakan lagu-lagu yang jadi soundtrack hidupmu dalam malam penuh cahaya, cerita, dan friendship bracelets.</p>
                <div class="event-details">
                    <div class="event-detail">
                        <span class="detail-icon">✦</span>
                        <span><strong>Jakarta, Indonesia</strong><small>Lokasi simulasi</small></span>
                    </div>
                    <span class="detail-divider"></span>
                    <div class="event-detail">
                        <span class="detail-icon">♡</span>
                        <span><strong>Minggu, 13 Desember 2026</strong><small>18.30 WIB · Pintu buka 16.00</small></span>
                    </div>
                </div>
                <a class="button button-light" href="#daftar">Pilih tiket <span aria-hidden="true">↓</span></a>
            </div>
            <div class="hero-art" aria-hidden="true">
                <div class="orbit orbit-one"></div>
                <div class="orbit orbit-two"></div>
                <div class="moon"></div>
                <div class="sparkle sparkle-one">✦</div>
                <div class="sparkle sparkle-two">✧</div>
                <div class="sparkle sparkle-three">✦</div>
                <div class="art-caption">IN MY<br>CONCERT ERA</div>
                <div class="art-note">13 · 12 · 26</div>
            </div>
            <div class="hero-bottom"><span>GLOWING SINCE THE VERY FIRST SONG</span><span>JAKARTA · 2026</span></div>
        </section>

        <section class="ticket-section" id="daftar">
            @php($availableTicketType = $ticketTypes->first(fn ($ticketType) => $ticketType->sold < $ticketType->quota))
            @php($selectedTicketType = $ticketTypes->first(fn ($ticketType) => $ticketType->slug === old('ticket_type') && $ticketType->sold < $ticketType->quota) ?? $availableTicketType)
            <div class="section-heading">
                <div>
                    <p class="eyebrow eyebrow-dark"><span></span> Your night starts here</p>
                    <h2>Pilih pengalamanmu<span>.</span></h2>
                    <p class="section-copy">Pilih kategori dan amankan tempatmu. Maksimal 4 tiket per pendaftaran.</p>
                </div>
                <div class="limited-note"><span>✧</span> Kuota terbatas</div>
            </div>

            @if (session('booking'))
                <section class="success-card" role="status" aria-live="polite">
                    <div class="success-icon">✓</div>
                    <div>
                        <p class="success-eyebrow">Pendaftaran berhasil</p>
                        <h3>Sampai jumpa di sana, {{ session('booking.name') }}!</h3>
                        <p>{{ session('booking.quantity') }} tiket {{ session('booking.ticket') }} · Total <strong>Rp {{ number_format(session('booking.total'), 0, ',', '.') }}</strong></p>
                        <p class="booking-code">Kode booking <strong>{{ session('booking.code') }}</strong></p>
                        <small>Simpan kode ini sebagai referensi. Ini adalah konfirmasi simulasi, bukan tiket masuk.</small>
                    </div>
                </section>
            @endif

            @error('auth')
                <div class="auth-error-banner" role="alert">{{ $message }}</div>
            @enderror

            <div class="auth-guard-notice" id="auth-guard-notice" role="alert" hidden>
                <div>
                    <strong>Login atau daftar akun terlebih dahulu</strong>
                    <p>Anda harus masuk dengan akun Supabase sebelum dapat membeli tiket. Klik tombol di samping atau ikon profil di kanan atas.</p>
                </div>
                <button type="button" class="button auth-guard-btn" id="open-profile-auth-btn">Masuk / Daftar</button>
            </div>

            <form
                action="{{ route('concert.register') }}"
                method="POST"
                id="registration-form"
                data-has-errors="{{ $errors->any() ? 'true' : 'false' }}"
                data-realtime-url="{{ config('services.realtime.url') }}"
                data-supabase-url="{{ config('services.supabase.url') }}"
                data-supabase-key="{{ config('services.supabase.key') }}"
            >
                @csrf
                <input type="hidden" name="supabase_access_token" id="supabase_access_token" value="">
                <div class="ticket-grid">
                    @foreach ($ticketTypes as $ticketType)
                        @php($remaining = max(0, $ticketType->quota - $ticketType->sold))
                        <label class="ticket-card {{ $selectedTicketType?->slug === $ticketType->slug ? 'is-selected' : '' }} {{ $remaining === 0 ? 'is-sold-out' : '' }}">
                            <input
                                type="radio"
                                name="ticket_type"
                                value="{{ $ticketType->slug }}"
                                data-price="{{ $ticketType->price }}"
                                data-name="{{ $ticketType->name }}"
                                data-remaining="{{ $remaining }}"
                                @checked($selectedTicketType?->slug === $ticketType->slug)
                                @disabled($remaining === 0)
                            >
                            <span class="ticket-card-top">
                                <span class="ticket-icon">{{ ['✦', '✧', '♡', '☆'][$loop->index] }}</span>
                                <span class="ticket-check" aria-hidden="true">✓</span>
                            </span>
                            <span class="ticket-name">{{ $ticketType->name }}</span>
                            <span class="ticket-description">{{ $ticketType->description }}</span>
                            <span class="ticket-price">Rp {{ number_format($ticketType->price, 0, ',', '.') }}</span>
                            <span class="ticket-availability">
                                @if ($remaining === 0)
                                    Habis terjual
                                @else
                                    {{ number_format($remaining, 0, ',', '.') }} tiket tersedia
                                @endif
                            </span>
                        </label>
                    @endforeach
                </div>

                <div class="form-layout">
                    <div class="form-panel">
                        <div class="form-heading">
                            <span class="form-step">01</span>
                            <div><h3>Detail pendaftaran</h3><p>Nama dan email otomatis menggunakan akun Supabase Anda.</p></div>
                        </div>

                        <div class="field-grid">
                            <div class="field">
                                <label for="phone">Nomor telepon</label>
                                <input id="phone" name="phone" type="tel" value="{{ old('phone') }}" placeholder="+62 812 3456 7890" autocomplete="tel" required>
                                @error('phone')<span class="field-error">{{ $message }}</span>@enderror
                            </div>
                            <div class="field">
                                <label for="quantity">Jumlah tiket</label>
                                <select id="quantity" name="quantity" required>
                                    @for ($quantity = 1; $quantity <= 4; $quantity++)
                                        <option value="{{ $quantity }}" @selected(old('quantity', 1) == $quantity)>{{ $quantity }} tiket</option>
                                    @endfor
                                </select>
                                @error('quantity')<span class="field-error">{{ $message }}</span>@enderror
                            </div>
                        </div>

                        <label class="terms">
                            <input type="checkbox" name="terms" value="1" @checked(old('terms')) required>
                            <span>Saya menyetujui syarat pendaftaran dan memahami bahwa ini adalah <strong>simulasi fan-made</strong>, bukan situs resmi atau tiket konser sungguhan.</span>
                        </label>
                        @error('terms')<span class="field-error terms-error">{{ $message }}</span>@enderror
                    </div>

                    <aside class="order-panel" aria-label="Ringkasan pesanan">
                        <div class="order-heading"><span>✧</span> Ringkasan</div>
                        <div class="order-item"><span>Kategori</span><strong id="summary-ticket">{{ $selectedTicketType?->name ?? 'Tiket habis' }}</strong></div>
                        <div class="order-item"><span>Jumlah</span><strong id="summary-quantity">{{ old('quantity', 1) }} tiket</strong></div>
                        <div class="order-divider"></div>
                        <div class="order-total"><span>Total</span><strong id="summary-total">Rp {{ number_format(($selectedTicketType?->price ?? 0) * old('quantity', 1), 0, ',', '.') }}</strong></div>
                        <button class="button button-submit" type="submit" @disabled($availableTicketType === null)>Daftar sekarang <span aria-hidden="true">→</span></button>
                        <p class="secure-note"><span>♡</span> Gratis biaya pendaftaran · Simulasi</p>
                    </aside>
                </div>
            </form>
        </section>

        <section class="reminder">
            <span class="reminder-star">✳</span>
            <div><strong>Come on, let’s sing it together.</strong><p>Siapkan friendship bracelets-mu dan ajak teman satu eras-mu.</p></div>
            <span class="reminder-heart">♡</span>
        </section>
    </main>

    <footer class="site-footer">
        <a class="brand footer-brand" href="{{ route('concert.index') }}"><span class="brand-star">✳</span><span>the eras <em>night beranda</em></span></a>
        <p>Proyek demo fan-made · Tidak berafiliasi dengan Taylor Swift atau pemegang hak terkait.</p>
        <span>MADE WITH <span class="footer-heart">♡</span> FOR THE MUSIC</span>
    </footer>

    <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2" defer></script>
    <script src="{{ asset('js/script.js') }}" defer></script>
</body>
</html>
