# Tokuly Perl SDK - Minimal Connect RPC client over HTTP JSON
#
# Uses: HTTP::Tiny, JSON::PP
# Pure Perl OO, no Moose/Moo dependencies
#
# ProtoJSON lowerCamelCase: proto3 snake_case fields become lowerCamelCase in JSON.

package Tokuly;

use strict;
use warnings;

use JSON::PP;
use HTTP::Tiny;
use Carp;
use vars qw/$VERSION/;
$VERSION = '0.01';

# ──────────────────────────────────────────────────────────────────────
# ProtoJSON serialization (standalone functions)
# ──────────────────────────────────────────────────────────────────────

# Convert a Perl hash ref to proto3 JSON (lowerCamelCase field names).
# Snake_case keys become lowerCamelCase. Undef values are omitted.
# Usage: my $json = Tokuly::_to_protojson({...});
#
# Example: _to_protojson({passkeys_available => 1, access_token => 'abc'})
#   -> { passkeysAvailable => 1, accessToken => 'abc' }

sub _to_protojson {
    my ($hash) = @_;
    croak "expected hash ref" unless ref($hash) eq 'HASH';
    return _to_protojson_recursive($hash);
}

# Recursive conversion internal function
sub _to_protojson_recursive {
    my ($hash) = @_;
    croak "expected hash ref" unless ref($hash) eq 'HASH';
    my %result;

    while (my ($key, $val) = each %$hash) {
        next unless defined $val;

        my $json_key = _snake_to_lower_camel($key);

        if (ref($val) eq 'ARRAY') {
            $result{$json_key} = [
                map { ref($_) eq 'HASH' ? _to_protojson_recursive($_) : $_ } @$val
            ];
        }
        elsif (ref($val) eq 'HASH') {
            $result{$json_key} = _to_protojson_recursive($val);
        }
        else {
            $result{$json_key} = $val;
        }
    }

    return \%result;
}

# snake_case -> lowerCamelCase (proto3 JSON convention)
# e.g. passkeys_available -> passkeysAvailable, access_token -> accessToken
sub _snake_to_lower_camel {
    my ($key) = @_;
    return $key unless $key =~ /_/;
    my $result = lcfirst(join '', map { ucfirst($_) } split /_/, $key);
    return $result;
}

# ──────────────────────────────────────────────────────────────────────
# Construction
# ──────────────────────────────────────────────────────────────────────

sub new {
    my ($class, %args) = @_;

    croak "base_url required" unless exists $args{base_url};

    my $self = {
        base_url => $args{base_url},
        access_token => $args{access_token},
        token_provider => $args{token_provider},
        timeout => $args{timeout} // 30,
        client_header => $args{client_header} // 'perl-sdk/0.01',
    };

    bless $self, $class;
    return $self;
}

# ──────────────────────────────────────────────────────────────────────
# Accessor methods
# ──────────────────────────────────────────────────────────────────────

sub base_url      { $_[0]{base_url} }
sub access_token  { $_[0]{access_token} }
sub token_provider { $_[0]{token_provider} }
sub timeout       { $_[0]{timeout} }
sub client_header { $_[0]{client_header} }

# ──────────────────────────────────────────────────────────────────────
# Low-level call API
# ──────────────────────────────────────────────────────────────────────

=head2 call

Low-level RPC call.

  my $resp = $client->call(
    service => 'tokuly.identity.v1.AuthService',
    method => 'GetAuthCapabilities',
    request => { /* request fields */ },
  );

Returns a hash ref with the decoded protoJSON response on success, or dies on
error (with error information attached via $@ context).

=cut

sub call {
    my ($self, %params) = @_;
    my $service   = $params{service} // croak "service required";
    my $method    = $params{method}    // croak "method required";
    my $request   = $params{request}   // {};

    # Resolve access token
    my $token = $self->{access_token};
    if (defined $token) {
        # static token - fine
    }
    elsif (my $prov = $self->{token_provider}) {
        $token = $prov->();
    }
    else {
        croak "No access token configured (set access_token or token_provider)";
    }

    # Build the full URL: {baseUrl}/{service}/{method}
    my $url = sprintf('%s/%s/%s', $self->{base_url}, $service, $method);

    # Serialize request to protoJSON
    my $json_body = _to_protojson($request);

    # Build headers
    my %headers = (
        'Content-Type'             => 'application/json',
        'connect-protocol-version' => '1',
        Authorization              => "Bearer $token",
        'x-tokuly-client'          => $self->{client_header},
    );

    # Make the HTTP POST
    my $http = HTTP::Tiny->new;
    my $result = $http->post(
        $url,
        content => $json_body,
        headers => \%headers,
    );

    # Check for HTTP-level errors
    unless ($result->{success}) {
        die sprintf(
            "HTTP request failed: status=%d, reason=%s",
            $result->{status}, $result->{reason}
        );
    }

    # Parse response body
    my $resp_body = $result->{content};
    my $resp_json;
    eval {
        $resp_json = JSON::PP::decode_json($resp_body);
    };
    if ($@) {
        die "Failed to parse JSON response: $@";
    }

    # Check for Connect error response via x-tokuly-error header
    if (my $error_head = $result->{headers}->{ 'x-tokuly-error' }) {
        die sprintf(
            "Tokuly API error: %s (HTTP %d)",
            $error_head, $result->{status}
        );
    }

    # Check for HTTP error status (non-2xx)
    if ($result->{status} !~ /^2/) {
        my $msg = 'Unknown HTTP error';
        if (ref $resp_json eq 'HASH' && exists $resp_json->{error}) {
            $msg = $resp_json->{error};
        }
        die "HTTP $result->{status}: $msg";
    }

    return $resp_json;
}

