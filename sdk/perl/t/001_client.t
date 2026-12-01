use strict;
use warnings;
use Test::More;
use JSON::PP;

use FindBin;
use lib "$FindBin::Bin/../lib";
use Tokuly;

our $test_c;
our $test_url;
our $test_headers;
our $test_count;
our $test_authz;
our $test_authz2;
our $test_calls;


# ──────────────────────────────────────────────────────────────────────
# New / construction
# ──────────────────────────────────────────────────────────────────────

# Test that new() requires base_url
{
    my $e = eval { Tokuly->new() };
    ok($@, 'new() requires base_url');
    like($@, qr/base_url required/, 'error message mentions base_url');
}

# Test new() with base_url
{
    $test_c = Tokuly->new(base_url => 'https://api.example.com');
    ok($test_c, 'new() with base_url succeeds');
    is($test_c->base_url, 'https://api.example.com', 'base_url stored');
    is($test_c->access_token, undef, 'access_token defaults to undef');
    is($test_c->timeout, 30, 'timeout defaults to 30');
}

# ──────────────────────────────────────────────────────────────────────
# ProtoJSON serialization
# ──────────────────────────────────────────────────────────────────────

# Test Tokuly::_to_protojson with empty hash
{
    my $json = Tokuly::_to_protojson({});
    is_deeply($json, {}, 'empty hash -> empty hash');
}

# Test Tokuly::_to_protojson with passkeys_available and access_token
{
    my $json = Tokuly::_to_protojson({
        passkeys_available => 1,
        access_token       => 'abc123',
        client_info        => { platform => 1, device_name => 'TestDevice' },
    });
    is_deeply($json, {
        passkeysAvailable => 1,
        accessToken       => 'abc123',
        clientInfo        => { platform => 1, deviceName => 'TestDevice' },
    }, 'snake_case -> lowerCamelCase conversion');
}

# Test Tokuly::_to_protojson with undef values are omitted
{
    my $json = Tokuly::_to_protojson({ name => 'test', undef_val => undef });
    ok(!exists $json->{undefVal}, 'undef values are omitted');
    is($json->{name}, 'test', 'name preserved');
}

# ──────────────────────────────────────────────────────────────────────
# Low-level call API
# ──────────────────────────────────────────────────────────────────────

# Test: URL path, headers, JSON body for call()
{
    no warnings 'redefine';
    local *HTTP::Tiny::post = sub {
        my ($self, $u, %args) = @_;
        $test_url = $u;
        $test_headers = $args{headers} // {};
        return { success => 1, status => 200, content => q{{}}, headers => {} };
    };
    $test_c = Tokuly->new(base_url => 'https://api.example.com/v1', access_token => 'tok');
    my $resp = $test_c->call(service => 'tokuly.identity.v1.AuthService', method => 'GetAuthCapabilities', request => {});
    ok($resp, 'call returns response');
    is($resp->{capabilities}, undef, 'empty response');
    like($test_url, qr{/tokuly\.identity\.v1\.AuthService/GetAuthCapabilities$}, 'correct URL path');
    ok($test_headers->{'Content-Type'} eq 'application/json', 'Content-Type: application/json');
    ok($test_headers->{'connect-protocol-version'} eq '1', 'connect-protocol-version: 1');
    ok($test_headers->{Authorization} eq 'Bearer tok', 'Bearer token in Authorization header');
    ok($test_headers->{'x-tokuly-client'} eq 'perl-sdk/0.01', 'x-tokuly-client header');
}

# Error: x-tokuly-error header
{
    no warnings 'redefine';
    local *HTTP::Tiny::post = sub {
        my ($self, $u, %args) = @_;
        $test_url = $u;
        $test_headers = $args{headers} // {};
        return { success => 1, status => 400, content => q{}, headers => { 'x-tokuly-error' => 'HANDLE_TAKEN' } };
    };
    $test_c = Tokuly->new(base_url => 'https://api.example.com/v1', access_token => 'tok');
    eval { my $resp = $test_c->call(service => 'tokuly.identity.v1.AuthService', method => 'GetAuthCapabilities', request => {}); };
    ok($@, 'dies on x-tokuly-error');
}

# Error: HTTP status
{
    no warnings 'redefine';
    local *HTTP::Tiny::post = sub {
        my ($self, $u, %args) = @_;
        $test_url = $u;
        $test_headers = $args{headers} // {};
        return { success => 1, status => 500, content => 'Oops', headers => {} };
    };
    $test_c = Tokuly->new(base_url => 'https://api.example.com/v1', access_token => 'tok');
    eval { my $resp = $test_c->call(service => 'tokuly.identity.v1.AuthService', method => 'GetAuthCapabilities', request => {}); };
    ok($@, 'dies on HTTP error status');
}

# ──────────────────────────────────────────────────────────────────────
# Convenience: get_auth_capabilities
# ──────────────────────────────────────────────────────────────────────