# ──────────────────────────────────────────────────────────────────────
# Convenience: AuthService
# ──────────────────────────────────────────────────────────────────────

=head2 get_auth_capabilities

Get auth capabilities (e.g. passkeys availability).

  my $resp = $client->get_auth_capabilities();

Returns a hash ref like:

  {
    capabilities => {
      passkeysAvailable => 1,  # boolean
    }
  }

=cut

sub get_auth_capabilities {
    my ($self) = @_;
    return $self->call(
        service => 'tokuly.identity.v1.AuthService',
        method => 'GetAuthCapabilities',
        request => {},
    );
}

=head2 sign_in

Sign in with email and password.

  my $resp = $client->sign_in(
    identifier => 'user@example.com',
    password   => 'secret',
  );

Returns auth response with access_token, etc.

=cut

sub sign_in {
    my ($self, %params) = @_;
    return $self->call(
        service => 'tokuly.identity.v1.AuthService',
        method => 'SignIn',
        request => {
            identifier => $params{identifier},
            password   => $params{password},
        },
    );
}

=head2 sign_out

Sign out the current session.

  my $resp = $client->sign_out(
    all_sessions => 0,
  );

=cut

sub sign_out {
    my ($self, %params) = @_;
    return $self->call(
        service => 'tokuly.identity.v1.AuthService',
        method => 'SignOut',
        request => {
            all_sessions => $params{all_sessions} // 0,
        },
    );
}

=head2 refresh_token

Refresh the access token using a refresh token.

  my $resp = $client->refresh_token(
    refresh_token => '...',
  );

=cut

sub refresh_token {
    my ($self, %params) = @_;
    return $self->call(
        service => 'tokuly.identity.v1.AuthService',
        method => 'RefreshToken',
        request => {
            refresh_token => $params{refresh_token},
        },
    );
}

=head2 request_email_verification

Request email verification.

  my $resp = $client->request_email_verification();

=cut

sub request_email_verification {
    my ($self) = @_;
    return $self->call(
        service => 'tokuly.identity.v1.AuthService',
        method => 'RequestEmailVerification',
        request => {},
    );
}

=head2 verify_email

Verify email with token.

  my $resp = $client->verify_email(
    token => '...',
  );

=cut

sub verify_email {
    my ($self, %params) = @_;
    return $self->call(
        service => 'tokuly.identity.v1.AuthService',
        method => 'VerifyEmail',
        request => {
            token => $params{token},
        },
    );
}

=head2 request_password_reset

Request password reset.

  my $resp = $client->request_password_reset();

=cut

sub request_password_reset {
    my ($self) = @_;
    return $self->call(
        service => 'tokuly.identity.v1.AuthService',
        method => 'RequestPasswordReset',
        request => {},
    );
}

# ──────────────────────────────────────────────────────────────────────
# Token provider
# ──────────────────────────────────────────────────────────────────────

=head2 set_token_provider

Set a code reference that returns the access token per-request.

  $client->set_token_provider(sub { ... });

=cut

sub set_token_provider {
    my ($self, $code) = @_;
    $self->{token_provider} = $code;
}

# ──────────────────────────────────────────────────────────────────────
# Timeout configuration
# ──────────────────────────────────────────────────────────────────────

=head2 set_timeout

Set request timeout in seconds.

  $client->set_timeout(45);

=cut

sub set_timeout {
    my ($self, $seconds) = @_;
    $self->{timeout} = $seconds;
}

# ──────────────────────────────────────────────────────────────────────
# Client platform header
# ──────────────────────────────────────────────────────────────────────

=head2 set_client_header

Set the x-tokuly-client header value.

  $client->set_client_header('my-client/2.0');

=cut

sub set_client_header {
    my ($self, $value) = @_;
    $self->{client_header} = $value;
}

1;

__END__