{
    no warnings 'redefine';
    local *HTTP::Tiny::post = sub {
        my ($self, $u, %args) = @_;
        $test_headers = $args{headers} // {};
        $test_authz = $test_headers->{Authorization} // '';
        like($test_authz, qr/Bearer tok/, 'Bearer token');
        ok($test_headers->{'Content-Type'} eq 'application/json', 'Content-Type');
        ok($test_headers->{'connect-protocol-version'} eq '1', 'protocol version');
        return { success => 1, status => 200, content => JSON::PP::encode_json({ capabilities => { passkeysAvailable => JSON::PP::false } }), headers => {} };
    };
    $test_c = Tokuly->new(base_url => 'https://api.example.com/v1', access_token => 'tok');
    my $resp = $test_c->get_auth_capabilities();
    ok($resp, 'get_auth_capabilities returns response');
    ok(exists $resp->{capabilities}, 'has capabilities');
    ok(exists $resp->{capabilities}->{passkeysAvailable}, 'has passkeysAvailable');
    ok(!$resp->{capabilities}->{passkeysAvailable}, 'passkeysAvailable false preserved');
}

# ──────────────────────────────────────────────────────────────────────
# Convenience: sign_in, sign_out
# ──────────────────────────────────────────────────────────────────────

{
    no warnings 'redefine';
    local *HTTP::Tiny::post = sub {
        my ($self, $u, %args) = @_;
        $test_headers = $args{headers} // {};
        $test_authz = $test_headers->{Authorization} // '';
        like($test_authz, qr/Bearer tok-sign/, 'Bearer token in sign_in');
        return { success => 1, status => 200, content => JSON::PP::encode_json({ accessToken => 'new-token', me => { handle => 'testuser', displayName => 'Test User' } }), headers => {} };
    };
    $test_c = Tokuly->new(base_url => 'https://api.example.com/v1', access_token => 'tok-sign');
    my $resp = $test_c->sign_in(identifier => 'user@example.com', password => 'secret');
    ok($resp, 'sign_in returns response');
    ok(exists $resp->{accessToken}, 'has accessToken');
    ok(exists $resp->{me}, 'has me');
    is($resp->{me}->{handle}, 'testuser', 'handle in me');
}

{
    no warnings 'redefine';
    local *HTTP::Tiny::post = sub {
        my ($self, $u, %args) = @_;
        $test_headers = $args{headers} // {};
        return { success => 1, status => 200, content => q{{}}, headers => {} };
    };
    $test_c = Tokuly->new(base_url => 'https://api.example.com/v1', access_token => 'tok-signout');
    my $resp = $test_c->sign_out(all_sessions => 0);
    ok($resp, 'sign_out returns response');
    isa_ok($resp, 'HASH', 'sign_out returns hash');
}

# ──────────────────────────────────────────────────────────────────────
# Token provider
# ──────────────────────────────────────────────────────────────────────

{
    $test_count = 0;
    our $test_prov = sub { $test_count++; return "provider-$test_count" };
    no warnings 'redefine';
    local *HTTP::Tiny::post = sub {
        my ($self, $u, %args) = @_;
        $test_url = $u;
        $test_headers = $args{headers} // {};
        return { success => 1, status => 200, content => q{{}}, headers => {} };
    };
    $test_c = Tokuly->new(base_url => 'https://api.example.com/v1', token_provider => $test_prov);
    my $r1 = $test_c->get_auth_capabilities(); ok($r1, 'first call');
    is($test_count, 1, 'provider called once');
    my $r2 = $test_c->get_auth_capabilities(); ok($r2, 'second call');
    is($test_count, 2, 'provider called twice');
}

# ──────────────────────────────────────────────────────────────────────
# Configuration: timeout, client_header
# ──────────────────────────────────────────────────────────────────────

{
    $test_c = Tokuly->new(base_url => 'https://api.example.com/v1', timeout => 42);
    is($test_c->timeout, 42, 'timeout set to 42');
}

{
    $test_c = Tokuly->new(base_url => 'https://api.example.com/v1', client_header => 'my-client/2.0');
    is($test_c->client_header, 'my-client/2.0', 'client_header set');
}

# ──────────────────────────────────────────────────────────────────────
# Summary: all methods end-to-end
# ──────────────────────────────────────────────────────────────────────

{
    $test_calls = 0;
    no warnings 'redefine';
    local *HTTP::Tiny::post = sub {
        my ($self, $u, %args) = @_;
        $test_calls++;
        if ($u =~ /GetAuthCapabilities/) {
            return { success => 1, status => 200, content => JSON::PP::encode_json({ capabilities => { passkeysAvailable => JSON::PP::true } }), headers => {} };
        }
        elsif ($u =~ /SignIn/) {
            return { success => 1, status => 200, content => JSON::PP::encode_json({ accessToken => 't', me => { handle => 'u1', displayName => 'User' } }), headers => {} };
        }
        elsif ($u =~ /SignOut/) {
            return { success => 1, status => 200, content => q{{}}, headers => {} };
        }
        return { success => 1, status => 200, content => q{{}}, headers => {} };
    };
    $test_c = Tokuly->new(base_url => 'https://api.example.com/v1', access_token => 'tok');
    ok($test_c->get_auth_capabilities->{capabilities}->{passkeysAvailable}, 'get_auth_capabilities');
    ok($test_c->sign_in(identifier => 'u@e.com', password => 'p')->{accessToken}, 'sign_in');
    ok($test_c->sign_out(all_sessions => 0), 'sign_out');
    is($test_calls, 3, "3 calls: $test_calls got");
}

done_testing();
